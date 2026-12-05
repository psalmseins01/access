# Non-Functional Requirements

| ID | Requirement | Status | Acceptance evidence |
|---|---|---|---|
| NFR-SEC-001 | Enable RLS for every exposed protected table | PENDING_TECHNICAL_VALIDATION | Schema and policy inspection plus negative tests |
| NFR-SEC-002 | Apply least privilege to users, interpreters, corporate roles, and administrators | CONFIRMED framework | Documented role/action matrix |
| NFR-SEC-003 | Keep provider secrets and Supabase privileged credentials outside browser code | CONFIRMED | Static secret scan and environment audit |
| NFR-DATA-001 | Use PostgreSQL constraints and transactions for financial and booking invariants | CONFIRMED framework | Migration and integration tests |
| NFR-PAY-001 | Never accept browser callback-only payment proof | CONFIRMED | Server verification test |
| NFR-PERF-001 | Use route-level code splitting to reduce initial bundle size | PROPOSED | Build bundle analysis |
| NFR-PERF-002 | Preserve responsive behavior across supported mobile, tablet, and desktop devices | PENDING_CLIENT | Responsive E2E tests |
| NFR-A11Y-001 | Implement accessible forms, navigation, focus states, errors, and status messages | CONFIRMED framework | Automated and manual accessibility review |
| NFR-PWA-001 | PWA installation must not imply unsupported offline business transactions | CONFIRMED | PWA documentation and tested scope |
| NFR-REL-001 | Make critical financial events idempotent and recoverable | CONFIRMED | Replay/retry/reconciliation tests |
| NFR-OBS-001 | Audit privileged and financial operations | PENDING_TECHNICAL_VALIDATION | Audit log inspection |
| NFR-TEST-001 | Establish unit, component, integration, E2E, and security testing | CONFIRMED framework | Executed test suite and coverage report |
