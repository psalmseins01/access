# AI Context

## WP2.2-A reconciliation baseline

- Current reconciliation finding: actual HEAD is `acd5fa4b06084573c16f43f5d2d9e8216b903984` on `main`; older WP2.1 snapshots cite `d1ef053c0f396f9fa871e801b8330ad135719fed`.
- WP2.1 PASS results are `Previously executed and reported`, not independent verification.
- Local SQL/ROLLBACK tests are not hosted production evidence.
- DB-019 remains open on platform-owned `storage.objects`.
- Payment, booking, call, wallet funding/spend and AI processing workflows are not operational.
- Do not proceed to implementation or subsequent work packages after WP2.2-A.

## Project

ACCESS Lingua is a React/Vite interpretation platform. Supabase is the intended primary backend.

## Entry points

- [src/App.jsx](src/App.jsx) - route map and route guards
- [src/main.jsx](src/main.jsx) - application bootstrap
- [src/lib/supabaseClient.js](src/lib/supabaseClient.js) - Supabase client
- [vite.config.js](vite.config.js) - build/PWA configuration

## Governance

Canonical governance and discovery documents are under [docs/](docs/).

- [Project charter](docs/00-governance/PROJECT_CHARTER.md)
- [Current-state audit](docs/02-discovery/CURRENT_STATE_AUDIT.md)
- [Feature inventory](docs/02-discovery/FEATURE_INVENTORY.md)
- [Gap analysis](docs/02-discovery/GAP_ANALYSIS.md)
- [Risk register](docs/02-discovery/RISK_REGISTER.md)
- [Implementation state](docs/05-implementation/IMPLEMENTATION_STATE.md)
- [Handoff](docs/05-implementation/HANDOFF.md)

## Verified baseline

- `npm run build`: passes
- `npm run lint`: passes
- `npm test`: passes 2 environment guard tests
- A draft Supabase migration is applied and verified only in the isolated local `access-wp2-validation` project; no hosted project was contacted
- No Supabase functions discovered
- No authorised live project schema or RLS evidence available
- The main Vite bundle emits a size warning (approximately 1.11 MB)
- WP0/WP1 repository audit is complete at revision `50f6a0f`; see `docs/05-implementation/BASELINE_REVALIDATION.md` and `SCHEMA_FRONTEND_COMPATIBILITY.md`
- WP2 static database security review is complete at revision `33667402e26425fc2462debbcffac59452a33798`; see `docs/05-implementation/DATABASE_SECURITY_REVIEW.md`, `MIGRATION_FINDINGS_REGISTER.md`, `SECURITY_TEST_MATRIX.md`, and `LOCAL_SUPABASE_VALIDATION.md`
- The isolated local Supabase stack recovered and is healthy; selected rollback-only RLS tests ran, with remaining coverage documented
- Local testing found an effective `TRUNCATE` grant to `anon`/`authenticated` on sampled RLS-protected tables; Data API exploitability is untested (DB-019)
- Runtime tests confirmed AI consent revocation is denied and ordinary company members can read company-associated finance records; client policy decisions remain open
- `profiles.wallet_balance` is absent from the draft migration
- `public.transactions` is a view, not an insertable table
- The frontend has one Edge Function invoke (`generate-ai-summary`) but no repository implementation
- At the WP1 baseline, no `.rpc(...)` or browser `.storage` call was found; authorized remediation later added profile, approval, membership, and consent RPCs

## Authorized remediation follow-up

- The user authorized implementing the WP2 findings. Additive migrations `20261206120000_wp2_security_remediation.sql` and `20261206130000_authoritative_ai_consent.sql` are applied only in isolated local project `access-wp2-validation`.
- Profile field grants and guarded self/admin RPCs, consent grant/revoke, corporate-finance role checks, active-company checks, manager membership operations, ledger adjustment/refund projections, immutability, and audit triggers passed selected rollback-only local tests.
- Effective `TRUNCATE` is absent for `anon`/`authenticated` on inspected `public` tables, but remains granted on platform-owned `storage.objects`; no destructive operation or hosted database access occurred.
- Browser wallet writes and unverified payment callbacks were removed. Payment, wallet funding, browser booking settlement, and call initiation are disabled until trusted server-side verification/operations are implemented.
- `CorporateDashboard` still contains frontend/schema mismatches and is not complete. Remaining test coverage and limitations are in `docs/05-implementation/LOCAL_SUPABASE_VALIDATION.md`.
- The original initial migration and `Master Prompt.md` were not modified. The repository remains dirty and all pre-existing work was preserved.

## Current gate
Stop after the authorized remediation follow-up. Review the residual Storage privilege, provider/server workflow requirements, corporate frontend/schema mismatch, and remaining test matrix before authorizing any further work. No hosted deployment or WP3 work is authorized.
