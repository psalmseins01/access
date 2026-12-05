# Functional Requirements

Stable requirements below are the approved requirements-engineering baseline for later feature implementation. They do not authorize code or scope changes.

| ID | Requirement | Actor | Status | Verification |
|---|---|---|---|---|
| REQ-WEB-001-F01 | Render responsive public pages and approved sitemap | Visitor | CONFIRMED framework | Responsive component/E2E tests |
| REQ-FORM-001-F01 | Capture interim booking fields independently of the website | Visitor | PENDING_CLIENT | Form evidence and submission test |
| REQ-CALENDAR-001-F01 | Show real interpreter availability for an approved time range | Registered client | PENDING_TECHNICAL_VALIDATION | Availability integration test |
| REQ-CALENDAR-001-F02 | Create an appointment only when approved duration and overlap rules pass | Registered client | PENDING_TECHNICAL_VALIDATION | Concurrency integration test |
| REQ-CALENDAR-001-F03 | Send confirmation and reminders through an approved delivery mechanism | Client/interpreter | PENDING_CLIENT | Integration test |
| REQ-PAY-001-F01 | Initiate an approved gateway checkout | Registered client | PENDING_CLIENT | Gateway test |
| REQ-PAY-001-F02 | Verify payments using provider-authoritative server processing | System | PENDING_TECHNICAL_VALIDATION | Webhook and replay tests |
| REQ-PAY-001-F03 | Apply each financial event once using idempotency | System | PENDING_TECHNICAL_VALIDATION | Duplicate webhook test |
| REQ-WALLET-001-F01 | Display a balance derived from an authorised ledger | Registered client | PENDING_CLIENT | Ledger reconciliation test |
| REQ-WALLET-001-F02 | Debit eligible calls/bookings transactionally | System | PENDING_CLIENT | Atomic debit and rollback tests |
| REQ-WALLET-001-F03 | Prevent duplicate top-ups and unauthorised browser balance changes | System | PENDING_TECHNICAL_VALIDATION | RLS/security tests |
| REQ-CORP-001-F01 | Associate users and employees with a company tenant | Corporate administrator | PENDING_CLIENT | Tenant isolation test |
| REQ-CORP-001-F02 | Restrict corporate records to authorised company membership | Corporate role | PENDING_TECHNICAL_VALIDATION | Negative RLS test |
| REQ-OPI-001-F01 | Request an eligible interpreter and route an authorised call | Registered client/corporate user | PENDING_TECHNICAL_VALIDATION | Provider POC |
| REQ-OPI-001-F02 | Track connection, duration, termination, and billing boundaries | System | PENDING_TECHNICAL_VALIDATION | State-transition test |
| REQ-VIDEO-001-F01 | Schedule video interpretation and deliver an approved meeting link | Registered client | PENDING_TECHNICAL_VALIDATION | E2E booking test |
| REQ-AI-001-F01 | Enable transcription/transliteration only after explicit authorisation | Eligible user/administrator | PENDING_CLIENT | Consent and access tests |
| REQ-CLIENT-001-F01 | View own profile, bookings, calls, wallet, and transactions | Registered client | CONFIRMED framework | RLS and E2E tests |
| REQ-INTERP-001-F01 | Manage approved interpreter profile and availability | Interpreter | PENDING_CLIENT | RLS and E2E tests |
| REQ-INTERP-001-F02 | View and update only authorised assignments | Interpreter | PENDING_TECHNICAL_VALIDATION | Assignment security test |
| REQ-ADMIN-001-F01 | Manage approved operational records and reporting | Administrator | PENDING_CLIENT | Role and audit tests |
