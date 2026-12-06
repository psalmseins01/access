# WP2 Database Security Review

**Review date:** 2026-12-06  
**Repository revision reviewed:** `33667402e26425fc2462debbcffac59452a33798` (`main`)  
**Scope:** Static review of `supabase/migrations/20261203155900_initial_access_lingua_schema.sql`; runtime claims are separately recorded in `LOCAL_SUPABASE_VALIDATION.md`.  
**Classification:** Migration findings are repository-defined. No hosted database was accessed.

## Executive summary

Static inspection finds **no direct anonymous or ordinary-authenticated path to self-assign admin or interpreter approval**. Isolated local tests confirmed the tested role-escalation paths are denied, owner/cross-company filters work for selected records, and direct wallet ledger insertion is denied. These results apply only to the tested local paths.

Two verified migration defects require correction design before production use:

1. Authenticated consent records have no revoke/update path.
2. The balance projection always subtracts `adjustment` entries, so an intended positive adjustment lowers the balance.

Runtime tests also confirmed that ordinary company members can read company-associated payments, wallet entries, and invoices, leaving the intended finance boundary unresolved (DB-005). Effective local PostgreSQL privilege inspection found `TRUNCATE` granted to `anon` and `authenticated` on sampled RLS-protected tables, including `storage.objects` (DB-019). RLS does not govern PostgreSQL `TRUNCATE`; however, no destructive statement was executed and no path to invoke it through the Supabase Data API was demonstrated. This is a high-priority effective-privilege risk, not a confirmed remote exploit.

## Authorized remediation follow-up

The user subsequently authorized implementation of the reviewed corrections. Additive migrations `20261206120000_wp2_security_remediation.sql` and `20261206130000_authoritative_ai_consent.sql` are applied in isolated local project `access-wp2-validation` only. Selected rollback-only regression tests confirmed owner/admin profile access boundaries, admin-only approval, company finance restricted to managers, suspended-company access denial, manager membership operations, server-stamped consent grant/revoke and audit, immutable ledger behavior, multiple partial refunds, and separate personal/company balance projections.

`TRUNCATE` privileges were removed locally from all inspected `public` tables for `anon` and `authenticated`, including default privileges for future tables created by the migration role. `storage.objects` remains `TRUNCATE`-granted to those roles by its owner, `supabase_storage_admin`; the migration runner cannot alter that owner's privileges. No truncate statement was executed. Whether any exposed interface can invoke it remains untested.

Browser balance/ledger writes and unverified payment-success paths were removed. The payment modal, wallet funding, browser booking settlement, and call initiation are disabled until trusted server-side provider verification and booking/call operations exist. These workflows are not complete. Profile reads needing private fields now use guarded self/admin RPCs. Hosted Supabase was not contacted.

## Findings summary

| ID | Severity | Classification | Finding |
|---|---|---|---|
| DB-001 | MEDIUM | Verified migration defect | Authenticated users cannot revoke AI-processing consent |
| DB-002 | MEDIUM | Verified SQL behavior; policy-dependent impact | Wallet balance projection always treats adjustment as a debit |
| DB-003 | MEDIUM | Verified schema limitation; policy-dependent impact | Unique `wallet_transactions.payment_id` blocks multiple entries for one payment |
| DB-004 | HIGH potential | Policy/PII scope unresolved | Profile row policy exposes all columns to booking counterparts and active co-members |
| DB-005 | HIGH potential | Client decision required | All active company members can read company financial records, not only managers |
| DB-006 | MEDIUM potential | Technical/business semantics unresolved | Active membership authorization does not check company status |
| DB-007 | MEDIUM potential | Trusted operation missing | No repository-defined trusted booking/call assignment, status, or billing operation |
| DB-008 | LOW potential | Least-privilege hardening | `private.is_admin()` is executable by `anon`; its body appears to return false without `auth.uid()` |
| DB-009 | LOW potential | Storage policy scope decision | Own-folder restriction exists, but nested path/file-type constraints are not specified |
| DB-010 | MEDIUM potential | Consent provenance/audit unresolved | Client can submit consent provider/time metadata; no consent audit trigger is present |
| DB-014 | MEDIUM | Functional authorization gap | Company manager membership writes in draft role matrix have no matching migration policy |
| DB-015 | MEDIUM potential | Ledger immutability not database-enforced | Trusted `service_role` can UPDATE/DELETE ledger rows; no append-only trigger |
| DB-016 | MEDIUM potential | Company wallet projection unresolved | Wallet ledger permits `company_id`, but balance view groups by user only |
| DB-017 | MEDIUM potential | Privileged changes lack audit enforcement | No migration trigger/function records profile approval, company, invoice, or other privileged changes in audit logs |
| DB-018 | LOW potential | Directory view relies on owner security semantics | Public interpreter view is security-barrier but not security-invoker; current selected fields and filters appear intentional |
| DB-019 | HIGH potential | Effective default `TRUNCATE` grants bypass row-level filtering at the SQL privilege layer | Local PostgreSQL grants `TRUNCATE` to `anon` and `authenticated` on sampled public tables and `storage.objects`; direct Data API reachability is untested |

Full evidence and proposed corrections are in [MIGRATION_FINDINGS_REGISTER.md](MIGRATION_FINDINGS_REGISTER.md).

## Review by security question

### Roles and profile privacy

- The authenticated profile update grant is column-limited; `role` and `approval_status` are not in the allowed update list. The self-update policy also requires row ID to equal `auth.uid()`. Static inspection does not show a normal user self-escalation path.
- The new-user trigger maps only requested interpreter metadata to `interpreter/pending`; other values become `client/approved`. This means users may request interpreter status but do not become approved interpreters through this trigger.
- Admin role creation is not exposed as an authenticated profile update.
- **Potential privacy exposure:** the profile SELECT policy permits self, admin, booking counterpart, and active co-company-member reads, but does not restrict selected columns. That means fields such as email, phone, and professional information can be visible under those policy relationships. Whether this exceeds the approved operational need is unresolved.
- **Runtime:** synthetic role tests confirmed the tested user could read its own profile, could not read an unrelated profile, and could not update its own `role`. Approval-status updates and the complete profile relationship matrix remain untested.

### User, interpreter, and tenant authorization

- Booking/call/payment/invoice/consent policies use owner, related interpreter, active membership, or admin tests.
- `private.is_company_member()` and `private.is_company_manager()` require active membership status. `private.is_related_company_profile()` requires both memberships active.
- The helpers do not appear to check `companies.status`. If a company is suspended but memberships remain active, tenant policy access may continue. Whether suspension should revoke all tenant access is unconfirmed.
- **Runtime:** a synthetic Company A member could not read Company B's company row. Other tenant records, suspended memberships, and company-status behavior remain untested.

### Corporate finance and administration

- Any active company member matches the migration policies for company-associated payments, wallet transactions, subscriptions, invoices, and calls. Manager status is used for membership visibility but is not consistently required for those financial records.
- This is a role-scope decision, not a confirmed defect until ACCESS Lingua approves which corporate roles can view each financial field/resource. The current policy is broader than a manager-only model.
- The draft role matrix describes company owner/admin membership management, but the migration's membership write policy is admin-only. This is a migration/role-matrix capability gap; it does not create unauthorized access for ordinary company members.
- A synthetic ordinary member was denied membership insertion (DB-014). Positive manager operations were not tested.
- A synthetic ordinary member could read company-associated payment, wallet ledger, and invoice records (DB-005). This is observed behavior; whether ordinary members should have that access remains a client decision.
- The migration defines an audit-log table and admin read policy, but no audit trigger or trusted mutation function was found for privileged profile, membership, payment, invoice, or consent changes. This leaves audit completeness dependent on future trusted application code.
- The public interpreter directory uses `security_barrier` but not `security_invoker`. It selects only identifier, name, languages, and online availability, and filters to approved online interpreters; static review finds no extra profile columns exposed by this view. The underlying owner/RLS behavior remains runtime-unverified.
- Companies, memberships, invoices, plans, posts, jobs, languages, and reviews have some broad authenticated table grants, but write policies are narrower or admin-only. RLS should continue to deny ordinary operations; runtime proof is pending.

### Ledger, payments, replay and reconciliation

- Authenticated grants for `payments`, `payment_events`, and `wallet_transactions` are read-only; there is no ordinary authenticated insert/update/delete path in the migration.
- Unique idempotency keys and unique provider/event identifiers provide static uniqueness constraints. They do not prove that a provider handler verifies signatures, uses a transaction, or behaves idempotently; no such handler is present in the repository.
- `wallet_payment_once` permits no more than one ledger entry for any non-null payment ID. This is incompatible with a multi-entry refund/adjustment model if such behavior is required.
- `wallet_balances` computes credit/refund positively and all other entries, including adjustment, negatively. The schema allows only a positive `amount`; it does not encode positive versus negative adjustment direction separately.
- Authenticated table grants are read-only, but `service_role` receives broad table grants and no trigger makes `wallet_transactions` append-only. Ledger immutability against trusted-role mistakes is therefore not database-enforced.
- Runtime tests denied authenticated direct wallet-ledger insertion and found no authenticated INSERT/UPDATE grant on sampled payment/event/ledger tables. Separately, local effective ACL inspection found `TRUNCATE` granted to `anon` and `authenticated` on sampled RLS-protected tables. PostgreSQL `TRUNCATE` is not row-filtered by RLS. No destructive operation was executed; whether an exposed API path can invoke it was not tested. See DB-019.
- The wallet table supports `company_id`, but `wallet_balances` groups only by `user_id,currency`. If company-owned wallets are intended, this view cannot produce a distinct company balance. Wallet ownership semantics are unresolved.
- No local balance reconciliation or duplicate-event tests ran.

### Booking and call integrity

- Booking creation is constrained to the authenticated client, null interpreter, requested status, and active company membership when a company is supplied. The migration defines an exclusion constraint on overlapping active assigned-interpreter intervals and a trigger deriving `ends_at`.
- These controls do not establish that a trusted assignment operation checks availability, status transitions, or company eligibility atomically. No product workflow RPC or Edge Function is defined in the repository.
- Calls have an owner-constrained insert policy and a narrow insert-column grant; client-supplied provider call ID, status, timestamps, duration, cost, currency, and rating are excluded from that insert grant.
- No normal authenticated call update policy or trusted provider event handler is present. Provider-authoritative billing remains unimplemented/unverified.
- **Runtime:** a synthetic client's booking status update affected zero rows, and an insert specifying a privileged call status was denied. Overlap concurrency, other forged fields, and provider state transitions remain untested.

### Functions, triggers and privilege boundaries

- Trigger/helper functions use `search_path = ''`, and referenced objects are schema-qualified, reducing search-path substitution exposure.
- Several helpers and profile creation use `SECURITY DEFINER`. Their effective owner is determined by the migration execution role; no explicit owner pin or runtime owner verification is included.
- Execute is revoked from PUBLIC/anon for private functions and then granted to authenticated for selected helpers. `private.is_admin()` is explicitly executable by `anon`; the body checks `auth.uid()` against an admin profile, so the static query appears to return false to anonymous callers, but this was not executed.
- Trigger-only helper execution relies on trigger invocation; profile creation is a privileged definer path and depends on correct ownership.
- **Runtime:** function owner, effective role, execute privileges, trigger execution identity, and anonymous call behavior are untested.

### Storage

- `profile-photos` is created as private. Storage object policies for select/insert/update/delete require the first folder component to match `auth.uid()`.
- Static review finds no direct cross-user path in that check. Nested path names and content types are not constrained by this migration; no MIME/size policy or admin access policy is defined here.
- No browser Storage API call was found in the WP1 repository inventory.
- **Runtime:** the private Storage endpoint returned HTTP 200 after startup stabilization. Synthetic owner-prefix read/write tests passed; another user's object was hidden, a foreign-prefix insert was denied, and anonymous reads returned zero rows. The Storage API delete path, encoded/traversal-like names, and file type behavior remain untested. Direct SQL object deletion was stopped by Supabase's protective trigger.

### Consent and audit

- AI consent insertion is restricted to the authenticated user's own `user_id`, and initial `revoked_at` must be null.
- Authenticated users have no update grant or policy to set `revoked_at`; deletion is not granted either. A user cannot revoke consent through this migration contract.
- Provider and granted timestamp are client-submitted fields within the insert grant. No consent audit trigger is defined.
- Audit logs are readable by admin under the migration policy; ordinary browser writes are not granted.
- No Edge Function implementation exists for the frontend's `generate-ai-summary` invocation, so enforcement of consent before processing cannot be established.
- **Runtime:** a synthetic owner attempting to update `revoked_at` was denied, confirming DB-001. Processing behavior after revocation cannot be tested because the revoke operation is absent.

## Runtime limitations and follow-up

The existing `supabase_*_access` Docker volumes were preserved. A fresh project ID `access-wp2-validation` was initialized under the session workspace with separate suffixed containers/volumes, and the migration copy was verified byte-identical. An ordinary startup initially failed health checks; a diagnostic retry kept only the isolated stack available while individual readiness was checked. All isolated containers later reported healthy, REST Admin/Auth/Storage probes returned HTTP 200, and local migration history confirmed `20261203155900` applied. No explicit migration-up or reset command was run.

Selected RLS and integrity probes were run with synthetic records in rollback-only transactions. The initial migration and both additive remediation migrations are recorded as applied in the isolated local project. No hosted project was contacted. The initial migration was not modified; the two additive migrations and related frontend safeguards were added after explicit authorization.

## Recommended next actions

1. Review the residual `storage.objects` `TRUNCATE` grant and establish a supported owner-level least-privilege mechanism for local and hosted projects.
2. Implement provider-authoritative payment verification and trusted booking/call operations only after backend/provider configuration and pricing are approved; current browser flows are disabled.
3. Align `CorporateDashboard` to `companies` and `company_memberships`; its current assumptions about profile, call, and audit columns remain incompatible.
4. Complete remaining Storage API/path, payment event replay, booking concurrency, consent-processing, and full function privilege tests in the isolated environment.
5. Review and separately authorize any hosted deployment or subsequent work package.
