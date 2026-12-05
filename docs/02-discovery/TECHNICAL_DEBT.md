# Technical Debt

## Tooling

- ESLint configuration is broken at the baseline.
- There is no test script or test framework.
- Build quality warning: main bundle is approximately 1.11 MB.
- PWA proxy target is a placeholder.

## Architecture

- Complex financial and booking mutations are colocated in React page callbacks.
- Mock and production-like behaviors coexist in payment and call components.
- Route guards are frontend role checks rather than verified RLS boundaries.
- Supabase table/column usage is spread through presentation components.
- Multiple pages infer and reconstruct date/time values, increasing timezone ambiguity.

## Data integrity

- Wallet balance is maintained as a mutable profile column in browser code.
- Transactions lack verified unique reference enforcement and server idempotency.
- Booking availability is checked by exact displayed start time rather than a database duration-overlap invariant.
- Calls and interpretation sessions have no verified provider state transitions.

## Documentation

- The README is still template-oriented.
- Canonical requirements and architecture documentation do not yet exist.
- No migration log or implementation backlog exists.
