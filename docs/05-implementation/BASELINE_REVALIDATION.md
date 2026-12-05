# WP0 Baseline Revalidation

**Audit date:** 2026-12-05
**Revision:** `50f6a0f47dc732a402855d6f14adced2a6ded683`
**Branch:** `main`
**Scope:** Safe baseline and WP1 preparation only. No application source, SQL migration, hosted Supabase, provider, or Git history changes.

## Repository and package baseline

- Package: `access-lingua` `1.0.0`, ESM
- Runtime observed: Node `v24.15.0`; npm `11.12.1`
- Framework: React 19, Vite 6, Supabase JS 2.47
- Scripts:
  - `npm run build`
  - `npm run lint`
  - `npm test` (`node --test`)

## Baseline commands

| Check | Command | Status | Result |
|---|---|---:|---|
| Production build | `npm run build` | PASS | Vite 6.4.6 built 136 modules and PWA assets; one chunk-size warning reported for the main bundle |
| Lint | `npm run lint` | PASS | ESLint completed without reported errors or warnings |
| Tests | `npm test` | PASS | 2 Node tests passed; 0 failed |
| Local Supabase | `supabase start --debug` | BLOCKED | The clean retry previously passed image loading but timed out waiting for `127.0.0.1:54321/rest-admin/v1/ready`; no migration was applied |
| Hosted Supabase schema | Not run | NOT RUN | No hosted/project authorization or privileged credentials used; no database read/write was performed in WP0/WP1 |

Toolchain and platform failures are not represented as application-source failures. No source failure was identified by the passing build, lint, or test commands.

## Git and delivery artifacts

- Working tree is dirty.
- Pre-existing modified tracked files include `.env`, `.gitignore`, `README.md`, `dev-dist/sw.js`, `eslint.config.js`, package manifests, and multiple `src/` files.
- Pre-existing untracked areas include `.env.example`, `.gemini/`, `GEMINI.md`, `MASTER_PROMPT_v1.1_REMEDIATION.md`, `db.md`, `docs/`, `supabase/`, `tests/`, and other listed files.
- `.env` is tracked by Git in this snapshot and must not be committed or copied into documentation.
- `.gitignore` ignores `.env`, `.env.*`, `node_modules`, `dist`, and `dist-ssr`, while explicitly allowing `.env.example`.
- `dev-dist/` is tracked; `dist/` is ignored and generated build output is not tracked.
- `node_modules/` is ignored and not tracked.
- Public environment names are `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_PAYSTACK_PUBLIC_KEY`; no values are recorded here.
- `.env.example` contains only placeholder names/values.

## Inspected project evidence

Governance and canonical documents:
- `MASTER_PROMPT_v1.1_REMEDIATION.md`
- `docs/00-governance/archive/Master Prompt.md`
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
- `docs/05-implementation/IMPLEMENTATION_PLAN.md`
- `docs/05-implementation/INTERIM_BOOKING_FORM_SPEC.md`
- `docs/05-implementation/TECHNICAL_POC_PLAN.md`

Source and database areas:
- Complete `src/` tree
- `public/`
- `tests/`
- `supabase/migrations/20261203155900_initial_access_lingua_schema.sql`
- `supabase/` directory and environment configuration

## Safe baseline conclusions

- The repository build/lint/test baseline is reproducible.
- The migration is repository-defined and draft; it has not been shown to be applied locally or hosted.
- No live hosted Supabase schema, grants, RLS behavior, Storage policies, Realtime configuration, or Edge Function deployment was verified.
- Objects referenced by frontend code are classified as repository-compatible only when the migration explicitly defines matching objects; otherwise they are unresolved or incompatible.
- No application source or migration changes were made during WP0/WP1.
