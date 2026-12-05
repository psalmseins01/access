# Project Charter

## Purpose

ACCESS Lingua is a controlled redevelopment of an interpretation and translation platform. The signed MOU is the primary contractual source, and existing source code is only an implementation asset to be audited.

## Scope of this discovery

This charter records Phase 0 and Phase 1 governance. It does not approve feature scope, pricing, service levels, provider selection, or database changes.

## Authoritative hierarchy

1. Signed MOU and explicit contractual scope
2. Written client clarifications and approvals
3. Approved questionnaires, pricing, reference materials, and UX decisions
4. Approved product requirements and acceptance criteria
5. Approved architecture decisions
6. Existing implementation

## Governing documents

- [AI agent rules](AI_AGENT_RULES.md)
- [Change control](CHANGE_CONTROL.md)
- [Decision register](DECISION_REGISTER.md)
- [Current-state audit](../02-discovery/CURRENT_STATE_AUDIT.md)
- [Implementation state](../05-implementation/IMPLEMENTATION_STATE.md)

## Delivery principles

- Preserve useful existing work and Git history.
- Do not rewrite the application before its audit.
- Do not invent pricing, credits, service rules, or database objects.
- Use Supabase as the primary backend.
- Keep financial mutations, payment verification, booking concurrency, and privileged actions behind trusted server-side boundaries.
- Stop at the Phase 1 approval gate until the project owner authorises subsequent requirements work.
