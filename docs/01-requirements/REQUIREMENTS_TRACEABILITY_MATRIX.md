# Requirements Traceability Matrix

| Requirement | Journey | Module | Database/Trusted boundary | Security control | Test | Status |
|---|---|---|---|---|---|---|
| REQ-WEB-001 | Visitor discovery | Public pages and navbar | Not applicable | Public access | Responsive E2E | PENDING_CLIENT |
| REQ-FORM-001 | Interim booking | External Google Form/Doc | External approved form | Submission privacy | Submission verification | PENDING_CLIENT |
| REQ-CALENDAR-001 | Schedule interpretation | [src/pages/BookInterpreter.jsx](../../src/pages/BookInterpreter.jsx) | `bookings` plus constraints/trusted function | RLS and overlap enforcement | Concurrency/E2E | PENDING_TECHNICAL_VALIDATION |
| REQ-PAY-001 | Pay for services | [src/components/PaymentModal.jsx](../../src/components/PaymentModal.jsx) | Edge Function/webhook/payment ledger | Secret isolation, verification, idempotency | Provider/webhook replay | PENDING_TECHNICAL_VALIDATION |
| REQ-WALLET-001 | Top up and spend credits | [src/pages/Wallet.jsx](../../src/pages/Wallet.jsx) | Ledger and atomic balance operations | RLS, privileged service operations | Ledger/security tests | PENDING_CLIENT |
| REQ-CORP-001 | Corporate usage management | [src/pages/CorporateDashboard.jsx](../../src/pages/CorporateDashboard.jsx) | `companies`, membership, calls/bookings | Company tenant RLS | Cross-tenant negative tests | PENDING_CLIENT |
| REQ-OPI-001 | Immediate interpreter call | [src/pages/CallInterpreter.jsx](../../src/pages/CallInterpreter.jsx) | Approved provider/call state/ledger | Eligible caller and interpreter assignment | POC/E2E/security | PENDING_TECHNICAL_VALIDATION |
| REQ-VIDEO-001 | Video appointment | [src/pages/VideoBooking.jsx](../../src/pages/VideoBooking.jsx) | `bookings` and approved provider integration | Booking ownership and provider secrets | E2E/provider test | PENDING_TECHNICAL_VALIDATION |
| REQ-AI-001 | Authorised transcription | [src/components/TranscriptViewer.jsx](../../src/components/TranscriptViewer.jsx) | Approved speech/translation provider/storage | Consent, access, retention | Consent/access tests | PENDING_CLIENT |
| REQ-CLIENT-001 | Client account | [src/pages/ClientPortal.jsx](../../src/pages/ClientPortal.jsx) | Own profile, calls, bookings, wallet | Row ownership RLS | Negative and E2E tests | PENDING_CLIENT |
| REQ-INTERP-001 | Interpreter operations | [src/pages/InterpreterPortal.jsx](../../src/pages/InterpreterPortal.jsx) | Own profile and assignments | Interpreter assignment RLS | Assignment negative tests | PENDING_CLIENT |
| REQ-SEC-001 | Protected access | [src/App.jsx](../../src/App.jsx) | RLS and privileged functions | Roles, ownership, tenant, assignment | Negative RLS tests | CONFIRMED framework |
| REQ-ADMIN-001 | Platform administration | [src/pages/AdminDashboard.jsx](../../src/pages/AdminDashboard.jsx) | Admin-authorised records/functions | Admin role and action matrix | Privilege tests | PENDING_CLIENT |
| REQ-WALLET-001 | Wallet compatibility audit | [src/pages/Wallet.jsx](../../src/pages/Wallet.jsx) | `wallet_transactions`, `wallet_balances`, `transactions` view | Browser balance writes prohibited; only trusted ledger operations | Ledger invariants and browser-negative tests | BLOCKED: migration-to-frontend mismatch |
| REQ-CALENDAR-001 | Booking compatibility audit | [src/pages/BookInterpreter.jsx](../../src/pages/BookInterpreter.jsx), [src/pages/VideoBooking.jsx](../../src/pages/VideoBooking.jsx) | `bookings`, overlap exclusion, trusted operation | Own insert policy and assignment/transition boundary | Field-contract and concurrency tests | BLOCKED: legacy fields/states |
| REQ-CORP-001 | Corporate tenant compatibility audit | [src/pages/CorporateDashboard.jsx](../../src/pages/CorporateDashboard.jsx) | `company_memberships`, companies, invoices, audit logs | Active membership and manager policies | Cross-company negative tests | BLOCKED: profile/company membership mismatch |
| REQ-SEC-001 | Supabase operation inventory | Complete `src/` search | Migration objects/grants/RLS/views/Storage | Browser must not own financial/role/approval mutations | Static inventory and RLS matrix | IN_PROGRESS WP1 evidence complete |
