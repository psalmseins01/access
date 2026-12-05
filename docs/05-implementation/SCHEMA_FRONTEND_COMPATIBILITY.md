# Schema-to-Frontend Compatibility Matrix

**Evidence basis:** Repository source and `supabase/migrations/20261203155900_initial_access_lingua_schema.sql`.
**Database classification:** `repository-defined` only. No hosted or local migration test evidence exists in this WP1 pass.
**Scope:** Complete Supabase operation search across `src/`, `public/`, `tests/`, and `supabase/`.

## Search and inventory approach

Searched for:
- `.from(...)` operations
- `.rpc(...)`
- `.storage` / `storage.objects`
- `functions.invoke(...)`
- Supabase Auth calls
- Supabase Realtime `.channel(...)`
- Migrations, grants, RLS, views, triggers, functions, and Storage policies

No `.rpc(...)`, browser Storage operation, or Edge Function implementation was found in repository source. One Edge Function invocation exists: `generate-ai-summary`. No corresponding implementation exists under `supabase/functions/`, so it is unresolved. The migration defines a private `profile-photos` bucket and owner-path policies, but the frontend does not currently invoke Storage.

## High-priority mismatches

| ID | Mismatch / source evidence | Migration contract | Disposition | Security and compatibility impact | Proposed correction |
|---|---|---|---|---|---|
| W1 | [`Wallet.jsx:40-46`](../../src/pages/Wallet.jsx#L40), [`ClientDashboard.jsx:100-114`](../../src/pages/ClientDashboard.jsx#L100), [`ClientPortal.jsx:30-38`](../../src/pages/ClientPortal.jsx#L30), and booking/call pages read `profiles.wallet_balance` | Migration has no `profiles.wallet_balance`; it has `wallet_transactions` and security-invoker `wallet_balances` view | REPLACE | Browser reads fail if migration is applied; no authoritative mutable balance is defined | Read `wallet_balances` (or trusted projection) and remove balance mutation |
| W2 | [`Wallet.jsx:89-96`](../../src/pages/Wallet.jsx#L89), [`BookInterpreter.jsx:238-246`](../../src/pages/BookInterpreter.jsx#L238), [`CallInterpreter.jsx:160-167`](../../src/pages/CallInterpreter.jsx#L160), [`VideoBooking.jsx:171-178`](../../src/pages/VideoBooking.jsx#L171) update profile balance and insert transactions | `wallet_balances` and `transactions` are views; profile has no balance column; wallet table is insert-ungranted to authenticated | REPLACE | Financial mutation is browser-authoritative and would be denied or fail | All postings through authenticated/edge/RPC trusted operation with idempotency |
| T1 | [`Wallet.jsx:51`](../../src/pages/Wallet.jsx#L51), dashboard/admin callers and four insert call sites use `public.transactions` | Migration defines `public.transactions` as a security-invoker view based on `wallet_transactions`; only `SELECT` is granted | REPLACE | Reads can work with RLS but inserts/updates/deletes cannot be valid inserts into a view by this schema | Replace insert calls with ledger RPC/trusted operation; keep view read-only |
| R1 | [`Register.jsx:69-77`](../../src/pages/Register.jsx#L69) upserts profile with `role`, `wallet_balance`, `approval_status` | Auth trigger creates a client profile or pending interpreter from metadata; migration grants no profile insert and only limited profile update columns | REFACTOR | Browser upsert can self-request role/approval and attempts nonexistent balance; trigger is the safe profile-creation boundary | Remove browser upsert; send approved metadata only; trusted/interpreter approval later |
| B1 | [`BookInterpreter.jsx:131-133`](../../src/pages/BookInterpreter.jsx#L131) and [`VideoBooking.jsx:98-100`](../../src/pages/VideoBooking.jsx#L98) query `scheduled_time` | Migration uses `starts_at`/`ends_at`, and a trigger derives `ends_at` | REPLACE | Availability queries and insert shapes fail or do not reflect actual ranges | Query and persist `starts_at`, `duration_minutes`, `ends_at`; validate overlap server-side |
| B2 | [`BookInterpreter.jsx:299-302`](../../src/pages/BookInterpreter.jsx#L299), [`VideoBooking.jsx:201-205`](../../src/pages/VideoBooking.jsx#L201) insert legacy fields `user_id`, `language`, `scheduled_time`, `duration`, `status: scheduled` | Migration insert grant for bookings includes `client_id`, booking fields, and rejects `interpreter_id/status`/`ends_at` at INSERT | REPLACE | Insert payload uses incompatible names and states | Call a booking trusted operation or align exact insert contract |
| C1 | [`CallInterpreter.jsx:178-183`](../../src/pages/CallInterpreter.jsx#L178) inserts call fields beyond migration contract | Migration call insert grant is only `user_id, company_id, language, category`; table status default is `requested`; no `interpreter_name` or `duration_minutes` | REPLACE | Direct call creation cannot persist UI-only fields and may be denied | Trusted call-request/provider operation |
| C2 | [`CallInterpreter.jsx:103`](../../src/pages/CallInterpreter.jsx#L103), [`InterpreterDashboard.jsx:159-162`](../../src/pages/InterpreterDashboard.jsx#L159), [`CorporateDashboard.jsx:56-67`](../../src/pages/CorporateDashboard.jsx#L56) use status `Completed`/`In Progress` or call feedback fields | Migration check status values are lower-case `completed`, `in_progress`; call table has no `feedback`, `interpreter_name`, or `duration_minutes` | REPLACE | Status filters do not match migration values; UI-only fields are unresolved | Map provider/UI state to migration states through trusted operation |
| P1 | [`CorporateDashboard.jsx:29-48`](../../src/pages/CorporateDashboard.jsx#L29) uses profile `company_id` and profile columns `department,status` | Migration uses `company_memberships`; profiles have no `company_id`, `department`, or `status` | REPLACE | Corporate tenant discovery and employee model do not exist as implemented | Resolve company membership via `company_memberships` and active membership checks |
| I1 | [`CorporateDashboard.jsx:86-95`](../../src/pages/CorporateDashboard.jsx#L86) reads invoices/audit logs and [`CorporateDashboard.jsx:111-120`](../../src/pages/CorporateDashboard.jsx#L111) writes audit log fields | Migration defines invoices; audit_logs has `actor_id/action/resource_type/resource_id/details`, no `company_id/user_id` | REFACTOR | Invoice RLS and audit insert contract mismatch; audit insert has no grant/policy for browser | Use `actor_id` and approved audited trusted operation |
| RV1 | [`Reviews.jsx:16-18`](../../src/pages/Reviews.jsx#L16) selects all reviews | Migration permits anon/auth read only of approved public reviews or own/admin reads | RETAIN with verification | Public read is migration-governed; UI must not imply moderation controls | Keep and label pending/unapproved data |
| A1 | [`AdminDashboard.jsx:177-181`](../../src/pages/AdminDashboard.jsx#L177) updates `profiles.approval_status` | Migration admin profile update policy exists, and admin role helper can authorize it | PENDING_REVIEW | Browser code may perform privileged update if caller is actually admin; migration lacks a dedicated audit/trusted operation | Prefer dedicated approved function and audit record |

## Object-by-object inventory

| Source location(s) | Object | Operation | Migration contract | Actor/RLS/grants | Disposition / issue |
|---|---|---|---|---|---|
| [`src/App.jsx:43-77`](../../src/App.jsx#L43), [`Navbar.jsx:34-67`](../../src/components/Navbar.jsx#L34), [`Login.jsx:34`](../../src/pages/Login.jsx#L34) | `profiles` | SELECT | Repository table | Authenticated select policy; own/admin/related/assigned cases | Partial compatible |
| [`src/pages/Register.jsx:50-79`](../../src/pages/Register.jsx#L50) | Auth `signUp`, `profiles` | Auth; upsert | Trigger creates profile; profile insert grant absent; limited update columns | Authenticated after signup; trigger security definer | Incompatible privileged assumptions |
| [`src/pages/Languages.jsx:48`](../../src/pages/Languages.jsx#L48) | `profiles` | SELECT | Migration `interpreter_directory` view exists; profiles table | Directory policy via view is public; table policy is role-limited | REFACTOR to directory view |
| [`src/components/ActivityCounters.jsx:82-86`](../../src/components/ActivityCounters.jsx#L82) | `profiles`, `calls` | SELECT/head | Tables exist | Authenticated policies may hide data; no public stats policy | PENDING_REVIEW |
| [`src/pages/Wallet.jsx:40-95`](../../src/pages/Wallet.jsx#L40) | `profiles`, `transactions`, `calls` | SELECT/UPDATE/INSERT | Table/view/insert mismatch detailed above | Profile update column grant excludes balance; view insert not granted | REPLACE |
| [`src/pages/ClientPortal.jsx:30-53`](../../src/pages/ClientPortal.jsx#L30) | `profiles`, `calls`, `bookings` | SELECT | Tables exist; `starts_at` and lower-case statuses | Own-row RLS | REFACTOR field/status compatibility |
| [`src/pages/ClientDashboard.jsx:39-239`](../../src/pages/ClientDashboard.jsx#L39) | `bookings`, `profiles`, `calls`, `transactions` | SELECT/UPDATE/DELETE | Calls rating; no feedback; transactions view | Realtime subscriptions to bookings, but delete is granted only by broad table grant and no delete RLS policy | REPLACE/REFACTOR |
| [`src/pages/BookInterpreter.jsx:131-299`](../../src/pages/BookInterpreter.jsx#L131) | `bookings`, `profiles`, `transactions` | SELECT/UPDATE/INSERT | Legacy fields vs migration; profile balance absent; transactions view | Booking insert limited to own client/requested; profile update excludes balance | REPLACE |
| [`src/pages/VideoBooking.jsx:59-201`](../../src/pages/VideoBooking.jsx#L59) | `profiles`, `bookings`, `transactions` | SELECT/UPDATE/INSERT | Legacy fields and online availability value mismatch | Same booking/wallet incompatibilities | REPLACE |
| [`src/pages/CallInterpreter.jsx:54-178`](../../src/pages/CallInterpreter.jsx#L54) | `profiles`, `calls`, `transactions` | SELECT/UPDATE/INSERT | Call insert whitelist and status contract | UI timers and browser debit not trusted | REPLACE |
| [`src/pages/InterpreterPortal.jsx:35-144`](../../src/pages/InterpreterPortal.jsx#L35) | `profiles`, `bookings`, `calls` | SELECT/UPDATE | Profile update availability allowed; booking/call reads assigned | Availability status allowed values include offline/online/busy | RETAIN profile update only |
| [`src/pages/InterpreterDashboard.jsx:45-290`](../../src/pages/InterpreterDashboard.jsx#L45) | `bookings`, `profiles`, `calls` | SELECT/UPDATE | Dispatch board and assignment/update use `scheduled_time/status/scheduled`; migration only approved assigned RLS/admin update policy | No interpreter policy for broad booking update or assignment | REPLACE assignment/status behavior |
| [`src/pages/AdminDashboard.jsx:32-189`](../../src/pages/AdminDashboard.jsx#L32) | `profiles`, `bookings`, `transactions`, `reviews`, `companies` | SELECT/UPDATE | Tables/views exist; admin policies govern many; transactions view read-only | Admin requires `private.is_admin()` and approved status; broad dashboard assumptions remain | REFACTOR/PENDING_REVIEW |
| [`src/pages/CorporateDashboard.jsx:29-207`](../../src/pages/CorporateDashboard.jsx#L29) | `profiles`, `companies`, `calls`, `invoices`, `audit_logs` | SELECT/INSERT | Membership/tenant model mismatches; profile insert and audit insert lack tenant contracts | Active membership helper exists for read, but browser employee/audit writes not established | REPLACE |
| [`src/pages/TermsConditions.jsx:60-63`](../../src/pages/TermsConditions.jsx#L60) | `terms_acceptance` | INSERT | User/version contract exists; insert policy is user-owned | Authenticated; own insert with unique user/version | RETAIN |
| [`src/pages/Reviews.jsx:16-18`](../../src/pages/Reviews.jsx#L16) | `reviews` | SELECT | Public approved/own/admin policies | No raw review write UI found | RETAIN for read; moderation is unresolved |
| [`src/pages/Blog.jsx:23`](../../src/pages/Blog.jsx#L23), [`BlogPost.jsx:17`](../../src/pages/BlogPost.jsx#L17) | `posts` | SELECT | Published/admin policy | Public read permitted by policy | RETAIN |
| [`src/pages/Careers.jsx:17`](../../src/pages/Careers.jsx#L17) | `jobs` | SELECT | Active/admin policy | Public active read | RETAIN |
| [`src/pages/Blog.jsx:88`](../../src/pages/Blog.jsx#L88) | `newsletter_subscribers` | INSERT | Email-only column grant and strict shape policy | Anonymous/authenticated insert | RETAIN, verify email normalization |
| [`src/components/TranscriptViewer.jsx:38-67`](../../src/components/TranscriptViewer.jsx#L38) | Edge Function `generate-ai-summary` | Invoke | No repository function implementation or migration contract | Actor, consent, provider, secrets and rate limit unresolved | PENDING_REVIEW |
| Repository-wide search | Storage | No frontend calls | Private `profile-photos` bucket exists; owner-folder policies exist | Authenticated only, path must start with UID | PENDING_REVIEW; no frontend call found |
| Repository-wide search | `.rpc(...)` | None | No RPC migrations/functions found except private helper functions | No public RPC contract | UNRESOLVED by repository evidence |

## Registration and profile trigger verification

The migration auth trigger is the only repository-defined automatic profile creation mechanism:

- Trigger: `on_auth_user_created` at migration line 465.
- It reads `raw_user_meta_data.role`.
- Only metadata `interpreter` becomes `role='interpreter'` and `approval_status='pending'`; all other roles become `client`/`approved`.
- It cannot produce the migration-supported `corporate` role from frontend metadata.
- Frontend registration simultaneously upserts `profiles` and supplies `role`, `approval_status`, and `wallet_balance`.
- `wallet_balance` does not exist.
- Profile update grants restrict browser updates to `full_name`, `phone`, `avatar_url`, `languages`, `professional_info`, and `availability_status`.
- The migration therefore supports profile trigger creation but does not support browser self-assignment of role/approval or balance fields.

## Payments and wallet verification

- Migration `payments` and `payment_events` exist, but frontend no Supabase payment operation was found.
- No Edge Function or webhook handler exists in the repository.
- `wallet_transactions` is table-backed and RLS enabled, with no authenticated INSERT/UPDATE/DELETE grant.
- `wallet_balances` is a security-invoker view; it sums credits/refunds positive and debits/adjustments negative.
- `transactions` is a security-invoker view and is read-only in the frontend contract.
- The migration's `wallet_payment_once` unique constraint on `payment_id` prevents more than one ledger row for a payment. This conflicts with a model that may require partial refunds or several adjustments tied to one payment.
- Adjustment sign semantics are encoded only by `entry_type='adjustment'`; the view treats every adjustment as a negative amount because it is not in the positive set. Positive and negative privileged adjustments are not explicitly represented.
- Frontend top-up, debit, and call/booking transaction writes bypass this model.

## Booking, calls, reviews, companies, memberships and invoices

- `bookings` has an exclusion constraint for interpreter overlap and a trigger that derives `ends_at`, but frontend operations use `scheduled_time`, `duration`, `language`, `user_id`, and status values absent from the migration.
- Migration booking status is lower-case and proposed states differ from UI state names. No frontend/server assignment state transition RPC exists.
- `calls` has lower-case status states and duration/cost/currency fields; frontend uses UI-only names and writes `status='Completed'`, `interpreter_name`, `duration_minutes`, and feedback.
- `company_memberships` is the only tenant relationship model. Frontend corporate code assumes `profiles.company_id` and profile department/status fields, which do not exist.
- `invoices` and `audit_logs` exist. Corporate code reads/writes extra fields and audit inserts do not match the audit table shape or browser insert grants/policies.
- `reviews` supports public approved reads and own/authenticated pending creation. Migration grants update/delete to authenticated but only has an admin update policy and no explicit own-update/delete policy, so client moderation/self-management is unresolved.
- The migration grants broad INSERT/UPDATE/DELETE on `companies`, `company_memberships`, and `invoices` to authenticated, while RLS policies are not consistently broad; actual policy behavior must be locally tested before this is considered safe.

## Storage, Edge Functions and RPC

- `profile-photos` private bucket is repository-defined.
- Storage object policies require the first folder path component to equal `auth.uid()`.
- No frontend Storage call was found.
- `generate-ai-summary` is invoked twice but no Edge Function directory or contract exists.
- No public RPC is defined for ledger, booking, payment, call, role, approval, company, invoice, or membership operations.
- Private helper functions exist only for trigger/RLS helpers; no public execute contract exists for product workflows.
