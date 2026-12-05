# Decision Register

## DR-001 - Discovery phase boundary

- Status: CONFIRMED
- Decision: Begin with Phase 0 and Phase 1 only.
- Evidence: `Master Prompt.md`, Section 24.
- Consequence: No substantial redevelopment or database migration is performed before the Phase 1 gate.

## DR-002 - Supabase as primary backend

- Status: CONFIRMED
- Decision: Supabase is the intended primary data and authentication platform.
- Evidence: Existing frontend imports `@supabase/supabase-js` and uses Supabase data operations.
- Consequence: The backend must be verified before architectural or schema decisions.

## DR-003 - Calling provider

- Status: PENDING_TECHNICAL_VALIDATION
- Decision: No provider or direct audio architecture is approved by the repository evidence.
- Consequence: The existing call screen is a prototype, not production OPI.

## DR-004 - Product design phase boundary

- Status: CONFIRMED
- Decision: Proceed with Phase 3 documentation and prototype specifications before feature redevelopment.
- Evidence: `Master Prompt.md`, Phase 3 approval gate.
- Consequence: No production feature or database behavior is approved solely by this design baseline.

## DR-005 - Architecture phase boundary

- Status: CONFIRMED
- Decision: Proceed with Phase 4 architecture and database design documentation before provider implementation or hosted migration.
- Evidence: `Master Prompt.md`, Phase 4 approval gate.
- Consequence: No migration deployment or third-party integration is authorised by the draft architecture.

## DR-006 - Technical proof boundary

- Status: CONFIRMED
- Decision: Use isolated technical POCs to validate booking, payment, wallet, calling, video, and RLS feasibility.
- Evidence: `Master Prompt.md`, Phase 5 approval gate.
- Consequence: POCs require test accounts and environments; provider selection or production activation is not approved by a POC plan.
