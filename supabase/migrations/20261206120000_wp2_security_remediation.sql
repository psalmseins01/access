-- WP2 security remediation. Keep the original migration immutable.

REVOKE TRUNCATE ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;
REVOKE TRUNCATE ON TABLE public.wallet_transactions, public.audit_logs FROM service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  REVOKE TRUNCATE ON TABLES FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION private.is_company_member(p_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.company_memberships cm
    JOIN public.companies c ON c.id = cm.company_id
    WHERE cm.company_id = p_company_id
      AND cm.user_id = auth.uid()
      AND cm.status = 'active'
      AND c.status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION private.is_company_manager(p_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.company_memberships cm
    JOIN public.companies c ON c.id = cm.company_id
    WHERE cm.company_id = p_company_id
      AND cm.user_id = auth.uid()
      AND cm.status = 'active'
      AND cm.role IN ('owner', 'admin')
      AND c.status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION private.is_company_owner(p_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.company_memberships cm
    JOIN public.companies c ON c.id = cm.company_id
    WHERE cm.company_id = p_company_id
      AND cm.user_id = auth.uid()
      AND cm.status = 'active'
      AND cm.role = 'owner'
      AND c.status = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION private.is_related_company_profile(p_profile_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.company_memberships target_member
    JOIN public.company_memberships current_member
      ON current_member.company_id = target_member.company_id
    JOIN public.companies c
      ON c.id = target_member.company_id
    WHERE target_member.user_id = p_profile_id
      AND current_member.user_id = auth.uid()
      AND target_member.status = 'active'
      AND current_member.status = 'active'
      AND c.status = 'active'
  );
$$;

REVOKE ALL ON FUNCTION private.is_company_owner(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_company_member(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_company_manager(uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.is_related_company_profile(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_company_member(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_company_manager(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_company_owner(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION private.is_related_company_profile(uuid) TO authenticated;

DROP POLICY IF EXISTS payments_read_authorized ON public.payments;
CREATE POLICY payments_read_authorized
  ON public.payments FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR private.is_admin()
    OR (company_id IS NOT NULL AND private.is_company_manager(company_id))
  );

DROP POLICY IF EXISTS wallet_transactions_read_authorized ON public.wallet_transactions;
CREATE POLICY wallet_transactions_read_authorized
  ON public.wallet_transactions FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR private.is_admin()
    OR (company_id IS NOT NULL AND private.is_company_manager(company_id))
  );

DROP POLICY IF EXISTS subscriptions_read_authorized ON public.subscriptions;
CREATE POLICY subscriptions_read_authorized
  ON public.subscriptions FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR private.is_admin()
    OR (company_id IS NOT NULL AND private.is_company_manager(company_id))
  );

DROP POLICY IF EXISTS invoices_read_authorized ON public.invoices;
CREATE POLICY invoices_read_authorized
  ON public.invoices FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR private.is_admin()
    OR (company_id IS NOT NULL AND private.is_company_manager(company_id))
  );

DROP POLICY IF EXISTS calls_read_authorized ON public.calls;
CREATE POLICY calls_read_authorized
  ON public.calls FOR SELECT TO authenticated
  USING (
    user_id = auth.uid()
    OR interpreter_id = auth.uid()
    OR private.is_admin()
    OR (company_id IS NOT NULL AND private.is_company_manager(company_id))
  );

REVOKE SELECT ON public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT (id, full_name, languages, availability_status)
  ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.get_my_profile()
RETURNS SETOF public.profiles
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.*
  FROM public.profiles p
  WHERE p.id = auth.uid();
$$;

CREATE OR REPLACE FUNCTION public.get_admin_profiles()
RETURNS SETOF public.profiles
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY SELECT p.* FROM public.profiles p;
END;
$$;

CREATE OR REPLACE FUNCTION public.approve_interpreter(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'Administrator access required' USING ERRCODE = '42501';
  END IF;

  UPDATE public.profiles
  SET approval_status = 'approved'
  WHERE id = p_user_id
    AND role = 'interpreter'
    AND approval_status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Pending interpreter not found' USING ERRCODE = 'P0002';
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.get_my_profile() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_admin_profiles() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.approve_interpreter(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_profile() TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_admin_profiles() TO authenticated;
GRANT EXECUTE ON FUNCTION public.approve_interpreter(uuid) TO authenticated;

ALTER TABLE public.company_memberships ENABLE ROW LEVEL SECURITY;
REVOKE INSERT, UPDATE, DELETE ON public.company_memberships FROM authenticated;

CREATE OR REPLACE FUNCTION public.invite_company_member(
  p_company_id uuid,
  p_user_id uuid,
  p_member_code text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_membership_id uuid;
BEGIN
  IF auth.uid() IS NULL OR p_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Invalid member invitation' USING ERRCODE = '42501';
  END IF;
  IF NOT private.is_company_manager(p_company_id) THEN
    RAISE EXCEPTION 'Company manager access required' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = p_user_id) THEN
    RAISE EXCEPTION 'Profile not found' USING ERRCODE = 'P0002';
  END IF;

  INSERT INTO public.company_memberships (company_id, user_id, member_code, role, status)
  VALUES (p_company_id, p_user_id, p_member_code, 'member', 'pending')
  RETURNING id INTO v_membership_id;

  RETURN v_membership_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_company_membership_status(
  p_membership_id uuid,
  p_status text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_company_id uuid;
  v_user_id uuid;
  v_role text;
BEGIN
  IF p_status NOT IN ('pending', 'active', 'suspended', 'removed') THEN
    RAISE EXCEPTION 'Invalid membership status' USING ERRCODE = '22023';
  END IF;

  SELECT cm.company_id, cm.user_id, cm.role
  INTO v_company_id, v_user_id, v_role
  FROM public.company_memberships cm
  WHERE cm.id = p_membership_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Membership not found' USING ERRCODE = 'P0002';
  END IF;
  IF v_user_id = auth.uid() OR NOT private.is_company_manager(v_company_id) THEN
    RAISE EXCEPTION 'Company manager access required' USING ERRCODE = '42501';
  END IF;
  IF v_role = 'owner' OR (v_role = 'admin' AND NOT private.is_company_owner(v_company_id)) THEN
    RAISE EXCEPTION 'Insufficient company role' USING ERRCODE = '42501';
  END IF;

  UPDATE public.company_memberships
  SET status = p_status
  WHERE id = p_membership_id;
END;
$$;

REVOKE ALL ON FUNCTION public.invite_company_member(uuid, uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.set_company_membership_status(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.invite_company_member(uuid, uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_company_membership_status(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.revoke_ai_processing_consent(p_consent_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  UPDATE public.ai_processing_consents
  SET revoked_at = now()
  WHERE id = p_consent_id
    AND user_id = auth.uid()
    AND revoked_at IS NULL;

  IF FOUND THEN
    RETURN true;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM public.ai_processing_consents c
    WHERE c.id = p_consent_id
      AND c.user_id = auth.uid()
      AND c.revoked_at IS NOT NULL
  );
END;
$$;

REVOKE ALL ON FUNCTION public.revoke_ai_processing_consent(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.revoke_ai_processing_consent(uuid) TO authenticated;

ALTER TABLE public.wallet_transactions
  DROP CONSTRAINT IF EXISTS wallet_payment_once;
ALTER TABLE public.wallet_transactions
  DROP CONSTRAINT IF EXISTS wallet_transactions_entry_type_check;
ALTER TABLE public.wallet_transactions
  ADD CONSTRAINT wallet_transactions_entry_type_check
  CHECK (entry_type IN ('credit', 'debit', 'refund', 'adjustment', 'adjustment_credit', 'adjustment_debit'));

CREATE OR REPLACE VIEW public.wallet_balances
WITH (security_invoker = true)
AS
  SELECT
    CASE WHEN company_id IS NULL THEN user_id ELSE NULL END AS user_id,
    currency,
    SUM(
      CASE
        WHEN entry_type IN ('credit', 'refund', 'adjustment_credit') THEN amount
        ELSE -amount
      END
    ) AS balance,
    company_id
  FROM public.wallet_transactions
  GROUP BY company_id, CASE WHEN company_id IS NULL THEN user_id ELSE NULL END, currency;

CREATE OR REPLACE VIEW public.transactions
WITH (security_invoker = true)
AS
  SELECT
    id,
    user_id,
    description,
    amount,
    CASE
      WHEN entry_type IN ('credit', 'refund', 'adjustment_credit') THEN 'credit'
      ELSE 'debit'
    END AS type,
    COALESCE(
      (SELECT p.provider_reference FROM public.payments p WHERE p.id = wallet_transactions.payment_id),
      idempotency_key
    ) AS reference,
    created_at
  FROM public.wallet_transactions;

REVOKE UPDATE, DELETE, TRUNCATE ON public.wallet_transactions FROM service_role;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.audit_logs FROM service_role;

CREATE OR REPLACE FUNCTION private.audit_sensitive_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_old jsonb;
  v_new jsonb;
  v_changed_fields jsonb;
  v_resource_id text;
BEGIN
  IF TG_OP <> 'INSERT' THEN
    v_old := to_jsonb(OLD);
  END IF;
  IF TG_OP <> 'DELETE' THEN
    v_new := to_jsonb(NEW);
  END IF;

  SELECT COALESCE(jsonb_agg(k ORDER BY k), '[]'::jsonb)
  INTO v_changed_fields
  FROM (
    SELECT key AS k FROM jsonb_object_keys(COALESCE(v_old, '{}'::jsonb)) AS old_keys(key)
    UNION
    SELECT key AS k FROM jsonb_object_keys(COALESCE(v_new, '{}'::jsonb)) AS new_keys(key)
  ) AS fields
  WHERE v_old -> fields.k IS DISTINCT FROM v_new -> fields.k;

  v_resource_id := COALESCE(v_new ->> 'id', v_old ->> 'id');
  INSERT INTO public.audit_logs (actor_id, action, resource_type, resource_id, details)
  VALUES (
    auth.uid(),
    lower(TG_OP),
    TG_TABLE_NAME,
    v_resource_id,
    jsonb_build_object(
      'changed_fields', v_changed_fields,
      'actor_role', COALESCE(nullif(current_setting('request.jwt.claim.role', true), ''), session_user)
    )
  );

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION private.prevent_immutable_row_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'Rows in % are immutable; append a correction instead', TG_TABLE_NAME
    USING ERRCODE = '55000';
END;
$$;

REVOKE ALL ON FUNCTION private.audit_sensitive_change() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION private.prevent_immutable_row_mutation() FROM PUBLIC, anon, authenticated;

DO $$
DECLARE
  v_table text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY[
    'profiles',
    'companies',
    'company_memberships',
    'payments',
    'wallet_transactions',
    'invoices',
    'ai_processing_consents',
    'bookings',
    'calls'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS %I ON public.%I', v_table || '_audit_change', v_table);
    EXECUTE format(
      'CREATE TRIGGER %I AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION private.audit_sensitive_change()',
      v_table || '_audit_change',
      v_table
    );
  END LOOP;
END;
$$;

DROP TRIGGER IF EXISTS wallet_transactions_immutable ON public.wallet_transactions;
CREATE TRIGGER wallet_transactions_immutable
  BEFORE UPDATE OR DELETE ON public.wallet_transactions
  FOR EACH ROW EXECUTE FUNCTION private.prevent_immutable_row_mutation();

DROP TRIGGER IF EXISTS audit_logs_immutable ON public.audit_logs;
CREATE TRIGGER audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW EXECUTE FUNCTION private.prevent_immutable_row_mutation();
