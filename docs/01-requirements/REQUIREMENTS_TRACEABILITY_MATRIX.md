# Requirements Traceability Matrix

## WP2.2-A reconciliation status

WP2.1 database assertions are reported as previously executed and are not promoted to independently verified or production-ready. The matrix below records evidence by control type:

| Requirement area | Evidence status | Production acceptance |
|---|---|---|
| Wallet ledger | Selected local rollback-only PASS/PARTIAL results | BLOCKED: no trusted payment/ledger provider operations or hosted verification |
| Booking/call | Selected local overlap/browser restrictions; workflow fields conflict | BLOCKED: no trusted assignment, lifecycle, billing or provider integration |
| Corporate authorization | Selected local owner/admin/member and suspension tests; frontend mismatch remains | PARTIAL: full cross-table and UI acceptance not demonstrated |
| AI consent | Local grant/revoke/audit PASS; processing boundary absent | BLOCKED: no AI provider or processing-time enforcement |
| Storage | Public-table TRUNCATE remediated locally; platform Storage DB-019 unresolved | BLOCKED: authenticated API/platform ACL evidence incomplete |
| Public interpreter directory | Selected synthetic public-view PII check | PARTIAL: complete portal and approval workflow unverified |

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
| REQ-WALLET-001 | Wallet compatibility audit | [src/pages/Wallet.jsx](../../src/pages/Wallet.jsx) | `wallet_transactions`, `wallet_balances`, `transactions` view | Browser balance writes prohibited; trusted server ledger operations required | Local ledger/refund/projection and ACL checks | PARTIALLY MITIGATED locally; funding/spend remains disabled pending trusted operations |
| REQ-CALENDAR-001 | Booking compatibility audit | [src/pages/BookInterpreter.jsx](../../src/pages/BookInterpreter.jsx), [src/pages/VideoBooking.jsx](../../src/pages/VideoBooking.jsx) | `bookings`, overlap exclusion, trusted operation | Own request insert and trusted assignment/transition boundary | Field-contract and concurrency tests | Booking settlement disabled pending trusted server operation; remaining schema mismatch |
| REQ-CORP-001 | Corporate tenant compatibility audit | [src/pages/CorporateDashboard.jsx](../../src/pages/CorporateDashboard.jsx) | `company_memberships`, companies, invoices, audit logs | Active membership and manager policies | Cross-company and manager tests | Database manager/finance policies pass selected local tests; frontend remains schema-incompatible |
| REQ-SEC-001 | Supabase operation inventory | Complete `src/` search | Migration objects/grants/RLS/views/Storage | Browser must not own financial/role/approval mutations | Static inventory and RLS matrix | WP1 complete; WP2 static review complete; runtime tests blocked |
| REQ-SEC-001 | Database security contract | Additive remediation migrations | Tables, grants, RLS, definer functions, Storage and consent | Owner/tenant least privilege; trusted mutations | Static review and selected local tests recorded in `SECURITY_TEST_MATRIX.md` | PARTIAL PASS: selected controls pass locally; hosted state and remaining matrix cases untested |
| REQ-SEC-001 | Effective SQL privileges | Isolated local PostgreSQL role ACLs | `anon`, `authenticated`, public/default table privileges, Storage ACLs | No unnecessary destructive privileges | Effective privilege queries; no TRUNCATE executed | PUBLIC tables clear for inspected roles; platform-owned `storage.objects` TRUNCATE privilege remains unresolved (DB-019) |
| REQ-AI-001 | AI consent grant/revocation | Consent table and processing boundary | `ai_processing_consents` plus trusted processing operation | Owner-bound server-stamped grant/revoke, audit, processing denial after revocation | Synthetic grant/revoke and cross-user tests | Grant/revoke/audit controls pass locally; AI-processing enforcement remains unimplemented |
| REQ-CORP-001 | Corporate financial access | Companies and active memberships | Company-scoped payments, wallet, invoices and calls | Active owner/admin only | Synthetic member/manager tests | Owner/admin finance boundary and suspended-company denial pass locally; hosted policy state not verified |
