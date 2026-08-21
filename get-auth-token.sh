#!/usr/bin/env bash
# Registers (idempotently) and logs in a fixed eval user for the RealWorld /
# Conduit API, returning the JWT for use as SKYRAMP_TEST_TOKEN.
#
# Auth model: express-jwt (src/app/routes/auth/auth.ts) accepts BOTH
# "Authorization: Token <jwt>" (the RealWorld spec convention) and
# "Authorization: Bearer <jwt>". workspace.yml uses authType: bearer, so the
# executor sends the latter — no special header wiring needed.
#
# Registration is best-effort/idempotent: a fresh DB (the normal case — each
# scenario run gets `docker compose down --volumes` first) registers cleanly;
# a reused DB gets a 422 "already exists" here, which is fine since the
# login call right after is the actual source of the token.
set -euo pipefail

BASE="${REALWORLD_BASE_URL:-http://localhost:3000}/api"
EMAIL="skyramp-eval@example.com"
USERNAME="skyramp-eval"
PASSWORD="skyramp-eval-pw123"

deadline=$(( $(date +%s) + 300 ))
until curl -sf "${BASE%/api}/" >/dev/null 2>&1; do
  if [[ $(date +%s) -ge $deadline ]]; then
    echo "ERROR: RealWorld API health check (GET /) timed out after 300s" >&2
    exit 1
  fi
  sleep 5
done

curl -sf -X POST "$BASE/users" \
  -H 'Content-Type: application/json' \
  -d "{\"user\":{\"username\":\"$USERNAME\",\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}}" \
  >/dev/null 2>&1 || true

LOGIN_BODY=$(curl -sf -X POST "$BASE/users/login" \
  -H 'Content-Type: application/json' \
  -d "{\"user\":{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}}")

TOKEN=$(node -e "
  let d='';
  process.stdin.on('data', c => d += c);
  process.stdin.on('end', () => {
    const t = JSON.parse(d)?.user?.token;
    if (!t) { process.stderr.write('ERROR: login response missing user.token: ' + d + '\n'); process.exit(1); }
    process.stdout.write(t);
  });
" <<<"$LOGIN_BODY")

echo "$TOKEN"
