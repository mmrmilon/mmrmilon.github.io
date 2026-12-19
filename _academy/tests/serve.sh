#!/bin/sh
set -eu
export SITE_URL=http://127.0.0.1:3300 SUPABASE_URL=http://127.0.0.1:3301 SUPABASE_PUBLISHABLE_KEY=fixture
node tests/provider.mjs &
fixture=$!
trap 'kill "$fixture"' EXIT
node_modules/.bin/next start -H 127.0.0.1 -p 3300
