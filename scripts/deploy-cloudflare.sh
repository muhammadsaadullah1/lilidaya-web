#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -f .env ]; then
  set -a
  . ./.env
  set +a
fi

npm run build
cp scripts/_redirects dist/_redirects
npx wrangler pages deploy dist \
  --project-name="${CLOUDFLARE_PAGES_PROJECT:-lilidayaweb}" \
  --branch main \
  --commit-dirty=true
