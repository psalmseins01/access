# Handoff

## Purpose
Resume only after the WP0/WP1 report is reviewed and authorised. Do not implement WP2 or any feature without explicit approval.

## Completed

- Repository and Git baseline established
- Frontend routes and modules inventoried
- Supabase client and frontend usage identified
- Environment variable names recorded without secret values
- Build and lint baselines recorded
- Initial governance, audit, inventory, gap, risk, and technical-debt documents created
- Foundation tooling slice completed
- ESLint configuration repaired
- Node test command and environment guard tests added
- Conditional Paystack hook and baseline lint issues corrected
- Theme context separated for Fast Refresh
- Interim booking form HTML draft and Google-form specification added
- WP0 baseline revalidation recorded
- Complete frontend-to-Supabase operation inventory recorded
- Migration contracts mapped for profiles, wallet, transactions, bookings, calls, companies, memberships, reviews, invoices, Storage, RPC, and Edge Function use

## Not completed

- Requirements engineering
- Supabase schema/RLS verification
- Architecture redesign
- Feature implementation
- Local/hosted Supabase migration and RLS execution evidence
- Implementation of WP2 database/security corrections

## Blockers

- Supabase endpoint/key connectivity is verified; the `public.profiles` table is absent, and no schema/RLS/function/storage evidence is available
- No signed MOU or approved pricing artifact in repository
- No OPI voice provider decision
- No test infrastructure
- No approved pricing/business questionnaire found beyond the MOU
- `profiles.wallet_balance` and view-based `transactions` are incompatible with frontend writes
- Registration, booking, call, corporate, review, invoice, and Edge Function contracts contain unresolved mismatches

## Highest-priority next task
After report review, begin WP2 only if authorized. WP2 is static migration and security review followed by isolated local tests; it must not modify hosted Supabase or application source as part of this gate.

## Resume evidence
- Baseline tests: `npm test`, `npm run lint`, and `npm run build` pass.
- Docker Desktop 29.10.1 and Supabase CLI 2.109.0 are installed.
- A draft local migration exists at `supabase/migrations/20261203155900_initial_access_lingua_schema.sql`.
- `supabase start` was attempted on 2026-12-04 and initially failed while Docker pulled the Studio image: the committed layer digest did not match the expected digest.
- A clean `supabase stop` and `supabase start --debug` retry on 2026-12-05 passed local image loading but timed out waiting for `127.0.0.1:54321/rest-admin/v1/ready`.
- The baseline `npm test`, `npm run lint`, and `npm run build` checks pass after the retry.
- No hosted project was changed and no local migration POC was executed.
- Exact next step: recover the local Rest Admin readiness failure, start the isolated Supabase stack, apply the draft migration locally, then run POC 1 overlap and POC 6 RLS evidence.

## Working rules
Read [AI_CONTEXT.md](../../AI_CONTEXT.md), [implementation state](IMPLEMENTATION_STATE.md), and [v1.1 remediation prompt](../../MASTER_PROMPT_v1.1_REMEDIATION.md) before work. Preserve the current Git state and do not perform production database changes.
