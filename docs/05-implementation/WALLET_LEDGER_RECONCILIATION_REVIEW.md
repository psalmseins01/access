# Wallet Ledger Reconciliation Review

**Scope:** Synthetic rollback-only validation; no wallet schema or application code was modified.

## Entry types

The remediated constraint permits `credit`, `debit`, `refund`, `adjustment`, `adjustment_credit` and `adjustment_debit`.

The synthetic fixture tested:

- Credit: `100`
- Debit: `5`
- Positive adjustment: `10`
- Negative adjustment: `15`
- Two partial refunds: `5` and `5`

## Projection

`wallet_balances` adds `credit`, `refund` and `adjustment_credit`, and subtracts `debit`, `adjustment` and `adjustment_debit`.

The rerun synthetic fixtures produced a personal projection of `35.00 USD` and a company-owned projection of `100.00 USD`. Independent signed-sum recalculation matched both projected rows.

## Idempotency and duplicate payment references

The payment-only uniqueness constraint was removed. A separate ledger `idempotency_key` remains unique. A duplicate key was rejected. Multiple refund rows referenced the same payment and both insertions succeeded.

This proves database-level posting dedupe; it does not prove end-to-end provider event handling because no trusted event processor exists.

## Immutability

Browser insert privilege is absent. A live synthetic direct update was rejected by `private.prevent_immutable_row_mutation()` with the message that wallet rows are immutable and corrections must be appended. Direct delete was not rerun. Service-role update/delete/truncate privileges are revoked.

## Owner separation

The view separates personal and company projections by `user_id`/`company_id`. It is security-invoker, preserving underlying RLS restrictions.

## Unverified policy

Real payments, rounding, currency conversion, negative-balance behavior, expiry and trusted concurrent posting remain out of scope.
