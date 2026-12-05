# Risk Register

| ID | Risk | Severity | Evidence | Required control |
|---|---|---|---|---|
| RISK-001 | Browser wallet mutation may create, erase, or duplicate balances | Critical | Wallet and call/booking pages update `profiles.wallet_balance` directly | Server-authorised ledger and atomic debit/credit function |
| RISK-002 | Browser payment callbacks may be trusted as payment proof | Critical | Payment modal invokes parent success immediately | Server verification, provider webhook, idempotency, reconciled transaction state |
| RISK-003 | Simulated bank transfer may mark payment successful | Critical | Bank transfer branch generates a local success reference | Remove until an approved manual-review/reconciliation workflow exists |
| RISK-004 | Double booking is possible | Critical | Frontend queries existing start times only | Database overlap exclusion or serialisable transaction with constraints |
| RISK-005 | Call UI is not production OPI | Critical | Timer/UI state only | Approved voice provider POC and provider-authorised call state/billing |
| RISK-006 | Corporate and interpreter records may leak across tenants | Critical | Route guards and browser Supabase queries | RLS matrix, negative tests, and role-aware server functions |
| RISK-007 | Interpreter approval guard is not a security boundary | High | UI route guard reads profile role/status | RLS and protected operations for interpreter assignments |
| RISK-008 | Public anon configuration and RLS status are unknown | High | Anon-key client and no migration evidence | Inspect authorised project configuration and test both allowed/denied access |
| RISK-009 | PWA may imply unsupported offline features | Medium | Workbox navigation fallback configured | Document only assets/offline shell support until transactions/calls are verified |
| RISK-010 | Pricing in frontend may disagree with approved MOU pricing | Critical | Hard-coded per-minute and emergency values | Remove authoritative pricing assumptions and obtain approved price configuration |
| RISK-011 | Repository state contains uncommitted modifications | Medium | Git status | Preserve changes; work in an appropriately named branch and document diffs |
| RISK-012 | Frontend writes nonexistent profile balance and view-backed transactions | Critical | `profiles.wallet_balance` references and `transactions` inserts; migration lacks both as mutable objects | Replace browser mutations with an authorized ledger operation and read compatible projection |
| RISK-013 | Booking/call UI fields and statuses conflict with migration contract | Critical | Legacy `scheduled_time`, `duration`, `language`, `status: Completed/scheduled`, call feedback/interpreter_name fields | Align types/states and place transitions behind trusted operations |
| RISK-014 | Corporate frontend membership model conflicts with migration | High | Frontend profile `company_id/department/status` vs `company_memberships` | Resolve employees and tenant access through membership tables and active membership RLS |
| RISK-015 | Edge Function invoke has no repository implementation | High | `TranscriptViewer` invokes `generate-ai-summary`; no `supabase/functions/` implementation | Mark unresolved and do not claim AI processing or consent is implemented |
