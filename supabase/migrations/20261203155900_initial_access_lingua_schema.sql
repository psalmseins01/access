-- Initial ACCESS Lingua schema.
-- Server-side integrations remain responsible for payments, wallet credits, and call state.

create extension if not exists btree_gist with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
grant usage on schema private to anon;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  phone text,
  avatar_url text,
  role text not null default 'client'
    check (role in ('client', 'interpreter', 'corporate', 'admin')),
  approval_status text not null default 'approved'
    check (approval_status in ('pending', 'approved', 'rejected', 'suspended')),
  languages text[] not null default '{}',
  professional_info text,
  availability_status text not null default 'offline'
    check (availability_status in ('offline', 'online', 'busy')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_email_lowercase check (email = lower(email))
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company_code text unique,
  billing_email text,
  phone text,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'suspended', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.company_memberships (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  member_code text,
  role text not null default 'member'
    check (role in ('owner', 'admin', 'member')),
  status text not null default 'pending'
    check (status in ('pending', 'active', 'suspended', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, user_id),
  unique (company_id, member_code)
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id),
  company_id uuid references public.companies (id),
  interpreter_id uuid references public.profiles (id),
  meeting_type text not null,
  industry_sector text,
  contract_status text,
  participant_count integer not null default 1 check (participant_count > 0),
  duration_minutes integer not null check (duration_minutes > 0),
  starts_at timestamptz not null,
  ends_at timestamptz,
  time_zone text not null,
  overtime_preference text,
  follow_up_requested boolean not null default false,
  company_name text,
  messaging_id text,
  contact_name text not null,
  contact_email text not null,
  contact_phone text,
  date_of_birth date,
  source_language text not null,
  target_language text not null,
  briefing_notes text,
  meeting_platform text,
  meeting_link text,
  status text not null default 'requested'
    check (status in (
      'requested', 'pending_payment', 'confirmed', 'assigned', 'in_progress',
      'completed', 'cancelled', 'declined', 'no_show'
    )),
  total_amount numeric(12, 2) check (total_amount is null or total_amount >= 0),
  currency text check (currency is null or currency ~ '^[A-Z]{3}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_interpreter_role check (interpreter_id is null or interpreter_id <> client_id)
);

alter table public.bookings
  add constraint bookings_interpreter_no_overlap
  exclude using gist (
    interpreter_id with =,
    tstzrange(starts_at, ends_at, '[)') with &&
  )
  where (
    interpreter_id is not null
    and status in ('requested', 'pending_payment', 'confirmed', 'assigned', 'in_progress')
  );

create index bookings_client_start_idx on public.bookings (client_id, starts_at desc);
create index bookings_company_start_idx on public.bookings (company_id, starts_at desc);
create index bookings_interpreter_start_idx on public.bookings (interpreter_id, starts_at desc);

create table public.interpreter_availability (
  id uuid primary key default gen_random_uuid(),
  interpreter_id uuid not null references public.profiles (id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  starts_at_local time not null,
  ends_at_local time not null,
  time_zone text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at_local > starts_at_local)
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id),
  company_id uuid references public.companies (id),
  booking_id uuid references public.bookings (id),
  provider text not null check (provider in ('paystack', 'flutterwave', 'paypal', 'manual')),
  provider_reference text,
  idempotency_key text not null unique,
  purpose text not null check (purpose in ('booking', 'subscription', 'wallet_top_up', 'emergency', 'other')),
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'pending'
    check (status in ('pending', 'succeeded', 'failed', 'cancelled', 'refunded', 'partially_refunded')),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_reference)
);

create index payments_user_created_idx on public.payments (user_id, created_at desc);

create table public.payment_events (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid references public.payments (id),
  provider text not null check (provider in ('paystack', 'flutterwave', 'paypal', 'manual')),
  provider_event_id text not null,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  processing_error text,
  unique (provider, provider_event_id)
);

create table public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id),
  company_id uuid references public.companies (id),
  payment_id uuid references public.payments (id),
  booking_id uuid references public.bookings (id),
  call_id uuid,
  entry_type text not null check (entry_type in ('credit', 'debit', 'refund', 'adjustment')),
  amount numeric(12, 2) not null check (amount > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  description text not null,
  idempotency_key text not null unique,
  created_at timestamptz not null default now(),
  constraint wallet_payment_once unique (payment_id)
);

create index wallet_transactions_user_created_idx
  on public.wallet_transactions (user_id, created_at desc);

create table public.calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id),
  company_id uuid references public.companies (id),
  interpreter_id uuid references public.profiles (id),
  provider text,
  provider_call_id text unique,
  language text not null,
  category text,
  status text not null default 'requested'
    check (status in ('requested', 'routing', 'ringing', 'connected', 'in_progress', 'completed', 'failed', 'cancelled')),
  connected_at timestamptz,
  ended_at timestamptz,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  cost numeric(12, 2) check (cost is null or cost >= 0),
  currency text check (currency is null or currency ~ '^[A-Z]{3}$'),
  rating smallint check (rating is null or rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ended_at is null or connected_at is null or ended_at >= connected_at)
);

alter table public.wallet_transactions
  add constraint wallet_transactions_call_fk
  foreign key (call_id) references public.calls (id);

create index calls_user_created_idx on public.calls (user_id, created_at desc);
create index calls_interpreter_created_idx on public.calls (interpreter_id, created_at desc);

create table public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  amount numeric(12, 2) not null check (amount >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  interval text not null check (interval in ('month', 'year', 'one_time')),
  entitlements jsonb not null default '{}'::jsonb,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id),
  company_id uuid references public.companies (id),
  plan_id uuid not null references public.subscription_plans (id),
  provider text check (provider is null or provider in ('paystack', 'flutterwave', 'paypal', 'manual')),
  provider_reference text,
  status text not null default 'pending'
    check (status in ('pending', 'active', 'past_due', 'cancelled', 'expired')),
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at >= starts_at)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id),
  booking_id uuid references public.bookings (id),
  rating smallint not null check (rating between 1 and 5),
  testimonial text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  moderated_by uuid references public.profiles (id),
  moderated_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.languages (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  code text,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text,
  content text not null,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  author_id uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  status text not null default 'draft' check (status in ('draft', 'active', 'closed')),
  closes_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  created_at timestamptz not null default now(),
  unsubscribed_at timestamptz
);

create unique index newsletter_subscribers_email_unique
  on public.newsletter_subscribers (lower(email));

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  user_id uuid references public.profiles (id),
  company_id uuid references public.companies (id),
  payment_id uuid references public.payments (id),
  amount numeric(12, 2) not null check (amount >= 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'draft' check (status in ('draft', 'issued', 'paid', 'void', 'overdue')),
  issued_at timestamptz,
  due_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (user_id is not null or company_id is not null)
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id),
  action text not null,
  resource_type text not null,
  resource_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.terms_acceptance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id),
  version text not null,
  accepted_at timestamptz not null default now(),
  unique (user_id, version)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id),
  channel text not null check (channel in ('email', 'in_app', 'sms', 'whatsapp')),
  subject text,
  body text not null,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed', 'read')),
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.ai_processing_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id),
  processing_type text not null check (processing_type in ('transcription', 'translation', 'transliteration')),
  provider text,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  check (revoked_at is null or revoked_at >= granted_at)
);

create or replace function private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function private.sync_booking_end_time()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.ends_at := new.starts_at + (new.duration_minutes::text || ' minutes')::interval;
  return new;
end;
$$;

create trigger bookings_sync_end_time
  before insert or update of starts_at, duration_minutes
  on public.bookings
  for each row execute function private.sync_booking_end_time();

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'client');
  insert into public.profiles (id, email, full_name, role, approval_status)
  values (
    new.id,
    lower(coalesce(new.email, '')),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when requested_role = 'interpreter' then 'interpreter' else 'client' end,
    case when requested_role = 'interpreter' then 'pending' else 'approved' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and p.approval_status = 'approved'
  );
$$;

create or replace function private.is_company_member(p_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.company_memberships cm
    where cm.company_id = p_company_id
      and cm.user_id = auth.uid()
      and cm.status = 'active'
  );
$$;

create or replace function private.is_company_manager(p_company_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.company_memberships cm
    where cm.company_id = p_company_id
      and cm.user_id = auth.uid()
      and cm.status = 'active'
      and cm.role in ('owner', 'admin')
  );
$$;

create or replace function private.is_related_company_profile(p_profile_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.company_memberships target_member
    join public.company_memberships current_member
      on current_member.company_id = target_member.company_id
    where target_member.user_id = p_profile_id
      and current_member.user_id = auth.uid()
      and target_member.status = 'active'
      and current_member.status = 'active'
  );
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'profiles', 'companies', 'company_memberships', 'bookings',
    'interpreter_availability', 'payments', 'calls',
    'subscription_plans', 'subscriptions', 'languages', 'posts', 'jobs', 'invoices'
  ]
  loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function private.touch_updated_at()',
      table_name || '_touch_updated_at',
      table_name
    );
  end loop;
end;
$$;

revoke all on all functions in schema private from public, anon;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_admin() to anon;
grant execute on function private.is_company_member(uuid) to authenticated;
grant execute on function private.is_company_manager(uuid) to authenticated;
grant execute on function private.is_related_company_profile(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.company_memberships enable row level security;
alter table public.bookings enable row level security;
alter table public.interpreter_availability enable row level security;
alter table public.payments enable row level security;
alter table public.payment_events enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.calls enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.reviews enable row level security;
alter table public.languages enable row level security;
alter table public.posts enable row level security;
alter table public.jobs enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.invoices enable row level security;
alter table public.audit_logs enable row level security;
alter table public.terms_acceptance enable row level security;
alter table public.notifications enable row level security;
alter table public.ai_processing_consents enable row level security;

grant select on public.profiles to authenticated;
grant update (full_name, phone, avatar_url, languages, professional_info, availability_status)
  on public.profiles to authenticated;
create policy profiles_read_authorized
  on public.profiles for select to authenticated
  using (
    id = auth.uid()
    or private.is_admin()
    or private.is_related_company_profile(id)
    or exists (
      select 1 from public.bookings b
      where b.client_id = profiles.id and b.interpreter_id = auth.uid()
    )
    or exists (
      select 1 from public.bookings b
      where b.interpreter_id = profiles.id and b.client_id = auth.uid()
    )
  );
create policy profiles_update_self
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());
create policy profiles_admin_update
  on public.profiles for update to authenticated
  using (private.is_admin())
  with check (private.is_admin());

create view public.interpreter_directory
  with (security_barrier = true)
as
  select id, full_name, languages, availability_status
  from public.profiles
  where role = 'interpreter'
    and approval_status = 'approved'
    and availability_status = 'online';
grant select on public.interpreter_directory to anon, authenticated;

grant select, insert, update, delete on public.companies to authenticated;
create policy companies_read_member
  on public.companies for select to authenticated
  using (private.is_admin() or private.is_company_member(id));
create policy companies_admin_manage
  on public.companies for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

grant select, insert, update, delete on public.company_memberships to authenticated;
create policy company_memberships_read_authorized
  on public.company_memberships for select to authenticated
  using (
    user_id = auth.uid()
    or private.is_admin()
    or private.is_company_manager(company_id)
  );
create policy company_memberships_admin_manage
  on public.company_memberships for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

grant select on public.bookings to authenticated;
grant insert (
  client_id, company_id, meeting_type, industry_sector, contract_status,
  participant_count, duration_minutes, starts_at, time_zone, overtime_preference,
  follow_up_requested, company_name, messaging_id, contact_name, contact_email,
  contact_phone, date_of_birth, source_language, target_language, briefing_notes,
  meeting_platform
) on public.bookings to authenticated;
grant update on public.bookings to authenticated;
create policy bookings_read_authorized
  on public.bookings for select to authenticated
  using (
    client_id = auth.uid()
    or private.is_admin()
    or (company_id is not null and private.is_company_member(company_id))
    or interpreter_id = auth.uid()
  );
create policy bookings_create_own_request
  on public.bookings for insert to authenticated
  with check (
    client_id = auth.uid()
    and interpreter_id is null
    and status = 'requested'
    and (company_id is null or private.is_company_member(company_id))
  );
create policy bookings_admin_update
  on public.bookings for update to authenticated
  using (private.is_admin()) with check (private.is_admin());

grant select, insert, update, delete on public.interpreter_availability to authenticated;
create policy interpreter_availability_read
  on public.interpreter_availability for select to authenticated
  using (interpreter_id = auth.uid() or private.is_admin());
create policy interpreter_availability_insert
  on public.interpreter_availability for insert to authenticated
  with check (
    interpreter_id = auth.uid()
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'interpreter' and p.approval_status = 'approved'
    )
  );
create policy interpreter_availability_update
  on public.interpreter_availability for update to authenticated
  using (interpreter_id = auth.uid() or private.is_admin())
  with check (interpreter_id = auth.uid() or private.is_admin());
create policy interpreter_availability_delete
  on public.interpreter_availability for delete to authenticated
  using (interpreter_id = auth.uid() or private.is_admin());

grant select on public.payments to authenticated;
create policy payments_read_authorized
  on public.payments for select to authenticated
  using (
    user_id = auth.uid()
    or private.is_admin()
    or (company_id is not null and private.is_company_member(company_id))
  );

grant select on public.payment_events to authenticated;
create policy payment_events_admin_read
  on public.payment_events for select to authenticated using (private.is_admin());

grant select on public.wallet_transactions to authenticated;
create policy wallet_transactions_read_authorized
  on public.wallet_transactions for select to authenticated
  using (
    user_id = auth.uid()
    or private.is_admin()
    or (company_id is not null and private.is_company_member(company_id))
  );

grant select on public.calls to authenticated;
grant insert (user_id, company_id, language, category) on public.calls to authenticated;
create policy calls_read_authorized
  on public.calls for select to authenticated
  using (
    user_id = auth.uid()
    or interpreter_id = auth.uid()
    or private.is_admin()
    or (company_id is not null and private.is_company_member(company_id))
  );
create policy calls_create_request
  on public.calls for insert to authenticated
  with check (
    user_id = auth.uid()
    and interpreter_id is null
    and status = 'requested'
    and (company_id is null or private.is_company_member(company_id))
  );

grant select on public.subscription_plans to anon, authenticated;
grant insert, update, delete on public.subscription_plans to authenticated;
create policy subscription_plans_public_active
  on public.subscription_plans for select to anon, authenticated
  using (is_active or private.is_admin());
create policy subscription_plans_admin_manage
  on public.subscription_plans for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

grant select on public.subscriptions to authenticated;
create policy subscriptions_read_authorized
  on public.subscriptions for select to authenticated
  using (
    user_id = auth.uid()
    or private.is_admin()
    or (company_id is not null and private.is_company_member(company_id))
  );

grant select on public.reviews to anon, authenticated;
grant insert (user_id, booking_id, rating, testimonial) on public.reviews to authenticated;
grant update, delete on public.reviews to authenticated;
create policy reviews_public_approved
  on public.reviews for select to anon, authenticated
  using (status = 'approved');
create policy reviews_read_own
  on public.reviews for select to authenticated
  using (user_id = auth.uid() or private.is_admin());
create policy reviews_create_pending
  on public.reviews for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending');
create policy reviews_admin_manage
  on public.reviews for update to authenticated
  using (private.is_admin()) with check (private.is_admin());

grant select on public.languages to anon, authenticated;
grant insert, update, delete on public.languages to authenticated;
create policy languages_public_active
  on public.languages for select to anon, authenticated
  using (is_active or private.is_admin());
create policy languages_admin_manage
  on public.languages for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

grant select on public.posts to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;
create policy posts_public_published
  on public.posts for select to anon, authenticated
  using (status = 'published' or private.is_admin());
create policy posts_admin_manage
  on public.posts for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

grant select on public.jobs to anon, authenticated;
grant insert, update, delete on public.jobs to authenticated;
create policy jobs_public_active
  on public.jobs for select to anon, authenticated
  using (status = 'active' or private.is_admin());
create policy jobs_admin_manage
  on public.jobs for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

grant insert (email) on public.newsletter_subscribers to anon, authenticated;
create policy newsletter_public_signup
  on public.newsletter_subscribers for insert to anon, authenticated
  with check (length(trim(email)) between 3 and 320 and position('@' in email) > 1);
grant select on public.newsletter_subscribers to authenticated;
create policy newsletter_admin_read
  on public.newsletter_subscribers for select to authenticated using (private.is_admin());

grant select on public.invoices to authenticated;
grant insert, update, delete on public.invoices to authenticated;
create policy invoices_read_authorized
  on public.invoices for select to authenticated
  using (
    user_id = auth.uid()
    or private.is_admin()
    or (company_id is not null and private.is_company_member(company_id))
  );
create policy invoices_admin_manage
  on public.invoices for all to authenticated
  using (private.is_admin()) with check (private.is_admin());

grant select on public.audit_logs to authenticated;
create policy audit_logs_admin_read
  on public.audit_logs for select to authenticated using (private.is_admin());

grant select, insert on public.terms_acceptance to authenticated;
create policy terms_acceptance_read_authorized
  on public.terms_acceptance for select to authenticated
  using (user_id = auth.uid() or private.is_admin());
create policy terms_acceptance_insert_self
  on public.terms_acceptance for insert to authenticated
  with check (user_id = auth.uid());

grant select on public.notifications to authenticated;
create policy notifications_read_authorized
  on public.notifications for select to authenticated
  using (user_id = auth.uid() or private.is_admin());

grant select on public.ai_processing_consents to authenticated;
grant insert (user_id, processing_type, provider, granted_at)
  on public.ai_processing_consents to authenticated;
create policy ai_consents_read_authorized
  on public.ai_processing_consents for select to authenticated
  using (user_id = auth.uid() or private.is_admin());
create policy ai_consents_insert_self
  on public.ai_processing_consents for insert to authenticated
  with check (user_id = auth.uid() and revoked_at is null);

create view public.wallet_balances
  with (security_invoker = true)
as
  select
    user_id,
    currency,
    sum(case when entry_type in ('credit', 'refund') then amount else -amount end) as balance
  from public.wallet_transactions
  group by user_id, currency;
grant select on public.wallet_balances to authenticated;

create view public.transactions
  with (security_invoker = true)
as
  select
    id,
    user_id,
    description,
    amount,
    case when entry_type in ('credit', 'refund') then 'credit' else 'debit' end as type,
    coalesce(
      (select p.provider_reference from public.payments p where p.id = wallet_transactions.payment_id),
      idempotency_key
    ) as reference,
    created_at
  from public.wallet_transactions;
grant select on public.transactions to authenticated;

insert into storage.buckets (id, name, public)
values ('profile-photos', 'profile-photos', false)
on conflict (id) do nothing;

create policy profile_photos_read_owner
  on storage.objects for select to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy profile_photos_insert_owner
  on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy profile_photos_update_owner
  on storage.objects for update to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy profile_photos_delete_owner
  on storage.objects for delete to authenticated
  using (bucket_id = 'profile-photos' and (storage.foldername(name))[1] = auth.uid()::text);

grant all on table
  public.profiles,
  public.companies,
  public.company_memberships,
  public.bookings,
  public.interpreter_availability,
  public.payments,
  public.payment_events,
  public.wallet_transactions,
  public.calls,
  public.subscription_plans,
  public.subscriptions,
  public.reviews,
  public.languages,
  public.posts,
  public.jobs,
  public.newsletter_subscribers,
  public.invoices,
  public.audit_logs,
  public.terms_acceptance,
  public.notifications,
  public.ai_processing_consents
to service_role;

do $$
declare
  table_name text;
begin
  foreach table_name in array array['bookings', 'calls', 'interpreter_availability']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end;
$$;

notify pgrst, 'reload schema';
