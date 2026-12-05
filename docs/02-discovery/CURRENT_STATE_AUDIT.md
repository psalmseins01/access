# Current-State Audit

## Audit basis

Repository snapshot, Git state, package manifest, application source, routing, environment variable names, build/lint checks, and available `supabase/` directory evidence. No authorised Supabase project credentials or CLI project metadata were available to this phase.

The signed MOU source file is present as [Signed ACCESS_Lingua_Software_Development_MOU.pdf](../../Signed%20ACCESS_Lingua_Software_Development_MOU.pdf). The extracted signature section contains blank fields, so execution status should be confirmed separately by the project owner.

## Verified architecture

- React 19 single-page application
- Vite 6 build and development tooling
- React Router 7 route configuration
- Tailwind CSS 4
- Supabase JavaScript client
- Paystack browser SDK
- PWA generation through `vite-plugin-pwa` / Workbox
- React Helmet for document metadata

## Application entry points

- [src/main.jsx](../../src/main.jsx) bootstraps React, Helmet, and theme state.
- [src/App.jsx](../../src/App.jsx) owns the route map and admin/interpreter route guards.
- [src/lib/supabaseClient.js](../../src/lib/supabaseClient.js) creates the Supabase browser client.
- [vite.config.js](../../vite.config.js) configures Vite, proxy placeholders, build, and PWA assets.

## Routing

The application exposes public corporate pages, booking and wallet pages, role portals and dashboards, authentication pages, policy pages, content pages, and protected admin/interpreter routes.

## Existing build baseline

- `npm run build`: PASS.
- Output: Vite production build succeeded.
- Warning: the main JavaScript bundle is approximately 1.11 MB minified.
- PWA output was generated successfully.

## Existing lint baseline

- `npm run lint`: PASS after the flat ESLint configuration was repaired.
- The lint command completes without reported errors or warnings.

## Test baseline

- `npm test`: PASS.
- Two Node tests verify public environment-variable guard behavior.
- Unit, component, integration, end-to-end, and security test coverage remains limited and is not established as a complete release suite.

## Supabase evidence

A draft migration is present at `supabase/migrations/20261203155900_initial_access_lingua_schema.sql`; no Edge Function files are present. The migration has not been applied locally or hosted.

Read-only live connectivity was verified on 2026-12-03 using the configured public anon key:

- Supabase Auth health endpoint: HTTP 200.
- A zero-row request for `public.profiles`: HTTP 404, PostgREST error `PGRST205` (table absent from schema cache).
- The REST OpenAPI root rejects anon access because it requires a service-role key; this is expected for that endpoint and was not treated as an API-key validation failure.

This confirms the configured endpoint and anon key can reach the project, but does not verify its schema, RLS policies, functions, storage, or Realtime configuration. No privileged credentials or schema-changing operations were used.

On 2026-12-05, a clean local Supabase CLI retry passed local image loading but timed out waiting for the Rest Admin readiness endpoint at `127.0.0.1:54321/rest-admin/v1/ready`. The earlier Studio image digest mismatch was not reproduced in this retry. The local stack remained unavailable for migration POC execution.

Frontend code references tables including `profiles`, `bookings`, `calls`, `transactions`, `companies`, `invoices`, `audit_logs`, `reviews`, `terms_acceptance`, and possibly other objects. These references establish intent only; they do not prove schema or policy existence.

## Environment configuration

Environment variable names present:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_PAYSTACK_PUBLIC_KEY`

Secret values were not inspected or reported. The Supabase anon key is browser-safe only when RLS and API permissions are correctly configured.

## Git baseline

- Branch: `main`
- Recent verified revision: `50f6a0f`
- The worktree has pre-existing modifications in `.env`, `dev-dist/sw.js`, and `package-lock.json`.
- `.gemini/`, `GEMINI.md`, and `Master Prompt.md` are untracked in the worktree snapshot.

These unrelated changes were not modified or reset.
