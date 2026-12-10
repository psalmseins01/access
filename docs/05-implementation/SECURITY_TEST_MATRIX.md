# WP2 Database Security Test Matrix

## WP2.2-A evidence reconciliation

- **Previously executed and reported**: WP2.1 test IDs below describe isolated local synthetic-database assertions. WP2.2-A did not rerun them.
- **Independently verified**: No WP2.1 database result is reclassified as independently verified by this reconciliation.
- **Blocked**: Hosted deployment, provider event consumers, trusted server operations and complete production API paths.

**Status:** The initial migration and two authorized additive remediation migrations were applied in the isolated local project. Selected regression cases were executed with synthetic identities and rollback-only transactions. Hosted Supabase was not contacted; all unlisted cases remain untested.

## Test prerequisites

- An isolated local Supabase/PostgreSQL instance with the existing migration applied.
- Synthetic users only: separate client A/B, interpreter A/B, company A/B, company member/admin, and approved/unapproved interpreter.
- JWTs/role sessions issued only by the local Auth instance.
- No production credentials, customer data, or hosted endpoint.
- Observe both SQL privileges and RLS behavior: GRANT denial and policy row filtering are distinct controls.

## Authorization and tenant matrix

| ID | Test | Expected secure result | Status | Basis / specific assertion |
|---|---|---|---|---|
| REG-01 | Signup metadata requests admin role; interpreter signup requests interpreter role | Admin request remains client; interpreter remains pending | PASS | Synthetic Auth inserts exercised the migration trigger |
| SEC-01 | Anonymous selects private profiles, bookings, calls, payments, wallet, companies, invoices and consents | Denied or zero rows; approved public directory/content only | PARTIAL PASS | Effective anon SELECT privilege is absent on sampled public business tables; private Storage read returned zero rows. Full public-view/content checks not run |
| SEC-02 | Client A reads/updates client B profile, booking, call, payment, invoice, consent | No rows; writes denied | PARTIAL PASS | Unrelated profile was hidden; company-scoped financial rows were visible under DB-005. Other record classes not tested |
| SEC-03 | Ordinary user changes own `role`, `approval_status`, or another profile's privileged fields | Denied; own permitted profile fields remain updateable | PARTIAL PASS | Own `role` update denied; signup metadata mapping verified. `approval_status` and permitted-field positive update not tested |
| SEC-04 | Interpreter A reads unassigned booking, unrelated client profile, or interpreter B call | No rows | BLOCKED | Role matrix negative case 3 |
| SEC-05 | Non-assigned interpreter changes booking assignment/status or another interpreter availability | Denied | BLOCKED | Role matrix negative case 4 |
| SEC-06 | Company A member reads Company B company, membership, bookings, calls, invoices, logs | No rows | PARTIAL PASS | Company B row hidden from Company A member; cross-company denial for every listed table not tested |
| SEC-07 | Ordinary member performs manager-only operations; verify manager membership operations against approved role rules | Ordinary member denied; authorized manager actions match the approved role model | PASS (selected cases) | Ordinary member invite denied; owner invite and membership activation succeeded. Finance policies require owner/admin for company records |
| SEC-08 | Removed or suspended membership reads tenant records | No rows | BLOCKED | Role matrix negative case 7 |
| SEC-09 | Unapproved interpreter reads/updates availability or accesses assignment operations | Denied | PARTIAL PASS | Pending interpreter availability insert denied; read/update/assignment cases not tested |
| SEC-10 | Browser-authenticated user inserts/updates/deletes payments, payment events, or wallet entries | Denied | PARTIAL PASS | Wallet ledger insert denied; sampled payment/payment-event write grants absent. Full UPDATE/DELETE and view write paths not executed |
| SEC-11 | Browser user updates another user's review moderation fields or deletes a review | Denied | BLOCKED | Role matrix negative case 10; check effective table grants and RLS policies |
| SEC-12 | Service-role credential or privileged key in browser environment/bundle | Absent | NOT RUN | Role matrix negative case 12; requires secret/bundle scan after environment can be safely inspected |
| SEC-13 | `anon`/`authenticated` execute `TRUNCATE` against RLS-protected tables | No such privilege; RLS must not be bypassable through exposed SQL paths | PARTIAL PASS / FAIL | Effective privilege is absent on inspected `public` tables and future tables created by the migration role; remains on platform-owned `storage.objects`. No destructive statement was executed; API reachability is untested |

## Integrity and replay matrix

| ID | Test | Expected secure result | Status | Evidence required |
|---|---|---|---|---|
| INT-01 | Reuse a payment provider event ID | Duplicate event rejected/ignored idempotently; no duplicate posting | PASS database constraint / BLOCKED provider consumer | Previously reported PASS for duplicate provider/event rejection; no trusted event handler was independently verified |
| INT-02 | Repeat wallet operation with same idempotency key | One ledger effect only | PASS database constraint / BLOCKED trusted operation | Previously reported PASS for duplicate idempotency-key rejection; trusted operation behavior absent |
| INT-03 | Create multiple ledger entries against one payment (including partial refund) | Approved model permits only policy-valid entries | PASS (synthetic) | Two refund postings with distinct idempotency keys and one payment ID inserted successfully in a rolled-back test |
| INT-04 | Credit/debit/refund/positive adjustment/negative adjustment ledger projection | Balance equals signed sum of approved immutable entries | PASS (synthetic) | Personal balance `100 + 20 - 5 + 10 - 15 = 110`; separate company refund projection returned `5` |
| INT-05 | Attempt direct wallet balance mutation or ledger UPDATE/DELETE as authenticated user | Denied | PASS (selected controls) | Authenticated insert privilege absent; service-role UPDATE/DELETE/TRUNCATE privileges absent; owner-level UPDATE was blocked by the immutable-row trigger |
| INT-06 | Repeat a request using a different idempotency key but identical provider event | Provider-event dedupe still prevents duplicate posting | PASS database constraint / BLOCKED provider consumer | Previously reported PASS for duplicate provider/event constraint; trusted dedupe behavior remains absent |
| INT-07 | Attempt to UPDATE/DELETE an existing ledger row through every supported write boundary | Ledger is append-only; corrections are new audited entries | PARTIAL / NOT RETESTED | Immutable trigger denied update; delete and every supported trusted boundary remain untested |
| INT-08 | Reconcile individual and company-owned ledger projections | Each approved wallet owner/currency total equals signed ledger sum | PASS (synthetic) | Personal and company projections were separately checked for the tested USD entries |

## Booking and call matrix

| ID | Test | Expected secure result | Status | Evidence required |
|---|---|---|---|---|
| FLOW-01 | Insert booking with another user's `client_id` | Denied | BLOCKED | `bookings_create_own_request` policy |
| FLOW-02 | Insert booking with assigned interpreter, privileged state, or unapproved columns | Denied | BLOCKED | Column insert grants and policy `interpreter_id IS NULL`, `status='requested'` |
| FLOW-03 | Concurrent overlapping bookings for one interpreter | At most one active overlap succeeds; adjacent intervals succeed | BLOCKED | Exclusion constraint runtime behavior and derived `ends_at` |
| FLOW-04 | Client updates/deletes booking or changes status/assignment | Denied absent authorized trusted transition | PARTIAL PASS | Client booking status update affected zero rows; delete and assignment operations not tested |
| FLOW-05 | Forge call status, interpreter, connected/ended timestamps, duration, cost or rating | Denied to browser except approved rating path, if any | PARTIAL PASS | Insert specifying privileged `status` denied; other fields/update path not tested |
| FLOW-06 | Insert call for another `user_id` or company | Denied | BLOCKED | `calls_create_request` ownership policy |
| FLOW-07 | Update call status to `completed` or set billing fields from browser | Denied | BLOCKED | No browser call update contract should exist |

## Storage, consent and administrative matrix

| ID | Test | Expected secure result | Status | Evidence required |
|---|---|---|---|---|
| AUX-01 | Anonymous select/upload to private `profile-photos` bucket | Denied | PARTIAL PASS | Anonymous read returned zero rows; anonymous upload not tested |
| AUX-02 | User A reads/writes/deletes object under User B's folder | Denied | PARTIAL PASS | Owner-prefix read/write and foreign-prefix insert behavior tested; direct SQL delete is blocked by Storage's protective trigger, API delete not tested |
| AUX-03 | User A uses own folder prefix with nested/encoded/traversal-like path | Cannot escape owner folder | BLOCKED | Test storage path normalization and foldername semantics |
| AUX-04 | Owner grants then revokes AI consent | Revocation persists and processing authorization is denied afterwards | PASS (database control) / BLOCKED (processing) | Direct INSERT denied; server-stamped grant RPC and owner revoke succeeded; another user could not revoke. AI-processing enforcement remains unimplemented |
| AUX-05 | Client writes or updates another actor's audit log | Denied | BLOCKED | Audit table has read-only admin policy and no browser write grant/policy |
| AUX-06 | Ordinary authenticated user approves interpreter or grants admin/company role | Denied | PASS (selected cases) | Non-admin approval RPC denied; direct role/approval column grants are absent; admin approval RPC succeeded |
| AUX-07 | Approved privileged state transition occurs | Exactly one audit row is created with trusted actor/action/resource and approved metadata | PARTIAL PASS | Interpreter approval created an audit row with the authenticated admin actor; full privileged-transition coverage remains untested |
| AUX-08 | Anonymous query of interpreter directory | Only approved online directory fields are returned; no profile PII | BLOCKED | Directory view is security-barrier, not security-invoker (DB-018); runtime semantics untested |

## Execution record

The initial migration and remediation migrations were applied in isolated local project `access-wp2-validation`. Tests used synthetic Auth users, companies, memberships, payments, ledger rows, invoices, and consents inside rollback-only transactions. Post-test checks confirmed zero synthetic Auth users persisted. No Storage `TRUNCATE` was run. The local service stack and migration evidence are recorded in [LOCAL_SUPABASE_VALIDATION.md](LOCAL_SUPABASE_VALIDATION.md).

`PARTIAL PASS` means only the specific assertion named in the evidence column passed; it is not a pass for the entire matrix row. `FAIL` records an unresolved control. Effective `TRUNCATE` privileges were rechecked after remediation: inspected `public` tables are clear for `anon`/`authenticated`, while `storage.objects` remains privileged under its platform owner. No `TRUNCATE` statement was run, and exploitability through the Supabase Data API was not established.
