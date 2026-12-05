# ACCESS Lingua Copilot Remediation Pack

## Contents

- `MASTER_PROMPT_v1.1_REMEDIATION.md` — proposed new governing prompt for the next corrective engineering phase.
- `COPILOT_CHAT_START_DIRECTIVE.md` — exact instruction to paste into GitHub Copilot Chat to begin the work.

## How to introduce the new Master Prompt

**Do not immediately delete the existing `Master Prompt.md`.** Keep it as historical version 1.0 until the new prompt has been reviewed and accepted.

Recommended repository-root transition:

1. Add `MASTER_PROMPT_v1.1_REMEDIATION.md` to the root.
2. Move the old `Master Prompt.md` to `docs/00-governance/archive/MASTER_PROMPT_v1.0.md` (or retain its current name until the maintainer approves the move). Preserve its contents and Git history.
3. Update `docs/00-governance/AI_AGENT_RULES.md` and `AI_CONTEXT.md` to identify the approved active prompt as the governing prompt, and identify v1.0 as archived/superseded.
4. Ensure Copilot instructions or workspace rules point to the active prompt and canonical `docs/` sources; avoid maintaining conflicting duplicate instructions.
5. Commit the prompt transition as a separate, reviewable documentation-only change.
6. Paste `COPILOT_CHAT_START_DIRECTIVE.md` into Copilot Chat. The directive explicitly limits the first task to WP0 and WP1 and forbids code/migration edits.

The new prompt is a corrective-phase execution prompt, not a replacement for the MOU or a waiver of existing project governance. The MOU and approved client decisions remain authoritative.

## Important

Do not ask Copilot to perform all work packages in one run. Review each bounded deliverable, approve the next work package, and require tests and updated handoff notes before continuing.
