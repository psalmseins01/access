# Phase 4 - System Architecture

## Status

Draft architecture baseline for review. It does not authorize hosted database deployment or third-party integration implementation.

## Architecture model

ACCESS Lingua remains a React/Vite browser application with Supabase as its primary backend.

```text
Browser / PWA
  - React routes and role shells
  - Supabase Auth session
  - Public and protected queries
  - Provider checkout widgets
          |
          v
Supabase
  - Auth
  - PostgreSQL
  - Row Level Security
  - Storage
  - Realtime
  - Edge Functions
          |
          v
Approved external providers
  - Payment gateway
  - Voice/OPI provider
  - Video provider
  - Email/SMS/notification provider
  - AI transcription provider, if approved
```

## Module boundaries

### Frontend presentation

- Public pages
- Authentication pages
- Role dashboards
- Shared layout, navigation, theme, and feedback components

### Frontend application services

- Session and role context
- Feature query hooks or services
- Input validation
- Form state and interaction state
- Provider UI adapters

### Trusted backend

- PostgreSQL constraints and transactions
- RLS policies
- Edge Functions
- PostgreSQL functions for privileged operations
- Webhook receivers
- Provider event reconciliation

### External integrations

Integrations must be isolated behind server-side adapters and secrets. React components must receive normalized provider/session state, not provider secrets or direct authoritative mutations.

## Trust boundaries

| Boundary | Authoritative owner | Browser rule |
|---|---|---|
| Authentication | Supabase Auth | May hold session only |
| Profile and role | Database profile plus trusted admin actions | Must not self-select admin/corporate role or approval status |
| Booking availability | Database constraints and trusted booking function | May query availability; may not confirm or overwrite overlap |
| Payment | Provider + Edge Function/webhook | Browser callback is not proof |
| Wallet | Ledger transactions plus atomic database function | Balance must be read-only in the browser |
| Call state | Voice provider + server state machine | Call timer/UI is not billing evidence |
| Video meeting | Approved video provider + trusted scheduling workflow | Browser link generation is not confirmed delivery |
| Corporate membership | Tenant membership and RLS | UI cannot establish or prove tenant membership |
| AI transcription | Approved provider, consent, and retention workflow | No activation without consent and retention controls |

## Frontend migration direction

The existing route and dashboard structure may be retained. Direct Supabase mutations should be categorized:

- Allowed: own profile fields explicitly covered by RLS.
- User requests: create requested booking/call rows through validated trusted workflows.
- Read-only: wallet balances, payment status, transactions, and assigned work.
- Trusted-only: role changes, approvals, wallet entries, payment state, call state, booking assignment, corporate membership, and moderation.

The migration currently provides a draft schema and RLS, but it is not evidence of hosted deployment or local validation.

## Database design review

The existing migration establishes:

- Profiles and approval statuses
- Corporate tenants and memberships
- Booking and interpreter availability
- Payment and payment-event records
- Wallet transaction and balance projection
- Calls and subscriptions
- Reviews, content, jobs, invoice, audit, notification, and consent records
- A booking overlap exclusion constraint
- RLS enablement and initial policies
- A private profile-photo bucket

## Critical gaps

1. No migration is verified as applied to the configured project.
2. No local PostgreSQL/Supabase validation has been recorded.
3. No negative RLS test suite exists.
4. Trusted payment, wallet, booking assignment, and call state functions are absent.
5. The migration grants broad table operations that require policy and grant review.
6. Some frontend operations reference columns absent from or inconsistent with the migration.
7. No provider or notification integration is verified.
8. No formal role/action matrix is bound to a tested implementation.

## Deployment controls

No hosted migration, database SQL, Edge Function deployment, payment secret, or provider configuration may proceed from this document alone.

Before deployment:

1. Confirm the owner and target project.
2. Back up the target database.
3. Run migration in local/isolated Supabase.
4. Execute permitted/denied RLS tests.
5. Review exact SQL and grants.
6. Use a reviewed migration list.
7. Record the applied migration and verification evidence.

