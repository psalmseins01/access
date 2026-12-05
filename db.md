# Supabase Database and Local App Setup

This guide covers connecting the Vite app to the Supabase project, creating the database locally, validating it, and then applying migrations to the hosted project.

## Current project facts

- The configured Supabase project responds to the Auth health endpoint.
- A read-only REST probe confirmed `public.profiles` does not yet exist.
- The repo now has a Supabase CLI configuration and an initial migration at `supabase/migrations/20261203155900_initial_access_lingua_schema.sql`.
- No migration has been applied to the hosted Supabase project.
- Supabase CLI is available. Docker Desktop and `psql` were not available during this setup, so local PostgreSQL validation could not yet run.
- `.env` is currently tracked by Git. `.gitignore` now excludes future `.env` files, but Git continues tracking a file that is already tracked.

## 1. Configure the local frontend safely

1. In Supabase Dashboard, open **Project Settings → API** (or **API Keys** in the current dashboard).
2. Copy the Project URL and the public `anon`/publishable key.
3. Put them into an ignored local `.env.local` file at the repository root:

   ```dotenv
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<public-anon-or-publishable-key>
   ```

4. Do not put a `service_role` key, database password, personal access token, or provider secret in a `VITE_*` variable. Vite embeds `VITE_*` values into browser assets.
5. Restart `npm run dev` after changing local environment variables.
6. Never overwrite `.env` blindly; it may contain local changes. `.env.example` contains placeholders only.

The Supabase anon/publishable key is intended for browser use only when every exposed table has correct RLS. It is not a substitute for RLS.

### Existing tracked `.env` warning

`.env` is already tracked in this repository. Ignore rules do not untrack it. Before committing this work, inspect the names of variables in the tracked file without printing values. If it contains credentials that should not be in Git, remove the file from Git tracking while retaining the local copy, then rotate any exposed privileged credentials:

```powershell
git rm --cached .env
```

Do not run that command if the file is intentionally tracked or if preserving the current index state is important; coordinate first. If only a public anon key and project URL were exposed, still review the project audit logs and ensure RLS is enabled.

## 2. Schema included in the initial migration

The migration creates the following objects:

| Area | Tables/views |
|---|---|
| Identity and roles | `profiles`, `interpreter_directory` |
| Corporate tenants | `companies`, `company_memberships` |
| Booking and availability | `bookings`, `interpreter_availability` |
| Payments and credits | `payments`, `payment_events`, `wallet_transactions`, `wallet_balances`, read-only compatibility view `transactions` |
| Calling/subscriptions | `calls`, `subscription_plans`, `subscriptions` |
| Website/admin | `reviews`, `languages`, `posts`, `jobs`, `newsletter_subscribers`, `invoices`, `audit_logs`, `terms_acceptance`, `notifications` |
| Optional AI | `ai_processing_consents` |
| Storage | private `profile-photos` bucket with owner-folder policies |

RLS is enabled on all application tables. `profiles` are created by an `auth.users` trigger. User-supplied role metadata can request only an interpreter application (which is pending); it cannot grant corporate or admin roles. Admin role assignment and interpreter approval must occur through an authorised trusted process.

The migration does not add prices, credit conversions, subscription entitlements, or emergency fees. Those require client-approved values. It also intentionally denies browser-side writes to payments and wallet ledger entries. A trusted payment-verification/webhook function and atomic wallet operation are required before charging or crediting real accounts.

The exclusion constraint prevents overlapping active bookings for a single assigned interpreter. Status transitions, booking approvals, call-provider state, payments, and wallet credit/debit operations still need tested Edge Functions or other trusted server-side code.

## 3. Run and validate Supabase locally

1. Install and start Docker Desktop for Windows.
2. From the repository root:

   ```powershell
   supabase start
   supabase db reset
   supabase db lint --local
   ```

3. Confirm that all migrations apply without errors. `db reset` is destructive to the **local** Supabase database only; do not point it at production.
4. Run RLS checks for:
   - anonymous access to private profile, booking, payment, company, call, and wallet data is denied;
   - a client can see only their own profile and bookings;
   - interpreters see only their approved directory fields and assigned work;
   - corporate users see only their own company and authorized company records;
   - payment and wallet ledger writes cannot be performed by browser roles;
   - only administrators can moderate reviews and manage languages/content.
5. Do not proceed to hosted deployment until the migration and these tests pass locally and the schema/security design is reviewed.

## 4. Link and deploy to the hosted Supabase project

Applying migrations changes the hosted database. Review the SQL and back up any existing project data first.

1. Sign in to the CLI using your own Supabase account:

   ```powershell
   supabase login
   ```

   Do not send a personal access token through chat or commit it to the repository.

2. Find the project reference in **Project Settings → General** and link it:

   ```powershell
   supabase link --project-ref <project-ref>
   ```

3. Obtain the database password from the authorized project owner. Do not put it in `.env`, source code, or a `VITE_*` variable.
4. Preview what would be applied:

   ```powershell
   supabase db push --dry-run
   ```

5. After reviewing the exact migration list and confirming the correct linked project, apply it:

   ```powershell
   supabase db push
   ```

   The CLI may prompt for the database password. Do not use `--include-all` unless you have checked migration history and intentionally need it.

6. Verify in Supabase Dashboard → **Database → Tables** and **Authentication → Policies**. Confirm that the migration is recorded in `supabase_migrations.schema_migrations`.
7. Re-run the app's read-only connectivity check and a permitted/denied access test. Do not use the service-role key from the browser.

I have not performed these hosted steps because no CLI login/session or database password is configured in this workspace.

## 5. Supabase dashboard settings

### API

- Ensure `public` is an exposed API schema.
- Do not expose the `private` schema.
- Keep the Data API enabled for the browser client.
- Never enable broad grants to make a failing frontend query work; use explicit grants and RLS.

### Authentication

- Set the local site URL to `http://localhost:5173` for local work.
- Add `http://localhost:5173` and `http://127.0.0.1:5173` to allowed redirect URLs for local authentication.
- Before launch, configure the approved production site URL and exact callback/redirect URLs.
- Choose email confirmation, password policy, session lifetime, and SMTP settings according to the approved operating policy.

The checked-in `supabase/config.toml` sets local Auth URLs to Vite's default development port. Change these if the local dev server uses a different port.

### Database and storage

- Use the migration as the source of truth; do not manually create a competing schema in the Dashboard.
- Keep database network restrictions, backup retention, and PITR appropriate to the selected Supabase plan and data sensitivity.
- The profile-photo bucket is private. Do not make it public unless approved and the data exposure is reviewed.
- Test storage policies using different users, not only the project owner.

## 6. Frontend work still required

Creating the schema alone does not make every current screen production-ready. Existing code currently attempts browser-side wallet balance updates, transaction inserts, profile upserts, and call status changes. The migration deliberately blocks privileged financial/role mutations. Before enabling these screens:

1. Update registration to rely on the database profile trigger; do not upsert a client-controlled role.
2. Update public interpreter listings to query `interpreter_directory`.
3. Update booking and call screens to use approved server-side workflows.
4. Update wallet views to read `wallet_balances`/`transactions`; route all writes through verified server functions.
5. Remove simulated bank transfer success and simulated call connection behavior.
6. Verify role routing against RLS-protected profile reads and server-side authorization.

## 7. Troubleshooting

| Symptom | Likely cause | Action |
|---|---|---|
| Auth health returns 401 “No API key found” | Missing `apikey` request header | Check the local variable is loaded and restart Vite |
| Auth health returns 401 “Invalid API key” | Key does not match the project URL | Copy URL and public key from the same Supabase project |
| PostgREST returns `PGRST205` for a table | Table is absent or schema cache has not refreshed | Apply the migration; then refresh/reload the API schema |
| Browser reports missing environment variables | `.env.local` absent or dev server not restarted | Verify variable names and restart `npm run dev` |
| `supabase start` cannot start services | Docker Desktop unavailable/stopped | Start Docker Desktop and retry |
| Browser write gets 401/403 | User unauthenticated or RLS/grants deny the operation | Keep the denial unless the operation is intended; review RLS and use a trusted function for privileged actions |
