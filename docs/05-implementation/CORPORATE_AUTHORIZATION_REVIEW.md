# Corporate Authorization Review

**Scope:** Synthetic rollback-only comparison with `RLS_AND_ROLE_MATRIX.md`.

| Behavior | Outcome | Evidence |
|---|---|---|
| Company owner | PASS selected | Prior owner finance and membership tests passed |
| Ordinary member | PASS live synthetic | An ordinary member saw Company A and zero rows for Company B |
| Suspended membership | PASS live synthetic | An active membership changed to suspended prevented company visibility |
| Suspended company | PASS live synthetic | An active member saw zero Company A rows while Company A was suspended |
| Ordinary member invite | PASS | Prior test confirmed invite denied |
| Owner/manager membership RPC | PASS selected | Prior owner invite/status tests passed |
| Suspended company | PASS selected | Prior active-membership/suspended-company read was denied |
| Financial records | PASS selected | Prior member reads denied; owner/admin reads passed |
| Membership writes | PASS selected | Direct browser writes revoked; narrow RPCs execute |
| Cross-company isolation | PASS for tested company row | Synthetic ordinary member saw no Company B row |
| Review moderation | PASS row scope | Ordinary authenticated update affected zero rows |

## Matrix comparison

The remediated local behavior aligns with the role matrix for active owner/member financial scope and active-company tenant checks. Full cross-table isolation across memberships, bookings, calls, invoices and audit logs was not executed.

Removed/suspended membership behavior, remaining financial tables and an authorized admin review-moderation path remain PARTIAL/BLOCKED.
