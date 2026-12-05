# Business Rules

## Confirmed framework rules

1. Normal appointment bookings require at least 24 hours' advance notice, subject to approved emergency or subscriber exceptions.
2. Browser role checks and hidden controls do not establish authorisation.
3. Browser payment success is not proof of payment.
4. A displayed wallet balance must correspond to a trustworthy ledger or controlled reconcileable mechanism.
5. Direct calling must be a real approved voice provider workflow, not a simulated call state.
6. Optional AI transcription requires approval, consent, minimisation, retention, deletion, access, and provider controls.

## Pending client decisions

The following must not be implemented from assumptions:

- Per-minute, appointment, emergency, and video prices
- Subscription entitlements
- Credit-to-minute conversion
- Credit expiry
- Refund and cancellation rules
- Emergency exceptions
- Minimum notice overrides
- Call routing and standby policy
- Interpreting duration rounding
- Time zones and availability buffers
- Provider selection and regional limits

## Pending technical decisions

- Exact booking state machine
- Database overlap constraint
- Call provider state machine
- Wallet ledger table and balancing mechanism
- Payment gateway providers and approved currencies
- Meeting-link delivery architecture
- Realtime availability mechanism
