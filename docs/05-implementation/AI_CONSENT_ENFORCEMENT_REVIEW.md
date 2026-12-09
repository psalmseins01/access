# AI Consent Enforcement Review

**Scope:** Existing consent controls and missing AI-processing boundary.

## Ownership

`grant_ai_processing_consent(text)` is restricted to `authenticated` and uses `auth.uid()` for `user_id`.

## Timestamps

Grant timestamp is server-provided by table defaults. The revoke RPC does not accept a client timestamp and stores `revoked_at` as a server-side control.

## Audit

Consent insert/update/delete triggers create audit rows and audit rows are immutable. Direct browser INSERT is revoked.

## Unauthorized revocation

Direct insert denial passed in live SQL: browser-role INSERT into `audit_logs` was permission-denied, and cross-owner consent behavior was exercised in rollback-only mode. Owner grant/revoke passed. A second synthetic user could not see or revoke the owner's consent.

## Processing boundary

No AI provider or processing function exists. Revocation persisted in the database does not prevent processing because no processing operation is implemented. The existing transcript Edge Function call has no repository implementation.

## Conclusion

Consent grant/revoke/audit database controls pass selected local checks. Processing enforcement after revocation remains unimplemented and BLOCKED.
