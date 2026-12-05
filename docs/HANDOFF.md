# ACCESS Lingua — AI Agent Handoff

## Read first

1. `AI_CONTEXT.md`
2. `PROJECT_CHARTER.md`
3. `IMPLEMENTATION_STATE.md`
4. The task-specific requirement and architecture documents.
5. Only then inspect relevant source files.

## Current handoff

The project is in initial governance and discovery. The signed MOU is the contractual baseline. The existing application must be realigned through selective reuse, not blindly rewritten.

The current static inspection confirms a React 19/Vite 6 frontend using Supabase JS. The actual Supabase schema and policies have not been verified. Frontend table references must not be treated as schema evidence.

## Do not do yet

- Do not start broad feature redevelopment.
- Do not make destructive schema changes.
- Do not alter production data or configuration.
- Do not expose environment values or credentials.
- Do not invent business rules or third-party provider selections.
- Do not declare OPI complete based on a request form or placeholder UI.

## Next task

Review WP0/WP1 evidence only. If authorized, begin WP2 migration/security review in an isolated environment:
- Review migration definitions, grants, RLS, views, functions, triggers and Storage policies.
- Do not modify hosted Supabase or application source as part of this handoff.
- Record actual local or hosted evidence and update the security review documents.

## Handoff completion rule

At the end of each task, record task ID, requirement IDs, files changed, migrations, tests and observed results, unresolved risks, documentation updates and the exact next task.
