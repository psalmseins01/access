# ACCESS Lingua — AI Context

## WP2.2-A reconciliation baseline

- Current HEAD at reconciliation: `acd5fa4b06084573c16f43f5d2d9e8216b903984` on `main`.
- WP2.1 reports contain previously executed local evidence, not independent WP2.2-A verification or hosted readiness.
- Wallet, corporate, consent and Storage findings remain classified by the reconciliation report and open-issues document.
- No source, migration, environment or deployment work belongs to WP2.2-A.

> Read this file first when entering the repository. Then read only the relevant project documents and source files for the assigned task.

## Project identity

- Product: ACCESS Lingua Multilingual Interpretation & Translation Platform
- Client: ACCESS Lingua Ltd
- Developer: SoniBaze Digital Agency Ltd
- Official domain specified by the MOU: `www.accesslingua.com`
- Backend: Supabase
- Existing frontend: React 19, Vite 6, JavaScript/JSX, React Router 7 and Tailwind CSS 4.

## Governing source

The signed MOU is the contractual baseline. The existing application is not the source of product requirements. Client clarifications and approvals must be recorded and linked to affected requirements.

## Current execution mode

Specification-led realignment with selective reuse of the existing implementation.

Do not rewrite the application blindly. Audit, classify, and justify each retain/refactor/redesign/replace/remove decision.

## Verified repository observations

- Package name: `access-lingua`, version `1.0.0`.
- Supabase JS dependency: `@supabase/supabase-js` `^2.47.10`.
- Payment packages currently declared: `flutterwave-react-v3` and `react-paystack`.
- PWA package currently declared: `vite-plugin-pwa`.
- Existing npm scripts: `dev`, `build`, `lint`, `preview`.
- The supplied package manifest does not declare Vitest, Jest, Playwright, or React Testing Library.
- README is the default React/Vite template and needs project-specific documentation.
- `src/lib/supabaseClient.js` contains a temporary connection log that prints the Supabase URL. Remove it during a reviewed configuration/security cleanup.
- Frontend code references tables including `profiles`, `bookings`, `calls`, `transactions`, `companies`, `reviews`, `posts`, `newsletter_subscribers`, `jobs`, `invoices`, `audit_logs` and `terms_acceptance`. These references do not verify the live database schema.

## Security baseline

- Frontend route guards are not security boundaries.
- Supabase RLS and trusted server-side operations must enforce access.
- Never expose Supabase service-role credentials or payment-provider secret keys in browser code or `VITE_` variables.
- Never trust browser payment callbacks as authoritative proof of payment.
- Verify actual schema, policies, triggers, functions and storage policies before proposing database changes.
- Do not reveal secret values while inspecting environment configuration.

## Execution constraints

1. Start with repository and Git status inspection.
2. Do not overwrite uncommitted user work.
3. Do not make destructive database or production changes without explicit approval.
4. Do not invent business rules, pricing, schema, provider capabilities or legal requirements.
5. Consult current official documentation for version-sensitive implementation.
6. Run relevant tests and checks; report only results actually observed.
7. Update `IMPLEMENTATION_STATE.md` and `HANDOFF.md` after meaningful work.

## Next authoritative documents

- `PROJECT_CHARTER.md`
- `MOU_REQUIREMENTS.md`
- `CURRENT_STATE_AUDIT.md`
- `IMPLEMENTATION_STATE.md`

## Status

WP0/WP1 repository revalidation is complete at revision `50f6a0f`. The baseline and compatibility evidence are in [BASELINE_REVALIDATION.md](05-implementation/BASELINE_REVALIDATION.md) and [SCHEMA_FRONTEND_COMPATIBILITY.md](05-implementation/SCHEMA_FRONTEND_COMPATIBILITY.md).

This is not a hosted/live database verification, requirements approval, architecture approval or production-readiness certification. Do not proceed to WP2 or feature implementation until the report is reviewed and authorised.
