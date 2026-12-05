# Acceptance Criteria

## Discovery gate

- Repository structure and baseline checks are documented.
- Existing feature inventory is evidence-based.
- Security and data-integrity risks are identified.
- Supabase project and signed MOU limitations are explicit.
- Implementation state and handoff are updated.

## Requirements gate

- Stable requirement IDs exist.
- Every requirement includes actor, status, workflow, rules, security implications, dependencies, acceptance criteria, priority, and verification.
- Contractual unknowns are marked `PENDING_CLIENT`.
- Provider and database unknowns are marked `PENDING_TECHNICAL_VALIDATION`.
- No implementation scope is expanded silently.

## Feature completion criteria

A future feature is complete only when:

1. Relevant requirements and user journeys are approved.
2. Database and security implications are designed.
3. The implementation uses the smallest coherent vertical slice.
4. Relevant unit, component, integration, E2E, and security tests pass.
5. Build and lint quality gates pass.
6. Documentation and implementation state are updated.
7. Outstanding limitations are stated precisely.
