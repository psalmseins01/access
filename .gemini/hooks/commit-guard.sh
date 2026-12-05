#!/bin/bash

# Read the tool input / command passed by gemini-cli
# The tool payload is typically passed via stdin or environment depending on the hook trigger.
# We capture any git commit or git push commands.

INPUT_COMMAND="${1:-}"

# If no argument, read from stdin if available
if [ -z "$INPUT_COMMAND" ] && [ ! -t 0 ]; then
  INPUT_COMMAND=$(cat)
fi

# Check if the command involves committing code
if echo "$INPUT_COMMAND" | grep -Eq "git\s+commit"; then
  
  # 1. Check for staged files containing potential secrets (e.g., service role keys, passwords)
  STAGED_FILES=$(git diff --cached --name-only --diff-filter=ACM)
  
  for FILE in $STAGED_FILES; do
    # Skip checking lock files or binaries
    if [[ "$FILE" =~ \.(lock|png|jpg|svg|ico|pdf)$ ]]; then
      continue
    }

    # Search for exposed keys/secrets in staged changes
    if git diff --cached "$FILE" | grep -Eq "SUPABASE_SERVICE_ROLE_KEY|password\s*=|secret\s*="; then
      cat <<EOF
{
  "status": "blocked",
  "systemMessage": "⛔ Commit Blocked: Potential secret or service role key detected in staged file: $FILE",
  "hookSpecificOutput": {
    "additionalContext": "Security violation caught by commit-guard.sh. Remove hardcoded keys or service role secrets before committing."
  }
}
EOF
      exit 0
    fi
  done

  # 2. Check for leftover console.logs or debugging statements in TypeScript/JavaScript files
  DEBUG_FOUND=false
  for FILE in $STAGED_FILES; do
    if [[ "$FILE" =~ \.(ts|tsx|js|jsx)$ ]]; then
      if git diff --cached "$FILE" | grep -Eq "^\+\s*console\.log"; then
        DEBUG_FOUND=true
        break
      fi
    fi
  done

  if [ "$DEBUG_FOUND" = true ]; then
    cat <<EOF
{
  "status": "warning",
  "systemMessage": "⚠️ Warning: Staged changes contain 'console.log' statements.",
  "hookSpecificOutput": {
    "additionalContext": "Review your code for leftover debugging statements before finalizing production deployment."
  }
}
EOF
  fi

fi

# Allow command execution to proceed normally if checks pass
exit 0