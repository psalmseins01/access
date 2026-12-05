# MOU Requirements

## Status rules

- `CONFIRMED`: Explicitly established by the Master Prompt or repository evidence.
- `PENDING_CLIENT`: Requires signed MOU clarification or written approval.
- `PENDING_TECHNICAL_VALIDATION`: Requires implementation investigation or provider proof.

## Authoritative source

The workspace contains [Signed ACCESS_Lingua_Software_Development_MOU.pdf](../../Signed%20ACCESS_Lingua_Software_Development_MOU.pdf), dated 9 September 2026. The extracted PDF's signature area contains blank signature/date fields; the document file name is authoritative only as supplied by the project owner and should not be interpreted as proof of execution.

The MOU establishes contractual scope, while approved reference materials, pricing details, credentials, and third-party provider decisions remain pending unless provided separately.

| ID | Requirement | Status | Source | Acceptance summary |
|---|---|---|---|---|
| REQ-WEB-001 | Corporate responsive website | CONFIRMED | Master Prompt 6.1 | Approved sitemap is implemented and responsive. |
| REQ-FORM-001 | Separate interim booking form | CONFIRMED | MOU Phase 2 and deliverables | Usable Google Form/Doc exists and captures the approved questionnaire fields. |
| REQ-CALENDAR-001 | Interactive availability and appointment calendar | CONFIRMED | MOU Phases 2-3 | Real availability, duration, confirmation, reminders, and database overlap prevention are implemented and verified. |
| REQ-PAY-001 | Trusted server-side payment processing | CONFIRMED | MOU Phase 4 and security section | Approved gateway, verification webhook, idempotency, and reconciliation are implemented. |
| REQ-WALLET-001 | Transactionally consistent credits wallet | CONFIRMED | MOU Phase 5 | Approved pricing rules are applied through an atomic ledger. |
| REQ-CORP-001 | Corporate portal and employee access | CONFIRMED | MOU Phase 6 | Company membership and tenant isolation are verified through RLS and tests. |
| REQ-OPI-001 | Direct 24-hour interpreter calling | PENDING_TECHNICAL_VALIDATION | Master Prompt 6.7 | Approved voice provider enables real routed audio calls with recorded billing. |
| REQ-VIDEO-001 | Scheduled video interpretation | PENDING_TECHNICAL_VALIDATION | Master Prompt 6.8 | Scheduling, payment, approved video provider, reminders, and link delivery are verified. |
| REQ-AI-001 | Optional authorised transcription/transliteration | PENDING_CLIENT | Master Prompt 6.9 | Activation, consent, retention, provider controls, and access are approved and tested. |
| REQ-CLIENT-001 | Client/member portal | PENDING_CLIENT | Master Prompt 6.10 | User-only profile, booking, call, wallet, and transaction views are verified. |
| REQ-INTERP-001 | Interpreter portal | PENDING_CLIENT | Master Prompt 6.11 | Approved interpreter profile, availability, assignments, and history are verified. |
| REQ-SEC-001 | Least-privilege data access | CONFIRMED | Master Prompt 6.12 | RLS and role/action tests enforce information boundaries. |
| REQ-REV-001 | Reviews and customer engagement | PENDING_CLIENT | Master Prompt 6.13 | Ratings, moderated reviews, WhatsApp/WeChat, and support channels are approved and implemented. |
| REQ-PWA-001 | Progressive Web App assessment | CONFIRMED | Master Prompt 6.14 | Installability is tested; offline claims are limited to implemented capabilities. |
| REQ-ADMIN-001 | Administrative management | PENDING_CLIENT | Master Prompt 6.15 | Authorised management and reporting workflows are implemented. |
