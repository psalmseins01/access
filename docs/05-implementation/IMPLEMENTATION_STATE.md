# Implementation State

## Current phase
WP0/WP1 completed audit; stop at Phase 1 review gate pending human authorization

## Baseline

- Repository branch: `main`
- Verified revision: `50f6a0f`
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
- No `.rpc(...)` or browser `.storage` call was found.
- A private `profile-photos` bucket and owner-folder policies are repository-defined; no frontend Storage call was found.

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
- Local Supabase migration and negative RLS verification
- Recover local Supabase Rest Admin readiness failure before migration POC execution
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

Discovery documentation and canonical context files were created. Existing source and database files were not changed.

## Database changes

- None created
- None applied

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

## Known defects

- The repository has a 1.11 MB main bundle size warning.
- Payment callbacks and wallet mutations are not authoritative.
- Call UI is not connected to a verified voice provider.
- A draft migration exists, but no applied-migration or RLS test evidence exists yet.
- Existing production build reports a 1.11 MB main bundle size warning.
- Dependency audit reports npm advisories; no dependency upgrade was performed in this slice.
- `profiles.wallet_balance` is referenced by frontend but is absent from the migration.
- `transactions` is inserted and selected as a table by frontend but is migration-defined as a read-only view.
- Registration upserts role/approval/balance assumptions that do not match profile trigger and column grants.
- Booking frontend fields use `scheduled_time`, `language`, `duration`, `user_id`, and UI statuses that differ from migration fields/states.
- Call frontend fields/statuses differ from migration calls contract.
- Corporate frontend assumes `profiles.company_id`, `department`, `status`, and audit fields absent or mismatched by migration.
- Interpreter assignment/status updates lack migration-defined trusted operations.

## Open risks

See [Risk Register](../../02-discovery/RISK_REGISTER.md).

## Pending decisions

- Approved product scope and role model
- Approved payment gateway(s)
- Approved OPI voice provider
- Approved wallet rules and pricing
- Approved video meeting provider
- AI transcription approval
- Environment and production hosting

## External dependencies

- Supabase project access
- Paystack credentials/approval
- Optional Flutterwave and PayPal commercial approval
- Voice and video provider selection
- Signed MOU and approved business documents

## Last verified commit

`50f6a0f`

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

Proceed to the next MOU-approved vertical slice. Recommended order:

1. Supabase project and live schema/RLS verification
2. Live Google Form creation and approved operations destination
3. Booking availability and concurrency
4. Trusted payment and wallet ledger
5. OPI and video integrations
