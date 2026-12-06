# Schema-to-Frontend Compatibility Matrix

**Evidence basis:** Repository source, initial migration `20261203155900`, and authorized additive remediation migrations `20261206120000` and `20261206130000`.
**Database classification:** Local remediation migrations and selected tests were verified only in isolated project `access-wp2-validation`; hosted state is unverified.
**Scope:** Complete Supabase operation search across `src/`, `public/`, `tests/`, and `supabase/`.

## Authorized remediation follow-up

The original inventory below records the WP1 source/schema mismatches; later source and migration changes supersede the noted profile, registration, wallet-write, admin-approval, finance, consent, membership, ledger, and balance-projection items. `get_my_profile`, `get_admin_profiles`, `approve_interpreter`, company membership RPCs, and consent grant/revoke RPCs now exist and are used or locally tested. Profile column grants are limited to relationship fields; private fields are delivered only through guarded self/admin RPCs. Browser payment callbacks and wallet/booking/call settlement writes were removed, and the payment UI is unavailable until trusted server verification is implemented. Corporate dashboard fields and trusted provider workflows remain unresolved; the `storage.objects` TRUNCATE grant also remains.

## Search and inventory approach

Searched for:
- `.from(...)` operations
- `.rpc(...)`
- `.storage` / `storage.objects`
- `functions.invoke(...)`
- Supabase Auth calls
- Supabase Realtime `.channel(...)`
- Migrations, grants, RLS, views, triggers, functions, and Storage policies

At the WP1 baseline, no `.rpc(...)` call was found. The authorized follow-up added profile, approval, membership, and consent RPC calls. No browser Storage operation or Edge Function implementation exists; one Edge Function invocation (`generate-ai-summary`) remains unresolved. The migration defines a private `profile-photos` bucket and owner-path policies, but the frontend does not invoke Storage.

## High-priority mismatches

| ID | Mismatch / source evidence | Migration contract | Disposition | Security and compatibility impact | Proposed correction |
|---|---|---|---|---|---|
| W1 | Earlier wallet/profile callers read `profiles.wallet_balance` | Migration has no `profiles.wallet_balance`; `wallet_balances` is the authoritative ledger projection | REMEDIATED LOCALLY | Client dashboards and Wallet now read `wallet_balances`; no direct profile balance reads remain. Multi-currency UI behavior remains unresolved | Keep balance reads on the projection; define multi-currency presentation |
| W2 | Earlier Wallet/booking/call pages updated profile balance and inserted transactions | Ledger/view writes are not granted to authenticated users | REMEDIATED LOCALLY / WORKFLOW BLOCKED | Browser balance/ledger writes were removed. Funding, booking settlement, and call initiation are disabled pending trusted operations | Implement verified server operations before restoring these flows |
| T1 | Wallet/admin/dashboard callers select or mutate `public.transactions` | Migration defines it as a read-only security-invoker view | PARTIALLY REMEDIATED | Read paths remain; browser inserts were removed. Server posting handler is absent | Keep view read-only; add audited trusted posting boundary when authorized |
| R1 | Earlier registration code upserted profile role/status/balance | Auth trigger creates client or pending interpreter profiles; direct profile insert is not granted | REMEDIATED LOCALLY | Registration no longer performs a direct profile upsert; profile creation is delegated to the Auth trigger | Preserve trigger as the creation boundary and test registration roles |
| B1 | Current booking availability queries in [`BookInterpreter.jsx`](../../src/pages/BookInterpreter.jsx) and [`VideoBooking.jsx`](../../src/pages/VideoBooking.jsx) use legacy `scheduled_time` | Migration uses `starts_at`/`ends_at`; a trigger derives `ends_at` | OPEN / WORKFLOW BLOCKED | Read queries remain incompatible. Client booking settlement/insertion is disabled | Align availability query contract and implement a trusted booking operation with overlap enforcement |
| B2 | Earlier booking inserts used legacy fields `user_id`, `language`, `scheduled_time`, `duration`, `status: scheduled` | Migration booking insert grant uses `client_id` and approved request fields | MITIGATED BY DISABLING WRITES | The incompatible browser insert path was removed; no working trusted booking operation replaced it | Do not re-enable until approved server transition and contract tests exist |
| C1 | Earlier call creation inserted UI fields beyond the migration contract | Migration call insert grant is only `user_id, company_id, language, category`; status defaults to `requested` | MITIGATED BY DISABLING CALL INITIATION | Browser call creation/payment flow was removed; no trusted call/provider operation exists | Keep initiation disabled pending trusted call/provider operation |
| C2 | Interpreter and corporate dashboard use UI statuses such as `Completed`/`In Progress`; see [`InterpreterDashboard.jsx`](../../src/pages/InterpreterDashboard.jsx) and [`CorporateDashboard.jsx`](../../src/pages/CorporateDashboard.jsx) | Migration status values are lower-case; call table lacks feedback/interpreter display/duration UI fields | OPEN | UI filters and display fields remain incompatible; call completion update was removed from the client | Map provider/UI state through a trusted operation after schema/business approval |
| P1 | [`CorporateDashboard.jsx:29-48`](../../src/pages/CorporateDashboard.jsx#L29) uses profile `company_id` and profile columns `department,status` | Migration uses `company_memberships`; profiles have no `company_id`, `department`, or `status` | REPLACE | Corporate tenant discovery and employee model do not exist as implemented | Resolve company membership via `company_memberships` and active membership checks |
| I1 | [`CorporateDashboard.jsx:86-95`](../../src/pages/CorporateDashboard.jsx#L86) reads invoices/audit logs and [`CorporateDashboard.jsx:111-120`](../../src/pages/CorporateDashboard.jsx#L111) writes audit log fields | Migration defines invoices; audit_logs has `actor_id/action/resource_type/resource_id/details`, no `company_id/user_id` | REFACTOR | Invoice RLS and audit insert contract mismatch; audit insert has no grant/policy for browser | Use `actor_id` and approved audited trusted operation |
| RV1 | [`Reviews.jsx:16-18`](../../src/pages/Reviews.jsx#L16) selects all reviews | Migration permits anon/auth read only of approved public reviews or own/admin reads | RETAIN with verification | Public read is migration-governed; UI must not imply moderation controls | Keep and label pending/unapproved data |
| A1 | Earlier [`AdminDashboard.jsx`](../../src/pages/AdminDashboard.jsx) updated `profiles.approval_status` directly | Approval is now guarded by `approve_interpreter(uuid)` and an admin check | REMEDIATED LOCALLY | Admin approval uses a guarded RPC and audit trigger; non-admin RPC attempts were denied in local tests | Keep direct profile approval writes prohibited |

## Object-by-object inventory

| Source location(s) | Object | Operation | Migration contract | Actor/RLS/grants | Disposition / issue |
|---|---|---|---|---|---|
| [`src/App.jsx`](../../src/App.jsx), [`Navbar.jsx`](../../src/components/Navbar.jsx), [`Login.jsx`](../../src/pages/Login.jsx) | `get_my_profile` | RPC | Guarded self profile result; `SECURITY DEFINER`, empty search path | Authenticated only; returns caller's row | Locally tested |
| [`src/pages/Register.jsx`](../../src/pages/Register.jsx) | Auth `signUp` | Auth | Auth trigger creates profile from mapped metadata; no browser profile upsert | Authenticated signup; trigger definer | Profile-creation boundary aligned; role choices remain limited by trigger |
| [`src/pages/Languages.jsx:48`](../../src/pages/Languages.jsx#L48) | `profiles` | SELECT | Migration `interpreter_directory` view exists; profiles table | Directory policy via view is public; table policy is role-limited | REFACTOR to directory view |
| [`src/components/ActivityCounters.jsx:82-86`](../../src/components/ActivityCounters.jsx#L82) | `profiles`, `calls` | SELECT/head | Tables exist | Authenticated policies may hide data; no public stats policy | PENDING_REVIEW |
| [`src/pages/Wallet.jsx`](../../src/pages/Wallet.jsx) | `wallet_balances`, `transactions`, `calls` | SELECT | Balance reads use ledger projection; transaction view is read-only | Authenticated RLS; no direct payment/wallet writes | Read path compatible; funding disabled |
| [`src/pages/ClientPortal.jsx`](../../src/pages/ClientPortal.jsx) | `get_my_profile`, `wallet_balances`, `calls`, `bookings` | RPC/SELECT | Own profile and wallet projection; legacy call/booking fields remain | Owner RLS and authenticated RPC | Partial; field/state alignment remains |
| [`src/pages/ClientDashboard.jsx`](../../src/pages/ClientDashboard.jsx) | `get_my_profile`, `wallet_balances`, `bookings`, `profiles`, `calls`, `transactions` | RPC/SELECT/UPDATE | Private own fields via RPC; relationship fields limited; transaction view read-only | Owner/profile grants; booking/call legacy contract remains | Profile access aligned; journey incomplete |
| [`src/pages/BookInterpreter.jsx`](../../src/pages/BookInterpreter.jsx) | `interpreter_directory`, `bookings` | SELECT | Booking settlement callback no longer writes wallet/transaction/booking records | Database remains authoritative; payment modal disabled | Trusted booking operation missing; workflow unavailable |
| [`src/pages/VideoBooking.jsx`](../../src/pages/VideoBooking.jsx) | `interpreter_directory`, `bookings` | SELECT | No browser settlement write; profile directory read is narrowed | Trusted booking operation missing; payment modal disabled | Workflow unavailable pending backend |
| [`src/pages/CallInterpreter.jsx`](../../src/pages/CallInterpreter.jsx) | `interpreter_directory` | SELECT | No persistent call creation/completion writes remain in this screen | Trusted provider operation missing; payment modal disabled | Workflow unavailable pending backend |
| [`src/pages/InterpreterPortal.jsx:35-144`](../../src/pages/InterpreterPortal.jsx#L35) | `profiles`, `bookings`, `calls` | SELECT/UPDATE | Profile update availability allowed; booking/call reads assigned | Availability status allowed values include offline/online/busy | RETAIN profile update only |
| [`src/pages/InterpreterDashboard.jsx:45-290`](../../src/pages/InterpreterDashboard.jsx#L45) | `bookings`, `profiles`, `calls` | SELECT/UPDATE | Dispatch board and assignment/update use `scheduled_time/status/scheduled`; migration only approved assigned RLS/admin update policy | No interpreter policy for broad booking update or assignment | REPLACE assignment/status behavior |
| [`src/pages/AdminDashboard.jsx`](../../src/pages/AdminDashboard.jsx) | `get_admin_profiles`, `approve_interpreter`, `bookings`, `transactions`, `reviews`, `companies` | RPC/SELECT | Admin profile reads/approval are guarded; transaction view read-only | Admin RPC checks approved admin profile; audit trigger records approval | Locally tested; other dashboard contracts remain |
| [`src/pages/CorporateDashboard.jsx:29-207`](../../src/pages/CorporateDashboard.jsx#L29) | `profiles`, `companies`, `calls`, `invoices`, `audit_logs` | SELECT/INSERT | Membership/tenant model mismatches; profile insert and audit insert lack tenant contracts | Active membership helper exists for read, but browser employee/audit writes not established | REPLACE |
| [`src/pages/TermsConditions.jsx:60-63`](../../src/pages/TermsConditions.jsx#L60) | `terms_acceptance` | INSERT | User/version contract exists; insert policy is user-owned | Authenticated; own insert with unique user/version | RETAIN |
| [`src/pages/Reviews.jsx:16-18`](../../src/pages/Reviews.jsx#L16) | `reviews` | SELECT | Public approved/own/admin policies | No raw review write UI found | RETAIN for read; moderation is unresolved |
| [`src/pages/Blog.jsx:23`](../../src/pages/Blog.jsx#L23), [`BlogPost.jsx:17`](../../src/pages/BlogPost.jsx#L17) | `posts` | SELECT | Published/admin policy | Public read permitted by policy | RETAIN |
| [`src/pages/Careers.jsx:17`](../../src/pages/Careers.jsx#L17) | `jobs` | SELECT | Active/admin policy | Public active read | RETAIN |
| [`src/pages/Blog.jsx:88`](../../src/pages/Blog.jsx#L88) | `newsletter_subscribers` | INSERT | Email-only column grant and strict shape policy | Anonymous/authenticated insert | RETAIN, verify email normalization |
| [`src/components/TranscriptViewer.jsx:38-67`](../../src/components/TranscriptViewer.jsx#L38) | Edge Function `generate-ai-summary` | Invoke | No repository function implementation or migration contract | Actor, consent, provider, secrets and rate limit unresolved | PENDING_REVIEW |
| Repository-wide search | Storage | No frontend calls | Private `profile-photos` bucket exists; owner-folder policies exist | Authenticated only, path must start with UID | PENDING_REVIEW; no frontend call found |
| App profile/admin, membership and consent callers | `get_my_profile`, `get_admin_profiles`, `approve_interpreter`, `invite_company_member`, `set_company_membership_status`, `grant_ai_processing_consent`, `revoke_ai_processing_consent` | RPC | Functions defined by additive remediation migrations | Authenticated execute only; role/owner checks inside definer functions | Selected local tests pass; hosted state unverified |

## Registration and profile trigger verification

The migration auth trigger is the only repository-defined automatic profile creation mechanism:

- Trigger: `on_auth_user_created` at migration line 465.
- It reads `raw_user_meta_data.role`.
- Only metadata `interpreter` becomes `role='interpreter'` and `approval_status='pending'`; all other roles become `client`/`approved`.
- It cannot produce the migration-supported `corporate` role from frontend metadata.
- The prior frontend profile upsert was removed; current registration relies on the Auth trigger.
- `wallet_balance` does not exist, and no browser write to that column remains.
- Profile update grants restrict browser updates to `full_name`, `phone`, `avatar_url`, `languages`, `professional_info`, and `availability_status`.
- The trigger maps interpreter signups to pending and all other metadata roles to client; corporate signup remains unsupported by this trigger.
- Guarded profile/admin RPCs now handle private profile reads and interpreter approval. Their selected local authorization cases passed; hosted state remains unverified.

## Payments and wallet verification

- Migration `payments` and `payment_events` exist, but frontend no Supabase payment operation was found.
- No Edge Function or webhook handler exists in the repository.
- `wallet_transactions` is table-backed and RLS enabled; authenticated clients have read access only.
- `wallet_balances` is a security-invoker view; it sums credits/refunds positive and debits/adjustments negative.
- `transactions` is a security-invoker view and is read-only in the frontend contract.
- The remediation removes the single-post-per-payment uniqueness restriction while retaining unique idempotency keys; selected partial-refund postings passed local synthetic tests.
- Explicit adjustment credit/debit types now project with the intended sign; personal and company balance projections passed selected local checks.
- Browser top-up, debit, booking settlement, and call billing writes were removed. Funding and transaction posting remain unavailable pending trusted provider verification and server operations.

## Booking, calls, reviews, companies, memberships and invoices

- `bookings` has an exclusion constraint for interpreter overlap and a trigger that derives `ends_at`; current availability queries still use `scheduled_time`. Browser booking settlement writes were removed, but a trusted booking operation is absent.
- Migration booking status is lower-case and UI states differ. Interpreter assignment/update code still attempts direct booking updates; migration update policy is admin-only, so interpreter self-assignment is not an authorized transition.
- `calls` has lower-case status states and duration/cost/currency fields; call initiation is disabled and the client-side completion update was removed. UI status/display mismatches remain.
- `company_memberships` is the only tenant relationship model. Frontend corporate code assumes `profiles.company_id` and profile department/status fields, which do not exist.
- `invoices` and `audit_logs` exist. Corporate code reads/writes extra fields and audit inserts do not match the audit table shape or browser insert grants/policies.
- `reviews` supports public approved reads and own/authenticated pending creation. Migration grants update/delete to authenticated but only has an admin update policy and no explicit own-update/delete policy, so client moderation/self-management is unresolved.
- The migration grants broad INSERT/UPDATE/DELETE on `companies`, `company_memberships`, and `invoices` to authenticated, while RLS policies are not consistently broad; actual policy behavior must be locally tested before this is considered safe.

## Storage, Edge Functions and RPC

- `profile-photos` private bucket is repository-defined.
- Storage object policies require the first folder path component to equal `auth.uid()`.
- No frontend Storage call was found.
- `generate-ai-summary` is invoked twice but no Edge Function directory or contract exists.
- Additive migrations define guarded profile, approval, membership, and consent RPCs. No trusted ledger, booking, payment, or call operation exists.
- Definer RPC boundaries and selected cases were validated locally; hosted function privileges and behavior remain unverified.
