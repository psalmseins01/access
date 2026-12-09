# ACCESS Lingua Engineering Documentation

This directory is the model-independent engineering knowledge base for the ACCESS Lingua redevelopment.

It provides the authoritative documentation entry point for human engineers, GitHub Copilot and other AI-assisted development tools.

## Authority and precedence

Project decisions and implementation must follow this order of authority:

1. Signed ACCESS Lingua Software Development MOU.
2. Written client approvals, clarifications and change requests.
3. Approved product requirements, business rules and reference materials.
4. Approved architecture decisions and technical specifications.
5. Verified implementation and test evidence.

The existing source code is an implementation asset, not the requirements authority.

Where existing implementation conflicts with approved requirements, document the discrepancy and obtain the necessary approval before changing scope.

## Active AI engineering instructions

The active project-wide AI engineering instructions are maintained in:

- `../MASTER_PROMPT_v1.1_REMEDIATION.md` — remediation Master Prompt. Its own header says proposed/pending human review; it must not supersede MOU or approved decisions until formally adopted.
- `AI_CONTEXT.md` — concise project context and entry point for AI coding agents.
- `AI_AGENT_RULES.md` — operational rules and constraints for AI-assisted development.

The previous `Master Prompt.md` is retained as a historical reference and must not be treated as the active instruction.

## Core project documents

| Document | Purpose |
|---|---|
| `00-governance/PROJECT_CHARTER.md` | Project objectives, scope boundaries and engineering principles. |
| `01-requirements/MOU_REQUIREMENTS.md` | Initial MOU-derived requirements inventory. |
| `02-discovery/CURRENT_STATE_AUDIT.md` | Evidence-based observations about the supplied codebase. |
| `02-discovery/FEATURE_INVENTORY.md` | Current application feature and page inventory. |
| `02-discovery/RISK_REGISTER.md` | Open risks and required controls. |
| `05-implementation/IMPLEMENTATION_STATE.md` | Current implementation phase, completed work and next actions. |
| `05-implementation/HANDOFF.md` | Cross-agent continuity instructions and current handoff. |
| `01-requirements/REQUIREMENTS_TRACEABILITY_MATRIX.md` | Traceability between approved requirements and implementation evidence. |
| `05-implementation/WP2_1_SECURITY_ACCEPTANCE_REPORT.md` | WP2.1 residual validation and acceptance evidence. |

## Engineering governance

All implementation work must follow the active Master Prompt and approved work-package sequence.

The following rules are mandatory:

- Preserve existing working code and undocumented user modifications.
- Do not silently discard, rewrite or replace existing implementation.
- Do not represent assumptions as verified facts.
- Do not declare a feature complete based solely on its user interface or mock implementation.
- Do not modify hosted Supabase resources without explicit authorization.
- Do not expose credentials, secrets, tokens or private keys.
- Do not introduce new product features outside approved requirements.
- Validate database changes, RLS policies and trusted backend operations before integrating dependent frontend workflows.
- Record important architectural decisions in Architecture Decision Records (ADRs).
- Update implementation-state and traceability documentation when verified project facts change.

## AI-assisted development workflow

Development follows an evidence-based, approval-controlled process:

1. Inspect the existing implementation and establish a safe baseline.
2. Reconcile the implementation with approved requirements and architecture.
3. Document discrepancies, risks and unresolved decisions.
4. Obtain review and authorization for the next work package.
5. Implement only the approved scope.
6. Execute relevant tests and security checks.
7. Record verified outcomes and update project documentation.
8. Obtain approval before proceeding to the next work package.

AI agents must stop at designated approval gates. They must not independently authorize subsequent work packages or production deployment.

## Documentation standards

- Keep canonical project documentation in Markdown.
- Use stable requirement and decision identifiers.
- Record implementation evidence with relevant file paths, database objects and test results.
- Clearly distinguish implemented, partially implemented, planned, blocked and unverified functionality.
- Update this README whenever the documentation structure or active engineering instructions change.
- Preserve historical prompts, audit reports and important project decisions for traceability.

## Security and confidentiality

Never store secrets, credentials, access tokens, service-role keys, payment-provider secret keys or private keys in this documentation.

Use `.env.example` for placeholder configuration values. Keep actual environment files out of version control and shared project archives.

All security-sensitive operations must be enforced by trusted backend services and database authorization policies, not by frontend checks alone.