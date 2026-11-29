#!/usr/bin/env bash
# Sets the production ANTHROPIC_API_KEY Worker secret from the clipboard,
# without printing it. Copy the key (console.anthropic.com → API Keys,
# usually "sk-ant-api03-…"), then run:  scripts/setup-anthropic-key.sh
# Afterwards https://intro.sa/api/health shows "intent_extractor": true.
set -euo pipefail
cd "$(dirname "$0")/.."
KEY="$(pbpaste | tr -d '[:space:]')"
[[ "$KEY" == sk-ant-* ]] || { echo "✗ The clipboard doesn't hold an Anthropic key (it should start with sk-ant-). Copy it and rerun."; exit 1; }
[[ "$KEY" == sk-ant-api* ]] || echo "! This key doesn't start with sk-ant-api — server calls usually need an API key from console.anthropic.com. Setting it anyway."
npx cf workers secrets update ANTHROPIC_API_KEY --text "$KEY" --type secret_text >/dev/null
unset KEY
echo "✓ ANTHROPIC_API_KEY set. Check: curl -s https://intro.sa/api/health | grep -o '\"intent_extractor\":[a-z]*'"
