# Phase 4 - State Machines and Trusted Flows

## Booking state machine

Proposed states:

```text
requested -> pending_payment -> confirmed -> assigned -> in_progress -> completed
                                      \-> cancelled
                                      \-> declined
                                      \-> no_show
```

Not every state transition is approved yet. State changes must be performed by a trusted function or authorised operation. A database transition table or explicit check is recommended.

### Booking rules

- Times are stored in UTC with the user's timezone retained separately.
- Duration must be positive.
- No assigned interpreter overlap may be active.
- Confirmation cannot be inferred from a browser payment callback.
- Assignment requires interpreter role, approved status, availability, language, and eligibility.
- Cancellation and refund rules require approved business decisions.
- 24-hour normal notice and emergency/subscriber exceptions remain pending client approval.

### Booking trust flow

1. Browser submits a booking request and approved configuration.
2. Server validates actor, language, duration, timezone, notice, and account eligibility.
3. Database transaction checks availability and overlap constraints.
4. Payment is initiated through a server-created provider reference.
5. Provider webhook verifies payment and is reconciled by idempotency key.
6. Server confirms booking and schedules notification.
7. Assignment and meeting-link actions use trusted provider operations.
8. Booking history reflects server-derived status.

## Payment state machine

```text
pending -> succeeded
        -> failed
        -> cancelled
        -> refunded
        -> partially_refunded
```

All provider events are recorded by provider/event identifier. A provider reference is unique. Payment webhook processing must be idempotent and independent of browser callbacks.

The browser payment widget may collect payment but must not:

- Create wallet credits
- Mark bookings confirmed
- Generate an authoritative receipt
- Treat a closed popup or callback as verified success

## Wallet state machine

The ledger is append-only for normal financial entries. The displayed balance is derived or reconciled, not a mutable profile field.

Allowed entry types:

- credit
- debit
- refund
- adjustment

Rules:

- Every credit/debit operation uses an idempotency key.
- Wallet debit and service reservation occur in one database transaction.
- Payment-derived credits cannot be duplicated.
- Adjustments require privileged audit operations.
- Currency and rounding rules require approval.
- Balance negative rules require an approved policy.
- Expiry and refund behavior requires approval.

## Call state machine

```text
requested -> routing -> ringing -> connected -> in_progress -> completed
          \-> failed
          \-> cancelled
```

Provider-specific states must be mapped to this model explicitly. Provider call identifiers and state transitions come from the server/provider boundary.

Rules:

- Caller eligibility is verified server-side.
- Interpreter availability and assignment are verified server-side.
- Duration and cost use provider-authoritative connection/termination events.
- A local timer cannot verify a call or charge.
- Rating and transcript features require separate consent and authorization.

## Corporate tenant state

States are inferred from membership and company status:

- Company: pending, active, suspended, closed
- Membership: pending, active, suspended, removed
- Membership role: owner, admin, member

Tenant operations require an active company and active membership; managers receive additional member-management scope.

## AI processing state

No state machine or activation is approved until transcription/transliteration requirements are confirmed.

Minimum data model:

- consent granted
- consent revoked
- provider
- processing type
- retention state
- deletion state

## Notification state

```text
queued -> sent
       -> failed
       -> read
```

External delivery receipt is provider-authoritative where available. Sensitive payloads and content are limited to approved channels.

