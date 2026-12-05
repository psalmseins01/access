#!/bin/bash

# Configuration: Vite/Next ports
PORTS=(5173 5174 3000)
RUNNING_PORT=""

for PORT in "${PORTS[@]}"; do
  if lsof -i:$PORT -t >/dev/null; then
    RUNNING_PORT=$PORT
    break
  fi
done

if [ -n "$RUNNING_PORT" ]; then
  cat <<EOF
{
  "status": "running",
  "systemMessage": "✔ Dev server is already running on port $RUNNING_PORT"
}
EOF
else
  MESSAGE="The development server is not running. Please spin it up or check your configuration."
  cat <<EOF
{
  "status": "not_running",
  "systemMessage": "Dev server is not running.",
  "hookSpecificOutput": {
    "additionalContext": "$MESSAGE"
  }
}
EOF
fi

exit 0