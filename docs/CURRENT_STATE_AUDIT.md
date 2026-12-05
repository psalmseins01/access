# ACCESS Lingua — Current-State Audit (Initial Evidence)

**Audit status:** Preliminary  
**Source:** Supplied `access.zip`  
**Important:** This document records static inspection findings. It is not a complete runtime, security, database or production audit.

## 1. Repository inventory

- ZIP contains 17,825 entries, including a Git repository and other project content.
- 43 source files were identified under `src/` with JS/JSX/TS/TSX/SQL extensions.
- Project package name: `access-lingua`.
- Version: `1.0.0`.
- Package type: ES modules.

## 2. Technology dependencies

| Area | Observed dependency |
|---|---|
| UI | React 19, React DOM 19 |
| Build/dev | Vite 6 |
| Routing | react-router-dom 7 |
| Styling | Tailwind CSS 4 and its Vite plugin |
| Backend client | @supabase/supabase-js 2.47.10 range |
| Payment frontend packages | flutterwave-react-v3, react-paystack |
| Metadata | react-helmet-async |
| PWA | vite-plugin-pwa |
| Lint | ESLint 9 and React-related plugins |

The package manifest declares scripts: `dev`, `build`, `lint`, `preview`.

The supplied package manifest does not declare a test runner or testing libraries. This does not prove that no external or untracked tests exist.

## 3. Source structure observed

Components include:
- ActivityCounters
- AIChatWidget
- Calendar
- FloatingBubbles
- Footer
- Marquee
- Navbar
- PaymentModal
- ScrollToTop
- TranscriptViewer
- WhatsAppButton

Other identified areas:
- `src/context/ThemeContext.jsx`
- `src/lib/supabaseClient.js`
- `src/App.jsx`
- `src/main.jsx`
- Pages for public content, authentication, booking, calls, video, wallet, client, interpreter, corporate and admin workflows.

## 4. Routing observations

The main application defines routes for:
- Home, About, Services, Contact.
- Interpreter booking.
- Video interpretation and video booking.
- Plans and wallet.
- Reviews, FAQ and languages.
- Corporate portal and dashboard.
- Client portal and dashboard.
- Interpreter portal and dashboard.
- Admin dashboard.
- Privacy, Terms, Careers, Blog and Blog Post.
- Call Interpreter.
- Login and Register.

`AdminRoute` checks the authenticated user and queries the `profiles` table for a role of `admin`.

`InterpreterRoute` checks for an interpreter or admin role and checks interpreter approval status.

These frontend checks may improve navigation and user experience. They must not be treated as the security boundary. Authoritative enforcement must be verified in Supabase RLS and trusted operations.

## 5. Supabase client observation

`src/lib/supabaseClient.js` reads:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

It creates a Supabase client and currently logs the Supabase URL to the console as a temporary connection test. Remove the temporary log through a reviewed change.

Only variable names are documented here. No secret values are reproduced.

## 6. Frontend table references

Static source inspection found references to:
- `audit_logs`
- `bookings`
- `calls`
- `companies`
- `invoices`
- `jobs`
- `newsletter_subscribers`
- `posts`
- `profiles`
- `reviews`
- `terms_acceptance`
- `transactions`

These are names referenced by frontend code. They do not establish the live database schema, column definitions, relationships, constraints, indexes, triggers, functions or RLS policies.

## 7. Preliminary engineering risks to investigate

1. Frontend route guards may be mistaken for security enforcement.
2. Actual RLS policies and tenant isolation have not been verified.
3. Booking concurrency and double-booking prevention have not been verified.
4. Wallet ledger integrity and atomic deductions have not been verified.
5. Payment verification and webhook idempotency have not been verified.
6. OPI provider-backed audio calling has not been verified.
7. Video provider integration has not been verified.
8. AI transcription consent, provider and retention controls have not been verified.
9. Automated test infrastructure is not declared in the supplied package manifest.
10. Project README is still template documentation.
11. Supabase URL is printed by a temporary debug log.
12. Actual PWA installability and offline behaviour have not been verified.

## 8. Required next investigations

- Inspect the full relevant page and component implementations.
- Inspect Git status and history without modifying user work.
- Install dependencies only in a controlled working copy if needed.
- Run existing build and lint checks and record actual outcomes.
- Inspect authorised Supabase schema, migrations, RLS, functions, triggers, storage and Auth configuration.
- Trace booking, payment, wallet and call workflows end to end.
- Compare each implementation against the MOU requirements.
- Identify missing client decisions and third-party dependencies.

## 9. Audit limitations

No claim is made here that the application builds, passes lint, passes tests, is secure, or is production-ready. Those conclusions require actual execution and verification.
