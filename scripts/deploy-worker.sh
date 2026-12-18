#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -f .env ]; then
  set -a
  . ./.env
  set +a
fi

export WRANGLER_LOG_PATH=".wrangler-logs"
npm run build
rm -f dist/_redirects
npx wrangler deploy
