# Implementation State

## WP2.2-A documentation reconciliation (2026-12-09)

- Evidence from WP2.1 was reconciled with repository documentation and the latest implementation snapshot.
- The actual repository revision at reconciliation was `acd5fa4b06084573c16f43f5d2d9e8216b903984` on `main`; WP2.1 and earlier local snapshots referenced `d1ef053c0f396f9fa871e801b8330ad135719fed`. Neither revision mismatch changes the test evidence, but it prevents silently presenting an older report as proof of the later repository state.
- Selected local database controls passed in the isolated `access-wp2-validation` environment. They remain **Previously executed and reported** or **Partially verified**, not independently verified by WP2.2-A and not proof of hosted readiness.
- Wallet ledger database controls passed selected rollback-only tests, but provider-event processing and real payment operations remain absent.
- Corporate database membership and finance controls passed selected local tests; the CorporateDashboard schema mismatch remains open.
- AI consent ownership and revoke database controls passed locally; no processing-time enforcement or AI provider exists.
- Storage platform-level `TRUNCATE` and authenticated API reachability remain unresolved under DB-019.
- Booking overlap and browser insert restrictions passed selected local database checks; trusted assignment, lifecycle, billing and provider workflows remain blocked.
- Public interpreter directory checks remain limited to a synthetic approved directory record; complete portal/approval validation is not claimed.
- Final production acceptance remains NOT RECOMMENDED pending hosted evidence and approved provider decisions.

## Current phase
Authorized WP2 remediation applied and tested only in the isolated local Supabase project; hosted deployment and remaining platform-dependent findings are blocked pending review

## Baseline

- Repository branch: `main`
- Verified revision at WP2 start: `33667402e26425fc2462debbcffac59452a33798`
- Supabase Auth health: reachable with configured anon key (HTTP 200)
- Supabase REST schema probe: `public.profiles` not found (PGRST205/404)
- Production build: PASS
- ESLint: PASS
- Automated tests: 2 environment guard tests passing
- Supabase project: unverified; no hosted migration or function evidence
- Draft migration: `supabase/migrations/20261203155900_initial_access_lingua_schema.sql`
- Local POC environment: Docker 29.10.1 and Supabase CLI 2.109.0 are available
- Local Supabase startup: BLOCKED on Rest Admin readiness after a clean CLI/Docker retry

## WP0/WP1 revalidation

- Revision `50f6a0f47dc732a402855d6f14adced2a6ded683` confirmed on `main`.
- `npm run build`: PASS.
- `npm run lint`: PASS.
- `npm test`: PASS, 2 environment guard tests.
- Complete repository Supabase call search completed across `src/`, `public/`, `tests/`, and `supabase/`.
- Inventory evidence is recorded in [SCHEMA_FRONTEND_COMPATIBILITY.md](SCHEMA_FRONTEND_COMPATIBILITY.md).
- Baseline evidence is recorded in [BASELINE_REVALIDATION.md](BASELINE_REVALIDATION.md).
- No hosted or local Supabase migration application was performed.
- One Edge Function invocation exists (`generate-ai-summary`) but no repository implementation exists.
- No `.rpc(...)` or browser `.storage` call was found in the WP1 baseline; authorized follow-up added profile, approval, membership, and consent RPC calls.
- A private `profile-photos` bucket and owner-folder policies are repository-defined; no frontend Storage call was found.

## WP2 static review and local validation

- WP2 was authorized on 2026-12-06.
- Static review covered the initial migration's schema, constraints, grants, RLS, views, functions, triggers, role/tenant paths, wallet ledger, Storage, and consent.
- Findings and evidence are recorded in [DATABASE_SECURITY_REVIEW.md](DATABASE_SECURITY_REVIEW.md) and [MIGRATION_FINDINGS_REGISTER.md](MIGRATION_FINDINGS_REGISTER.md).
- The test design is recorded in [SECURITY_TEST_MATRIX.md](SECURITY_TEST_MATRIX.md).
- The existing `access` local project had three pre-existing Docker volumes; they were not mounted, reset, deleted, or overwritten.
- A fresh unique local project (`access-wp2-validation`) was initialized in the session workspace. The existing migration was copied byte-identically for isolated validation; the original `*_access` volumes were preserved.
- An ordinary startup initially failed health checks. A diagnostic retry retained the isolated containers, which later stabilized; all isolated containers were healthy and REST Admin, Auth, and Storage returned HTTP 200.
- Local migration history confirmed `20261203155900` applied. No explicit migration-up or reset command was run.
- Selected rollback-only synthetic-user tests passed for role mapping, self-role escalation denial, selected profile/company isolation, booking/call restrictions, direct wallet insertion, pending-interpreter availability, and Storage owner-prefix rules.
- Runtime testing confirmed consent revoke is denied and ordinary company members can read company-associated payments, wallet entries, and invoices.
- Effective local ACL inspection found `TRUNCATE` granted to `anon` and `authenticated` on sampled public tables and `storage.objects` (DB-019); no destructive statement or Data API exploit test was performed.
- Test coverage remains partial; see [SECURITY_TEST_MATRIX.md](SECURITY_TEST_MATRIX.md) and [LOCAL_SUPABASE_VALIDATION.md](LOCAL_SUPABASE_VALIDATION.md). Hosted Supabase was not contacted.

## Authorized remediation follow-up

- The user authorized implementing the reviewed corrections. No hosted database was contacted.
- Additive migrations `20261206120000_wp2_security_remediation.sql` and `20261206130000_authoritative_ai_consent.sql` are applied in isolated local project `access-wp2-validation`; both appear in local migration history.
- Local effective `TRUNCATE` privileges are now absent for `anon` and `authenticated` on all inspected `public` tables, including future `public` tables created by the migration role. The grant remains on `storage.objects`, whose owner is `supabase_storage_admin`; the migration runner cannot alter that owner's privileges. This remains unresolved and no truncate was executed.
- Local security regression checks passed for private/self and admin profile RPC boundaries, admin-only approval, company finance role restriction, suspended-company access denial, manager membership RPCs, consent grant/revoke ownership and audit, wallet immutability, multiple partial refunds, and personal/company wallet projections.
- Browser wallet writes and client-supplied payment success paths were removed. The payment modal, wallet funding, browser booking settlement, and call initiation remain unavailable until trusted server-side payment verification and booking/call operations exist; these features are not complete.
- Profile reads now use owner/admin RPCs where private fields are needed; public relationship reads use restricted fields or the approved directory view.
- The corporate dashboard still assumes profile/company columns and call/audit fields absent from the migration. It is not made complete by the database membership RPCs.
- Working tree remains dirty; original uncommitted changes were preserved.

## Completed requirements

- Repository structure and package inspection
- Application route inventory
- Supabase frontend usage inventory
- Environment variable-name inventory
- Baseline build and lint checks
- Initial governance and discovery documents
- Feature inventory and gap/risk evidence
- Initial MOU requirements register
- Initial product, functional, non-functional, business-rule, acceptance, and traceability documents
- Located and extracted the MOU PDF as an authoritative scope source
- Initial Phase 3 information architecture and critical journey specifications drafted
- Initial Phase 4 system architecture, trusted state machines, and RLS role matrix drafted
- Initial Phase 5 POC plan drafted for booking, payment, wallet, OPI, video, and RLS

## In progress
- Completed foundation quality tooling
  - ESLint configuration repaired
  - Node test command established
  - Supabase public environment variables guarded
  - Concrete baseline source lint issues corrected
  - Theme context split to satisfy Fast Refresh lint boundaries
- Completed interim booking form specification and printable HTML draft
- Initial draft Supabase migration and database setup artifacts present

## Pending

- Authorised Supabase project inspection
- Supabase schema/RLS/function/storage/Reatime verification; no privileged credentials used
- Signed MOU and approved pricing/business rules
- Interim Google Form/Doc deliverable
- Phase 2 requirements gate approval and unresolved business-rule decisions
- Phase 3 design approval for navigation, critical journeys, wireframes, and interaction states
- Phase 4 architecture and RLS review
- Remaining local Supabase matrix coverage, including booking concurrency, payment replay, ledger reconciliation, Storage API delete/path handling, function privileges, and audit behavior
- Review effective `TRUNCATE` privileges and determine whether any exposed interface can invoke them
- Hosted schema deployment approval and target-project confirmation
- Approved POC environment and test accounts
- Payment, OPI, and video provider decisions
- Architecture and RLS design
- Calling, wallet, payment, and booking technical proofs
- Complete test infrastructure and feature/security suites
- Signed MOU or approved scope clarification
- Phase 2 requirements approval
- Approved pricing/business questionnaires beyond the MOU
- Confirmation of MOU execution where signature fields are blank

## Deferred

- Feature redevelopment
- Supabase migrations
- Payment provider implementation
- Production OPI implementation
- AI transcription activation
- Production deployment

## Changed files

The authorized remediation follow-up modified the additive SQL migrations, profile/payment-related frontend call sites, and the WP2 evidence/state documents. The original initial migration and `Master Prompt.md` were not modified.

## Database changes

- Added two additive remediation migrations. Both are applied only in isolated local project `access-wp2-validation`.
- The original initial migration was not modified. No hosted database was contacted.

## Tests executed

| Check | Result | Evidence |
|---|---|---|
| `npm run build` | PASS | Vite build completed; PWA assets generated |
| `npm test` | PASS | 2 environment guard tests passed |
| `npm run lint` | PASS | ESLint completes with no errors or warnings |
| `npm run build` | PASS | Vite and PWA production build completed |
| Interim form build assets | PASS | `public/interim-booking-form.html` included in Vite output |
| `supabase start` | BLOCKED | Docker could not commit Studio image layer `155fb8f...`; no local database container was available |
| Clean `supabase stop` + `supabase start --debug` | BLOCKED | Stack startup timed out waiting for `127.0.0.1:54321/rest-admin/v1/ready`; no POC migration was applied |
| Isolated `supabase start --workdir ...access-wp2-validation` | FAIL (local tooling) | CLI exited 1; analytics, storage, pg_meta unhealthy; isolated DB itself reported healthy during startup |
| `supabase migration list --local --workdir ...access-wp2-validation` | BLOCKED | `LegacyDbConnectError`; no DB connection after failed startup |
| `supabase migration up --local` (remediation 20261206120000) | PASS | Applied to isolated project after removing unsupported foreign-role default-privilege alterations |
| `supabase migration up --local` (remediation 20261206130000) | PASS | Authoritative consent grant RPC applied to isolated project |
| Isolated `supabase migration list --local` | PASS | Initial migration and both remediation migrations are recorded as applied |
| Rollback-only security regression tests | PASS (selected matrix) | Company finance and suspension, membership RPCs, self/admin profile boundaries, consent grant/revoke, audit, wallet projection/refunds, and immutable-ledger checks passed |
| Local REST Admin/Auth/Storage readiness | PASS | HTTP 200 after isolated services stabilized |
| Effective `TRUNCATE` privilege inspection | PARTIAL PASS | `anon`/`authenticated` lack `TRUNCATE` on inspected `public` tables and future migration-role tables; privilege remains on platform-owned `storage.objects` and was not exercised |

## Known defects

- The repository has a 1.11 MB main bundle size warning.
- Payment callbacks are not authoritative; payment and wallet mutation flows are disabled pending trusted server operations.
- Call UI is not connected to a verified voice provider.
- The existing migration is recorded as applied in the isolated local project; selected rollback-only RLS test evidence is available.
- Existing production build reports a 1.11 MB main bundle size warning.
- Dependency audit reports npm advisories; no dependency upgrade was performed in this slice.
- Browser profile/wallet balance mutations and browser transaction inserts have been removed from the touched payment flows; wallet funding remains disabled pending trusted server operations.
- `transactions` remains a read-only view; frontend writes to it have been removed.
- Registration now relies on the database Auth trigger instead of a profile upsert.
- Booking frontend fields use `scheduled_time`, `language`, `duration`, `user_id`, and UI statuses that differ from migration fields/states.
- Call frontend fields/statuses differ from migration calls contract.
- Corporate frontend assumes `profiles.company_id`, `department`, `status`, and audit fields absent or mismatched by migration.
- Interpreter assignment/status updates lack migration-defined trusted operations.
- Local remediation now provides owner-bound consent grant/revoke, finance-limited company policies, active-company membership checks, manager membership RPCs, an explicit wallet adjustment direction, multiple payment-linked ledger postings, personal/company balance projections, immutable wallet/audit rows, and audit triggers (DB-001/002/003/005/006/010/014/015/016/017).
- Profile column grants and guarded profile RPCs reduce PII exposure; complete UI-level corporate contact handling remains unverified (DB-004).
- No trusted booking/call/payment provider operations exist. Related browser workflows were disabled rather than represented as complete (DB-007).
- Public table `TRUNCATE` grants are removed locally; platform-owned Storage `TRUNCATE` remains unresolved (DB-019).
- Storage path normalization, the public interpreter view's execution context, and remaining matrix cases are untested (DB-009/018).

## Open risks

See [Risk Register](../../02-discovery/RISK_REGISTER.md).

## Pending decisions

- Approved product scope and complete role model
- Approved payment gateway(s) and trusted webhook operations
- Approved OPI voice provider and trusted call workflow
- Approved service pricing and remaining wallet business rules
- Approved video meeting provider and trusted booking workflow
- AI processing provider and enforcement after consent revocation
- Environment and production hosting

## External dependencies

- Supabase project access
- Paystack credentials/approval
- Optional Flutterwave and PayPal commercial approval
- Voice and video provider selection
- Signed MOU and approved business documents

## Last verified repository revision

`33667402e26425fc2462debbcffac59452a33798` (`main`)

## Foundation slice changed files

- `eslint.config.js`
- `package.json`
- `package-lock.json`
- `src/lib/environment.js`
- `src/lib/supabaseClient.js`
- `tests/environment.test.js`
- `src/App.jsx`
- `src/components/ActivityCounters.jsx`
- `src/components/TranscriptViewer.jsx`
- `src/context/ThemeContext.jsx`
- `src/context/themeContextInstance.js`
- `src/context/useTheme.js`
- `src/pages/AdminDashboard.jsx`
- `src/pages/BookInterpreter.jsx`
- `src/pages/CallInterpreter.jsx`
- `src/pages/ClientDashboard.jsx`
- `src/pages/ClientPortal.jsx`
- `src/pages/VideoBooking.jsx`
- `src/pages/VideoInterpretation.jsx`
- `public/interim-booking-form.html`
- `docs/05-implementation/INTERIM_BOOKING_FORM_SPEC.md`

## Next recommended task

Review the remediation evidence and residual risks, especially the platform-owned `storage.objects` TRUNCATE grant, incomplete local security matrix, and corporate frontend/schema mismatch. Resolve provider and product decisions, then authorize any additional migration, feature work, or hosted deployment as a separate work package.
