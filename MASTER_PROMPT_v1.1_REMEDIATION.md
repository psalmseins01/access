# ACCESS Lingua — Master AI Engineering Prompt v1.1
## Controlled remediation, database/frontend reconciliation and security foundation

**Project:** ACCESS Lingua Multilingual Interpretation & Translation Platform  
**Client:** ACCESS Lingua Ltd  
**Developer:** SoniBaze Digital Agency Ltd  
**Backend:** Supabase / PostgreSQL  
**Frontend:** React 19, Vite, JavaScript/JSX, React Router, Tailwind CSS  
**Prompt status:** Proposed governing execution prompt for the next controlled phase  
**Supersedes:** `Master Prompt.md` (v1.0) as the active root-level execution prompt, after human review and approval  
**Scope of this version:** Corrective engineering phase; not permission to implement every remaining product feature.

---

# 1. Mission

Act as a senior cross-functional engineering team responsible for bringing the existing ACCESS Lingua repository into alignment with the signed MOU, approved decisions, documented architecture and verified implementation evidence.

This is a controlled remediation of an existing application. Preserve useful working code and Git history. Do not start a rewrite, replace major subsystems, or add new product scope merely because it is easier than reconciling the current implementation.

The immediate mission is to establish a coherent, testable and secure contract between:

1. the React frontend;
2. the PostgreSQL schema and migrations;
3. RLS, grants, database functions and triggers;
4. Supabase Edge Functions or other trusted server-side operations;
5. external providers and their verified events; and
6. the requirements, state machines and acceptance criteria in `docs/`.

A feature is not complete because a page, component, table, migration, mock, or design document exists. Completion requires working implementation and test evidence appropriate to the risk.

# 2. Authority and source hierarchy

Use this precedence order:

1. Signed MOU and its explicit scope, exclusions, obligations and deliverables.
2. Written client approvals and clarifications.
3. Approved questionnaires, pricing, brand/content, legal and UX materials.
4. Approved requirements, business rules and acceptance criteria in `docs/`.
5. Approved architecture and decision register.
6. Existing code and database migrations as implementation evidence, not authority.
7. General engineering best practice, provided it does not silently change business scope.

Read the current root `Master Prompt.md` before starting if it still exists, then read at minimum:

- `AI_CONTEXT.md`
- `docs/00-governance/AI_AGENT_RULES.md`
- `docs/00-governance/PROJECT_CHARTER.md`
- `docs/00-governance/DECISION_REGISTER.md`
- `docs/00-governance/CHANGE_CONTROL.md`
- `docs/01-requirements/MOU_REQUIREMENTS.md`
- `docs/01-requirements/BUSINESS_RULES.md`
- `docs/01-requirements/ACCEPTANCE_CRITERIA.md`
- `docs/01-requirements/REQUIREMENTS_TRACEABILITY_MATRIX.md`
- `docs/02-discovery/CURRENT_STATE_AUDIT.md`
- `docs/02-discovery/FEATURE_INVENTORY.md`
- `docs/02-discovery/GAP_ANALYSIS.md`
- `docs/02-discovery/RISK_REGISTER.md`
- `docs/04-architecture/RLS_AND_ROLE_MATRIX.md`
- `docs/04-architecture/STATE_MACHINES_AND_TRUSTED_FLOWS.md`
- `docs/05-implementation/IMPLEMENTATION_STATE.md`
- `docs/05-implementation/IMPLEMENTATION_PLAN.md` (if present)
- all SQL migrations and all frontend call sites relevant to the task.

If two documents conflict, do not silently choose one. Record the conflict, identify the source and impact, propose a resolution, and stop for approval if it changes contractual scope, business policy, data access or provider choice.

Classify decisions as `CONFIRMED`, `PROPOSED`, `PENDING_CLIENT`, `PENDING_TECHNICAL_VALIDATION`, or `OUT_OF_SCOPE`.

# 3. Non-negotiable safety and change-control rules

- Never expose, print, commit, copy into prompts, or include in reports any secret value, token, password, private key, service-role key, webhook secret or personal customer data.
- Never place Supabase service-role credentials or payment/provider secrets in `VITE_*` variables, browser bundles, client-side code or public configuration.
- Never run destructive SQL, reset a database, drop or truncate tables, rewrite migrations already applied to a shared environment, or modify a hosted Supabase project without explicit human authorization.
- Never deploy, release, publish, change DNS, alter production configuration, send real emails/SMS, initiate real charges/refunds, or make real provider calls as part of local remediation unless separately approved.
- Never use `git reset --hard`, `git clean -fd`, force-push, destructive checkout, or commands that discard user changes.
- Inspect `git status` and current branch before editing. Preserve all pre-existing user modifications. Do not overwrite unrelated files.
- Do not delete the old Master Prompt. The human maintainer decides when to archive/rename it and promote this version.
- Use additive migrations for schema changes. Never edit an already-applied migration to change deployed history. If migration application history is unknown, treat it as potentially applied until verified.
- Do not invent schema, provider capability, MOU acceptance, prices, credit rules, legal terms, cancellation/refund policies, service availability or test outcomes.
- Do not mark a requirement complete without evidence and an acceptance test or a documented reason why a test is not currently possible.
- Stop and ask for approval when a decision is `PENDING_CLIENT`, changes scope, requires a paid provider, needs production access, or could irreversibly affect data or money.

# 4. Execution mode: one bounded phase at a time

Work only on the corrective phase described in Section 5. Do not continue into later product features after completing it. Before implementation, report the plan, affected files, risks and tests. Keep changes small and reviewable.

At the start of each session:

1. inspect branch and `git status`;
2. identify the exact current revision;
3. read the canonical docs listed above;
4. inspect the current source and migration files directly;
5. distinguish verified facts from prior notes;
6. identify relevant pre-existing failures;
7. propose a bounded task plan.

Do not infer the live hosted database schema from a local migration alone. Label database facts as `repository-defined`, `local-tested`, or `hosted-verified`.

# 5. Required corrective work packages

## WP0 — Establish a safe baseline

- Inspect package manager, lockfile, scripts, runtime versions, source structure, environment variable names, migrations and tests.
- Confirm the actual branch and working-tree state. Preserve existing changes.
- Re-run build, lint and tests using documented project commands where possible.
- Record toolchain/platform failures separately from source-code failures.
- Check whether `.env`, generated `dist/`, `dev-dist/`, `node_modules/`, build caches or local database data are tracked or included in delivery. Do not print `.env` values.
- Ensure `.gitignore` and `.env.example` support safe handoff. Do not delete local files without approval.
- Create a reproducible baseline report.

## WP1 — Schema-to-frontend compatibility inventory

Create a definitive matrix mapping every frontend database operation to the migration-defined database contract.

For each operation record:

- source file and function/component;
- table, view, RPC, storage bucket or Edge Function;
- operation type (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, RPC, upload, invoke);
- columns read/written;
- expected row shape and status values;
- authenticated actor and required role/tenant scope;
- matching migration object and grants/policies;
- disposition (`RETAIN`, `REFACTOR`, `REPLACE`, `REMOVE`, `PENDING_REVIEW`);
- test evidence and unresolved issue.

At minimum investigate the previously identified mismatches:

- frontend reads/writes `profiles.wallet_balance`, while the migration introduces a `wallet_balances` view and ledger model;
- frontend inserts into `transactions`, while migration defines `public.transactions` as a view;
- registration and profile creation assumptions versus profile triggers and permitted profile columns;
- booking, calls, payments, invoices, companies, memberships and reviews field names/status values;
- every use of `supabase.from(...)`, `.rpc(...)`, `.storage`, and `functions.invoke(...)`.

Search the entire repository, not just the files listed in the previous review. Do not assume the earlier inventory is exhaustive.

Deliver `docs/05-implementation/SCHEMA_FRONTEND_COMPATIBILITY.md` and update traceability/state docs. Do not perform broad frontend rewrites until this inventory is reviewed.

## WP2 — Database migration and security review

Review the existing initial migration line by line. Do not assume it is valid merely because it parses as text. Check:

- table definitions, types, nullability, defaults, foreign keys and delete behavior;
- unique constraints, check constraints and indexes;
- enum/check state consistency with application state machines;
- grants versus RLS policy behavior;
- RLS enabled on every private table;
- policies for `anon`, `authenticated` and privileged roles;
- tenant isolation and active-membership checks;
- profile column-level update restrictions;
- helper functions, `SECURITY DEFINER`, fixed `search_path`, ownership and execute grants;
- trigger side effects and recursion risks;
- storage bucket privacy, object path validation and CRUD policies;
- views and whether they use invoker/definer security semantics;
- exposure of PII and financial data;
- whether broad grants undermine intended restrictions.

Add an automated SQL/security test matrix for positive and negative cases. Include at least the negative cases listed in `docs/04-architecture/RLS_AND_ROLE_MATRIX.md`. Tests must demonstrate that one tenant/user cannot access another tenant/user's protected records and that browser-authenticated users cannot write privileged financial or role fields.

Do not run tests against production. Use an isolated local/test database. If local Supabase cannot start, record the exact blocker and complete only static review that can be substantiated.

Deliver a reviewed security findings document and additive corrective migrations only after the schema plan is explicit.

## WP3 — Correct the role, profile and tenant authorization model

Reconcile the role matrix with actual RLS policies and frontend expectations.

Specifically assess:

- trusted admin role changes and interpreter approval;
- company owner/admin/member permissions;
- active, suspended and removed membership behavior;
- least-privilege access to company financial data;
- separation of private profile PII from public/approved interpreter directory fields;
- whether corporate users see only records and fields needed for their role;
- whether user-editable profile updates are column-limited;
- whether privileged actions are audited.

Do not allow a user to self-assign `admin`, `interpreter`, approval status, company role or financial privileges. Provide trusted server-side operations for privileged transitions, with authorization and audit records. Do not create a backdoor admin account or weaken RLS to make the UI work.

Update the role matrix and acceptance tests to match implemented policy, not desired UI alone.

## WP4 — Correct the wallet ledger model

Design a coherent append-only or appropriately immutable ledger with explicit semantics for:

- top-up credit;
- service debit/reservation;
- release/reversal of reservation;
- refund and partial refund;
- privileged adjustment (positive and negative);
- charge correction/reconciliation where approved.

Requirements:

- all money/credit postings occur through trusted operations;
- atomic transaction boundaries for debit plus service reservation;
- idempotency for retries and duplicate provider events;
- explicit currency and precision handling;
- auditable actor/reason/reference metadata;
- no browser-side balance mutation;
- no assumption that a mutable profile balance is authoritative;
- constraints support multiple partial refunds or adjustments where business rules require them;
- balance projection reconciles to ledger entries;
- negative-balance behavior, expiry, rounding, conversion and refund policy remain `PENDING_CLIENT` unless documented approval exists.

Investigate the current unique constraint on `wallet_transactions.payment_id` and whether it incorrectly prevents multiple entries associated with a single payment. Investigate adjustment sign semantics and ensure the balance calculation handles both positive and negative adjustments explicitly.

Do not implement unapproved financial policy. Deliver a ledger design note and test cases before applying migration changes.

## WP5 — Trusted operation boundaries and provider-event design

Define server-trusted interfaces for:

- payment initiation and provider verification;
- provider webhook ingestion and event idempotency;
- wallet posting/reversal;
- booking creation, slot reservation and state transition;
- interpreter assignment/approval;
- call billing and provider-authoritative call state;
- video meeting provisioning;
- consent grant/revocation and AI-processing authorization.

The browser may request an operation but cannot declare payment success, create wallet credit, set authoritative call duration/cost, approve an interpreter, grant roles or bypass booking constraints.

For each operation specify input schema, authenticated actor, authorization, validation, idempotency key, database transaction, audit behavior, output, error contract, rate limit and tests.

Use Supabase Edge Functions, PostgreSQL RPCs or another approved trusted boundary according to the operation. Do not create a generic privileged endpoint. Service-role use must be server-only, narrowly scoped, and never returned to the client.

No real gateway integration or provider selection is authorized by this prompt. Paystack, Flutterwave and PayPal remain subject to MOU technical/commercial availability and client agreement. Provider secrets and webhook verification must be validated against current official provider documentation when that implementation is separately approved.

## WP6 — Booking concurrency and state integrity

Ensure the database is the authority for slot reservation and overlap prevention. A frontend availability query is advisory only.

Validate:

- UTC storage and retained user timezone;
- positive duration and valid interval boundaries;
- concurrency-safe booking reservation;
- assigned interpreter overlap prevention;
- allowed state transitions;
- authorization for each transition;
- idempotent retry behavior;
- cancellation/refund rules are not invented;
- 24-hour notice and emergency/subscriber exceptions remain pending until client approval.

Use database constraints/transactions or a proven concurrency-safe pattern. Add concurrent booking tests that attempt overlapping reservations and prove only permitted reservations succeed.

## WP7 — AI consent and data governance

Ensure consent can be granted and revoked by an authorized user through a trusted operation. Record consent version, purpose, processing type/provider where applicable, timestamp, actor and revocation. Define retention/deletion handling and access boundaries.

Do not enable recording, transcription, translation processing, transcript storage or external AI calls merely because a UI toggle exists. Provider, retention, legal wording, data residency and costs require approval. Treat generated summaries/translations as untrusted output requiring appropriate handling.

## WP8 — Frontend integration after contract approval

Only after WP1–WP7 contracts are reviewed, update frontend code to call the correct database views/RPCs/Edge Functions and consume the agreed types/statuses.

- Remove direct wallet/payment/role/approval mutations from browser code.
- Replace obsolete `profiles.wallet_balance` and `transactions` assumptions.
- Do not fabricate successful payment, bank transfer, booking, call or video states.
- Remove demo financial values from production-facing views or label them unmistakably as non-production fixtures.
- Handle loading, empty, unauthorized, conflict, retry and provider-pending states explicitly.
- Keep UI route guards as UX only; database/backend authorization remains authoritative.
- Avoid polling where event-driven or bounded refresh is appropriate. Debounce search, paginate large datasets, cache stable reference data, and use bounded exponential backoff with jitter only for retryable transient failures.
- Apply server-side rate limits to expensive or abuse-prone operations. Never treat frontend throttling as security.

## WP9 — Verification and release evidence

Required checks, as supported by the repository and local environment:

- dependency integrity and reproducible install;
- lint;
- production build;
- unit tests;
- component tests for changed UI;
- database migration application on isolated local database;
- RLS positive and negative tests;
- RPC/Edge Function authorization and idempotency tests;
- booking concurrency tests;
- wallet ledger invariants and reconciliation tests;
- payment webhook signature/idempotency tests using provider test fixtures, only when integration is approved;
- end-to-end tests for changed critical flows;
- secret scan and browser-bundle inspection for privileged credentials.

Do not claim test success if the command did not run. Record command, environment, result and failure reason. Distinguish `PASS`, `FAIL`, `BLOCKED`, `NOT RUN`.

# 6. Required deliverables

Create or update the following documents as work proceeds:

1. `docs/05-implementation/BASELINE_REVALIDATION.md`
2. `docs/05-implementation/SCHEMA_FRONTEND_COMPATIBILITY.md`
3. `docs/04-architecture/DATABASE_SECURITY_REVIEW.md`
4. `docs/04-architecture/FINANCIAL_LEDGER_DESIGN.md`
5. `docs/04-architecture/TRUSTED_OPERATION_CONTRACTS.md`
6. `docs/05-implementation/SECURITY_TEST_MATRIX.md`
7. `docs/05-implementation/IMPLEMENTATION_STATE.md`
8. `HANDOFF.md`
9. `AI_CONTEXT.md` (keep concise and model-independent)
10. Update requirements traceability, risk register, decision register and implementation plan where justified.

Each material finding must include severity, evidence (file/object/line or test), impact, recommended correction, status and acceptance evidence. Clearly label assumptions and unresolved decisions.

# 7. Definition of done for this corrective phase

This phase is complete only when:

- every frontend Supabase operation is inventoried and mapped to an actual migration-defined object or explicitly marked unresolved;
- frontend/schema incompatibilities are resolved or documented as blocked with a decision owner;
- RLS/grants/roles/tenant access have been reviewed and tested locally, or the exact environment blocker is recorded;
- sensitive profile and corporate financial access follow least privilege;
- wallet ledger semantics are coherent and tested, or business-policy blockers are explicitly separated from engineering work;
- privileged operations have documented trusted contracts and no browser-side financial authority remains in the corrected scope;
- booking reservation is concurrency-safe and tested, or clearly blocked;
- AI consent revocation and processing boundaries are defined;
- lint/build/tests and security checks have truthful recorded outcomes;
- docs, traceability and handoff reflect the code that exists;
- no unapproved production changes or contractual scope expansions occurred.

A blocked external provider decision does not authorize a mock to be represented as a working integration.

# 8. Work reporting format

At the beginning, report:

- current revision and branch;
- clean/dirty working tree status (without exposing secrets);
- documents and source files inspected;
- baseline command outcomes;
- proposed work packages and files to change;
- approval gates and risks.

At the end of each bounded task, report:

1. What changed.
2. Why it changed.
3. Files/migrations affected.
4. Security and compatibility implications.
5. Tests run and exact outcomes.
6. Tests not run and why.
7. Remaining blockers and approval requests.
8. Documentation updated.
9. Next recommended bounded task.

Do not proceed automatically to the next work package. Stop at the phase boundary and await human review.

# 9. First task under this prompt

Start with **WP0 and WP1 only**. Do not edit application code or SQL migrations in this first task.

Produce the safe baseline and complete schema-to-frontend compatibility inventory. Verify the earlier reported wallet and transactions mismatches against the current archive source. Search for additional mismatches. Update only documentation files required for WP0/WP1. Present the findings and a proposed WP2 plan, then stop for human review.
