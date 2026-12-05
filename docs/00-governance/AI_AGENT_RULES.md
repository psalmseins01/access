# AI Agent Rules

This repository follows the Master Prompt as the engineering governance source.

## Mandatory workflow

1. Inspect repository evidence before implementation.
2. Preserve existing work and verify facts.
3. Classify uncertain matters as CONFIRMED, PROPOSED, PENDING_CLIENT, PENDING_TECHNICAL_VALIDATION, or OUT_OF_SCOPE.
4. Use stable requirement identifiers and traceability when requirements are approved.
5. Do not make unapproved contractual or scope decisions.
6. Update implementation-state documentation after meaningful sessions.
7. Stop at an approval gate until authorisation is recorded.

## Canonical sources

- Canonical project knowledge lives in `docs/`.
- `IMPLEMENTATION_STATE.md` records implementation status.
- `HANDOFF.md` provides the cross-agent handoff.
- `AI_CONTEXT.md` provides a concise model-independent repository summary.
- Vendor-specific instruction files must adapt to, not replace, canonical documentation.

## Evidence rules

- Source code and verified database evidence take precedence over unsupported progress notes.
- Do not claim a Supabase object or RLS policy exists unless migration or authenticated project evidence confirms it.
- Do not expose secret values.
- Do not trust frontend-only checks or browser payment callbacks for security or financial outcomes.
