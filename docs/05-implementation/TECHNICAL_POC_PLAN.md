# Phase 5 - Technical Proof of Concept Plan

## Status

Planning baseline only. No provider account, production credential, database deployment, or integration activation is authorized by this document.

## POC objective

Produce evidence for the feasibility and security boundaries of the highest-risk workflows before incremental feature redevelopment:

1. Booking availability and overlap prevention
2. Trusted payment verification
3. Ledger and wallet integrity
4. Direct phone/OPI routing
5. Scheduled video meeting delivery
6. RLS and tenant isolation

## POC 1 - Booking and overlap

### Scope

- Isolated local Supabase database
- Draft migration
- One approved interpreter
- Two competing booking requests
- Fixed timezone and duration

### Evidence

- Migration applies without errors.
- Overlap attempt fails atomically.
- Adjacent non-overlapping slots succeed.
- Cancelled or completed booking does not block a future eligible slot.
- Exact UTC range and local timezone display are consistent.
- Booking status transitions are enforced by a trusted operation.

### Exit criteria

- Concurrent overlap test has no accepted double booking.
- RLS permits a client to request only their own booking.
- Unassigned and assigned booking data remains within the role matrix.

## POC 2 - Payment verification

### Scope

- Isolated test provider account
- Test mode only
- One server webhook receiver
- Duplicate and delayed event delivery

### Evidence

- Browser checkout can start a pending payment.
- Browser callback is not used as proof.
- Provider verification sets succeeded state exactly once.
- Repeated webhook delivery creates one processed event and no duplicate ledger effect.
- Failed/cancelled/abandoned payment does not confirm a booking.
- Provider secrets never appear in browser assets.

### Exit criteria

- Server-authoritative success and idempotency are demonstrated.
- Payment and booking state remain consistent after replay.

## POC 3 - Wallet ledger

### Scope

- Two test accounts
- Credit, debit, refund, and duplicate debit operations
- Approved test currency and rounding values

### Evidence

- Balance is derived from ledger entries.
- Debit plus booking/call reservation is atomic.
- Insufficient funds blocks the operation.
- Duplicate idempotency key creates no duplicate entry.
- Refund is reconciled once.
- Browser role cannot insert or modify wallet entries.

### Exit criteria

- Transaction total reconciles to balance.
- Concurrent debits cannot create a negative or duplicate balance under the approved rule.

## POC 4 - Direct 24-hour OPI

### Scope

- Approved voice provider sandbox
- Test caller and approved interpreter
- Routing, connection, active, and termination events

### Evidence

- Caller eligibility is verified server-side.
- Interpreter assignment and availability are verified server-side.
- Provider call identifier is recorded once.
- Connection and termination events produce provider-derived duration.
- Cost reconciliation uses provider-authoritative billing boundaries.
- Failure and cancellation states are observable.

### Exit criteria

- Real provider audio routing is demonstrated in a sandbox.
- UI timer is not billing authority.
- No provider secret is exposed to the browser.

**Provider decision:** Pending technical validation and commercial approval.

## POC 5 - Scheduled video interpretation

### Scope

- Approved meeting provider sandbox
- One confirmed test booking
- Calendar reminder and meeting-link delivery through an approved mechanism

### Evidence

- Booking and payment confirmation precede link creation.
- Meeting link is issued server-side or through an approved integration.
- Link delivery uses an approved channel.
- Link is not publicly guessable or exposed beyond authorised participants.
- Cancellation/removal revokes or invalidates access where supported.

### Exit criteria

- Real meeting creation and delivery are demonstrated.
- Calendar and reminder behavior match approved content.

**Provider decision:** Pending technical validation and commercial approval.

## POC 6 - RLS tenant and role isolation

### Scope

- Two clients
- Two interpreters
- Two companies
- Corporate member and manager
- Administrator

### Evidence

- Negative queries return no protected rows.
- Cross-client and cross-company access is denied.
- Assigned interpreter access is limited to authorized work.
- Unapproved interpreter cannot use interpreter operations.
- Browser cannot change roles, approval, payments, or ledger entries.
- Direct storage access is constrained to owned folders.

## Required test environment

- Isolated local Supabase
- Docker Desktop
- Supabase CLI
- Test provider accounts
- Test-only secrets held outside source and browser configuration
- Reproducible SQL, test scripts, and evidence snapshots

## Current tooling observation

Docker Desktop 29.10.1 is installed. Docker engine readiness and Supabase CLI readiness are to be confirmed before a local POC run.

## Blockers

- Hosted target project and migration deployment approval
- Approved Supabase local/database tooling
- Payment gateway selection and test credentials
- Voice provider selection and sandbox access
- Video provider selection and sandbox access
- Approved wallet, cancellation, refund, rounding, and subscription rules
- Approved reminder and notification provider

## POC decision log

No POC may be reported as passed until provider or database evidence is retained in test output and reviewed.
