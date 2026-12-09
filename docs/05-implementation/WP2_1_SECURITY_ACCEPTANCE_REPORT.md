# WP2.1 Security Acceptance Report

**Date:** 2026-12-07
**Authorization:** Residual security validation and documentation reconciliation only
**Target:** Isolated local project `access-wp2-validation`
**Hosted contact:** None

## Git baseline

- Branch: `main`
- Revision: `d1ef053c0f396f9fa871e801b8330ad135719fed`
- Working tree initially had multiple pre-existing documentation/generated-file modifications plus five untracked WP2.1 reports. No source implementation or migration file was modified for WP2.1.

## Environment

The live database container and Docker volume use `access-wp2-validation` names and labels. Original `*_access` volumes remain present and distinct. PostgreSQL 17.6 is healthy; REST, Auth and most supporting services are running. Storage is running and reported `healthy` on final Docker inspection. Migration history contains `20261203155900`, `20261206120000` and `20261206130000`.

Both remediation repository files match isolated copies by SHA-256. No hosted URL or credentials were used.

## Executed results

| ID | Operation | Outcome |
|---|---|---|
| INT-01/INT-06 | Provider event duplicate | PASS: unique provider/event constraint rejected duplicate |
| INT-02 | Ledger idempotency duplicate | PASS: duplicate key rejected |
| INT-03/INT-04/INT-08 | Refund/adjustment projections | PASS: 100.00 company and 35.00 personal USD synthetic projections match independent sums |
| INT-05/INT-07 | Ledger update/delete | PASS: update denied by immutable-row trigger; delete remained PARTIAL/NOT RETESTED |
| FLOW-03 | Booking overlap | PASS: exclusion constraint rejected overlap; browser insert privilege denied |
| SEC-06 | Cross-company isolation | PASS: ordinary member saw zero foreign company rows |
| SEC-11 | Review moderation | PASS: ordinary update affected zero rows; browser direct review INSERT was denied for lack of table privilege |
| SEC-13 | Effective TRUNCATE | PARTIAL PASS/FAIL: public clear for browser roles; platform Storage remains privileged |
| WALLET-01 | Ledger idempotency/entries | PASS: duplicate idempotency key rejected; credits, debit, adjustments and refunds reconciled |
| CONSENT-01 | Consent ownership/revoke | PASS: owner grant/revoke and cross-owner isolation exercised in rollback-only mode |
| AUDIT-01 | Browser audit insert | PASS negative: direct authenticated INSERT denied |
| DIR-01 | Public interpreter directory | PASS: approved synthetic interpreter returned only through the public view; PII beyond the view contract was not exposed |
| AUX-01/AUX-08 | Public directory | PASS: synthetic approved interpreter visible; PII absent |
| AUX-04 | Consent grant/revoke | PASS database control; cross-owner revoke blocked |
| AUX-05 | Audit behavior | PARTIAL: selected prior audit evidence; full privileged transition matrix incomplete |

## Storage

DB-019 remains unresolved on platform-owned `storage.objects`. Evidence is in `STORAGE_SECURITY_VALIDATION.md`. No destructive operation or platform privilege change was made.

## Remaining risks

- Authenticated Storage API reachability and platform ACL.
- Trusted payment event processor.
- Booking browser operations and trusted transitions.
- AI processing enforcement.
- Full audit and cross-table corporate matrix.
- Corporate frontend/schema mismatch.

## Unresolved decisions

- Formal active status of `MASTER_PROMPT_v1.1_REMEDIATION.md`.
- Platform Storage ACL remediation.
- Approved AI provider and consent processing policy.
- Payment/calling/booking providers and trusted operations.
- Hosted deployment or future work-package authorization.

## Recommended next work

Independent engineering review only. No WP3, migration, application implementation or hosted deployment is authorized.
