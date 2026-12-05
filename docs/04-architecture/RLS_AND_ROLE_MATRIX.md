# Phase 4 - RLS and Role Matrix

## Status

Draft security design. It must be implemented and tested before protected production operations are enabled.

## Roles

| Role | Scope |
|---|---|
| anon | Public active content and approved signup/read surfaces |
| client | Own profile, own requests, own payment/ledger/call/booking records |
| interpreter | Own profile, availability, approved assignments, assigned work |
| corporate member | Own profile plus active company tenant records permitted by role |
| corporate admin/owner | Active company tenant management within membership scope |
| admin | Privileged platform operations approved by server-verified role |
| service role/trusted function | Privileged provider, payment, wallet, assignment, and audit operations |

## Resource matrix

| Resource | anon | client | interpreter | corporate member | corporate manager | admin |
|---|---|---:|---:|---:|---:|---:|
| Public posts, languages, jobs | Read published/active | Read | Read | Read | Read | Manage |
| Own profile | No | Own read/update allowed fields | Own read/update allowed fields | Own | Own | Read/update |
| Other profiles | No | Related/assigned only | Related/assigned only | Same active tenant only | Same active tenant | Read |
| Approved interpreter directory | Read | Read | Own context | Read | Read | Manage |
| Own bookings/calls | No | Own | Assigned only | Own/authorized tenant | Authorized tenant | All privileged scope |
| Create booking/call request | No | Own | No | Authorized tenant only | Authorized tenant | Trusted tools |
| Assign/change booking | No | No | Limited accepted assignment only if approved | No | No | Approved workflow |
| Payment records | No | Own | No direct access | Authorized tenant | Authorized tenant | Manage/reconcile |
| Payment events | No | No | No | No | No | Read/reconcile |
| Wallet transactions | No | Own read | No direct write | Authorized tenant read if approved | Authorized tenant read | Trusted manage |
| Wallet balance mutation | No | No | No | No | No | Only trusted function |
| Company | No | No unless member | No unless member | Active tenant read | Active tenant manage | Manage |
| Membership | No | Own membership read | Own membership read | Own and permitted tenant | Manage permitted roles | Manage |
| Reviews | Read approved | Create own pending | No moderation | Read approved | Read approved | Moderate/manage |
| Audit logs | No | No | No | No | No | Read |
| Notifications | No | Own | Own | Authorized own | Authorized own | Manage |
| AI consents | No | Own | Own | Own | Own | Audit/manage |
| Storage profile photo | No public | Own folder | Own folder | Own folder | Own folder | Approved recovery only |

## Required negative tests

1. Anonymous access denied to private profile, booking, payment, wallet, call, company, invoice, and consent records.
2. One client cannot read or update another client's profile or records.
3. An approved interpreter cannot read unassigned client bookings or unrelated calls.
4. A non-assigned interpreter cannot change availability or assignments.
5. A corporate employee cannot read another company's tenant data.
6. A corporate member cannot perform corporate manager operations.
7. A removed or suspended membership cannot access tenant data.
8. A browser role cannot mutate payments or wallet ledger entries.
9. A browser role cannot approve interpreters or grant administrator roles.
10. A browser role cannot update another user's review moderation status.
11. An unapproved interpreter cannot use approved interpreter availability/assignment operations.
12. The service role is absent from browser environment and bundles.

## Migration-specific review

The draft migration enables RLS and includes initial policies. Before local or hosted use, reviewers must verify:

- The schema cache and grants match intended roles.
- `profiles_update_self` cannot update role or approval fields because column grants are limited.
- Booking, call, and corporate grants do not conflict with RLS.
- Broad `grant all` statements at the migration tail are intentional and supersede no security policy.
- Security-definer helper functions validate `auth.uid()` and have a fixed search path.
- Public content policies do not expose sensitive fields.
- Storage path checks cannot be bypassed.
- Security-invoker wallet views do not leak rows beyond underlying RLS.

*** End Patch
