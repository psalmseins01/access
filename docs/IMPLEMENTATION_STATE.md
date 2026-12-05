# ACCESS Lingua — Implementation State

**Last updated:** 2026-12-03  
**State version:** 0.1  
**Current phase:** Phase 0 — Governance and repository baseline / Phase 1 — Preliminary discovery  
**Overall status:** Initial baseline established; audit incomplete.

## Completed

- Reviewed the signed MOU.
- Reopened the supplied `access.zip`.
- Inspected `package.json`.
- Inspected the default README.
- Inspected `src/App.jsx`.
- Inspected `src/lib/supabaseClient.js`.
- Enumerated the main source files.
- Identified frontend Supabase table references.
- Created initial model-independent Markdown documentation.

## Not yet verified

- Runtime build result.
- Lint result.
- Existing test result.
- Complete feature behaviour.
- Actual Supabase schema.
- RLS policies and role permissions.
- Database triggers, functions and migrations.
- Storage policies.
- Payment provider verification and webhooks.
- Wallet transaction integrity.
- Booking concurrency controls.
- Real provider-backed OPI calling.
- Video provider workflow.
- AI processing and consent controls.
- PWA installability.
- Production deployment configuration.

## Known initial observations

- Existing frontend: React 19/Vite 6/JavaScript.
- Supabase JS client is used directly by the frontend.
- Route guards exist for admin and interpreter routes.
- Temporary Supabase URL console logging exists.
- The package manifest does not declare test tooling.
- README is still the default Vite template.

## Open decisions

See `MOU_REQUIREMENTS.md` for the initial decision list. Highest priority:
1. OPI provider and call-routing architecture.
2. Approved booking questionnaire and emergency exceptions.
3. Wallet credit model and financial rules.
4. Subscription entitlements and pricing.
5. Payment gateway launch scope.
6. Video provider.
7. AI provider and consent/data-retention policy.
8. Email/notification provider.

## Next actions

1. Inspect Git status and preserve all uncommitted work.
2. Run build and lint in a controlled copy and record actual results.
3. Trace booking, wallet, payment, corporate and OPI source workflows.
4. Inspect authorised Supabase schema and security configuration.
5. Produce detailed current-state audit and MOU traceability matrix.
6. Classify existing features with evidence.
7. Stop for review before substantial redevelopment.

## Release/approval status

- Phase 0: Initial documentation started; baseline controls need repository-level validation.
- Phase 1: Preliminary static inspection completed; full audit pending.
- Phase 2 onwards: Not started.
