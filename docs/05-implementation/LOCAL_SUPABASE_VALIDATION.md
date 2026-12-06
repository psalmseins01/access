# WP2 Local Supabase Validation

**Date:** 2026-12-06  
**Repository revision at validation:** `33667402e26425fc2462debbcffac59452a33798` (`main`)  
**Database classification:** The existing migration is applied and verified in the isolated local database. Only the specific tests listed below are `local-tested`; all other findings remain static or untested.

## Target identification and safety gate

The configured Supabase CLI project is local project ID `access` in `supabase/config.toml`. Configured local API/DB/Studio ports are 54321/54322/54323; PostgreSQL major version is 17. No hosted project was contacted.

Before attempting database execution, the local state was checked:

- `supabase --version`: 2.109.0.
- Initial `supabase status`: **BLOCKED**; CLI reported no `supabase_db_access` container.
- Docker context: `desktop-linux`.
- Docker Desktop/backend processes were present; at the first check the Docker CLI could not connect to `npipe:////./pipe/dockerDesktopLinuxEngine` (pipe not found). Docker Engine later became reachable (`docker info`: server 29.10.1).
- Before the isolated stack attempt, no containers were present. Existing volumes `supabase_db_access`, `supabase_edge_runtime_access`, and `supabase_storage_access` were found (created 2026-12-04/05). They were not mounted, reset, deleted, or inspected for row data.
- No listener was observed on the configured local Supabase ports before startup.
- A new Supabase project was initialized under the session workspace with project ID `access-wp2-validation`, distinct from the existing `access` project. A byte-identical copy of the migration was placed in that temporary project's migrations folder (SHA-256 equality verified).
- The isolated project's Docker volume names are suffixed `access-wp2-validation`, separate from the pre-existing `*_access` volumes.
- Startup was retried with `--ignore-health-check` only to keep the isolated containers available for diagnosis. This option was not treated as proof of readiness; readiness was checked separately using container health, local endpoints, and database connectivity.
- The isolated stack initially reported storage and pg_meta unhealthy. After the containers remained up, all running isolated containers reported healthy and REST Admin, Auth, and Storage probes returned HTTP 200.

**Safety decision:** The fresh isolated target was confirmed by its unique CLI project ID, container names, and separate volume names. Existing `*_access` volumes were preserved. No reset, delete, or hosted operation was performed. All test identities and rows were synthetic and created inside rollback-only transactions; post-test checks confirmed no test rows persisted.

## Migration execution

| Check | Command/action | Status | Evidence/reason |
|---|---|---|---|
| Verify original local target | `supabase status`; `docker ps -a`; `docker volume ls` | BLOCKED | No original `access` containers; pre-existing `*_access` volumes were preserved as potentially valuable |
| Check port collisions | `Get-NetTCPConnection` for configured Supabase ports | PASS | No listeners found before startup |
| Enumerate Docker volumes | `docker volume ls` | PASS | Existing volume names identified; no volume content read |
| Initialize isolated target | `supabase init --workdir <session>\files\access-wp2-validation` | PASS | Unique project ID `access-wp2-validation` |
| Copy migration for isolated test | Copy existing migration; compare SHA-256 | PASS | Byte-identical copy verified; repository migration unchanged |
| Initial isolated startup | `supabase start --workdir <session>\files\access-wp2-validation --exclude analytics,edge-runtime,studio,vector,imgproxy,inbucket` | FAIL (local tooling/readiness) | CLI exited 1 while analytics, storage, and pg_meta health checks were unhealthy |
| Diagnostic startup retry | Same isolated workdir and exclusions, with `--ignore-health-check` | PASS (startup only) | CLI returned 0; initial service health was still checked independently and not assumed ready |
| Isolated service readiness | `docker ps -a`; local `/rest-admin/v1/ready`, `/auth/v1/health`, `/storage/v1/status` probes | PASS | All isolated containers later reported healthy; endpoints returned HTTP 200; ports 54321, 54322, and 54324 accepted local TCP |
| Local migration history | `supabase migration list --local --workdir <session>\files\access-wp2-validation` | PASS | Successful after services stabilized; migration `20261203155900` appears as applied |
| Migration application | Observed isolated database migration history and `supabase_migrations.schema_migrations` | PASS | The exact existing migration is recorded as applied after isolated startup. The exact point of application within startup attempts was not separately instrumented; no explicit `supabase migration up` or reset was run |
| Migration schema presence | Local `psql` queries for the recorded migration and expected public objects | PASS | Migration row exists; `public.profiles` and `public.transactions` exist as defined by the migration |
| RLS runtime probes | Rollback-only SQL tests using synthetic users and `SET ROLE authenticated`/`anon` | PARTIAL PASS / FAIL | See executed-test table below; effective `TRUNCATE` grants were also discovered |
| Storage RLS probes | Rollback-only synthetic object/user tests | PARTIAL PASS | Owner-prefix reads/writes and anonymous read denial passed. Direct SQL deletion was stopped by Supabase Storage's protective trigger; Storage API delete was not tested |
| Hosted checks | Not run | NOT RUN | Prohibited and unnecessary for WP2 |

Earlier documentation records a prior Rest Admin readiness timeout on 2026-12-05. In this follow-up, the ordinary startup attempt again reported local health-check failures; retaining the isolated containers for diagnosis allowed them to stabilize. This was a local service-readiness issue, not evidence that the migration or application source is defective.

The first migration-history query timed out while the services were still starting. Once the isolated containers stabilized, the same migration-list command succeeded. The database was reached through the isolated container for test execution. No external Supabase endpoint was contacted.

## Executed-test results (pre-remediation)

| Test | Result | Evidence |
|---|---|---|
| Registration role mapping | PASS | Admin role in synthetic Auth metadata mapped to `client`; interpreter metadata mapped to `interpreter/pending` |
| Private profile ownership | PASS | Client A read own profile; unrelated Client B profile returned no rows |
| Self role escalation | PASS | Authenticated update of own `profiles.role` was denied |
| Cross-company isolation | PASS | Company A member could not read Company B company row |
| Corporate finance visibility | OBSERVED / DECISION REQUIRED | Ordinary Company A member read company-associated payment, wallet ledger, and invoice rows |
| Booking state mutation | PASS | Client update of own booking status affected zero rows |
| Direct ledger insert | PASS | Authenticated wallet-ledger insert was denied |
| Call state forgery | PASS | Authenticated insert specifying privileged call status was denied |
| Consent revocation | FAIL (confirmed migration defect DB-001) | Owner update of `revoked_at` was denied |
| Company membership write | PASS (member denied) | Ordinary member could not add a membership; manager-authorized positive path remains untested |
| Pending interpreter availability | PASS | Unapproved interpreter insert was denied |
| Private Storage object ownership | PARTIAL PASS | Owner-prefix object visible; other user's object hidden; foreign-prefix insert denied |
| Anonymous private Storage read | PASS | Anonymous role returned zero rows for the private bucket |
| Effective `TRUNCATE` privileges | FAIL (potential finding DB-019) | Local PostgreSQL reports `TRUNCATE` for `anon` and `authenticated` on migration-created public tables and `storage.objects`; no destructive `TRUNCATE` was executed. Data API exploitability was not tested |

Test identities, profile rows, company records, bookings, payments, wallet entries, invoices, consents, and Storage objects were created only inside transactions that were rolled back. Post-test counts for Auth users, profiles, and test Storage object names were zero.

## Authorized remediation validation

The target was re-confirmed from the isolated workdir's project ID `access-wp2-validation`, suffixed container names, and separate volumes. No hosted endpoint was contacted.

| Action/check | Result | Evidence |
|---|---|---|
| Corrected `20261206120000_wp2_security_remediation.sql` | PASS | First attempt failed before commit on unsupported default-privilege alteration for another role. The corrected migration removed foreign-owner ALTER DEFAULT PRIVILEGES and was then applied with `supabase migration up --local`. |
| `20261206130000_authoritative_ai_consent.sql` | PASS | Applied with `supabase migration up --local`; repository and isolated copies were hash-verified before application. |
| Migration history | PASS | Local history records `20261203155900`, `20261206120000`, and `20261206130000` as applied. |
| Public effective `TRUNCATE` ACL | PASS (inspected scope) | `anon` and `authenticated` lack effective `TRUNCATE` on inspected `public` tables; a transaction-local future table created by the migration role also had no such privilege. |
| Storage effective `TRUNCATE` ACL | FAIL / BLOCKED | `anon` and `authenticated` retain the privilege on `storage.objects`; ACL grantor/owner is `supabase_storage_admin`, and migration role `postgres` cannot assume that role. No truncate statement was executed. |
| Profile access boundary | PASS (selected cases) | `get_my_profile` returned only the synthetic caller's profile; direct SELECT grants for email, phone, and role are absent. Non-admin `get_admin_profiles` and approval RPC calls were denied. |
| Company finance and suspension | PASS (synthetic) | Ordinary member saw no company payments, ledger rows, or invoices; owner saw them. Suspended company was hidden despite active membership. |
| Membership management | PASS (synthetic) | Ordinary member invite denied; owner invitation and activation through RPC succeeded. |
| Consent grant/revoke | PASS (synthetic) | Direct authenticated INSERT denied; grant stamped through RPC; owner revoke succeeded; another user could not revoke. Audit behavior was confirmed for the tested admin approval. |
| Wallet ledger | PASS (synthetic) | Owner-level ledger UPDATE was blocked by the immutable trigger; `service_role` UPDATE/DELETE/TRUNCATE privileges and authenticated INSERT are absent. Two partial refunds for one payment were accepted. |
| Wallet projection | PASS (synthetic) | Personal balance calculation returned 110 for the tested credit/adjustment/refund/debit sequence; a company-owned refund projection returned 5 separately. |
| Residual cleanup | PASS | Post-test query found zero synthetic Auth users. Test transactions were rolled back. |
| Frontend checks | PASS | `npm run lint`, `npm test` (2 tests), `npm run build`, and `git diff --check` passed after source changes. Build retains the existing large-chunk advisory. |

These are selected local checks, not a complete security certification. The profile RPC and RLS cases used rollback-only SQL sessions with synthetic Auth users. API-level Storage path behavior, external provider replay, booking concurrency, consent-processing enforcement, and hosted state remain unverified.

## Remaining limitations

- Storage API deletion, encoded/traversal-like path behavior, and file content-type behavior remain untested. Direct SQL deletion of `storage.objects` raised the Supabase protective-trigger error and the transaction was rolled back.
- Payment event replay, concurrent booking overlap, the full privileged audit matrix, public directory output, and hosted function ownership/execute boundaries remain untested.
- The migration-list CLI initially timed out during startup but succeeded after service readiness. No migration reset was performed.
- The isolated stack is running and healthy at task completion. Its containers and suffixed volumes are separate from the preserved original `*_access` volumes.
- Storage's effective `TRUNCATE` grant remains because the migration execution role cannot alter default/object privileges owned by `supabase_storage_admin`; platform-supported remediation is unresolved.
- Payment, wallet funding, browser booking settlement, and call initiation are disabled until trusted server-side payment verification and booking/call operations are implemented. No provider payment was initiated during validation.
- `CorporateDashboard` continues to assume profile/company/call/audit fields that are absent or differently modeled in the migration; corporate frontend functionality remains incomplete.
