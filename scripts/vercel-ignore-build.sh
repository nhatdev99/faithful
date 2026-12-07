#!/bin/sh
# Vercel Ignored Build Step for Faithful — Trung Tin
# Vercel convention:
#   exit 0 -> Skip build ("Canceled by Ignored Build Step")
#   exit 1 -> Proceed with build

set -eu

BASE_SHA="${VERCEL_GIT_PREVIOUS_SHA:-}"

# 1. Initial branch deployment or trigger without a previous SHA -> always build.
if [ -z "$BASE_SHA" ]; then
  echo "Proceeding with Vercel build: VERCEL_GIT_PREVIOUS_SHA is empty."
  exit 1
fi

# 2. Manual redeploy of the exact same commit -> always build.
CURRENT_SHA="$(git rev-parse HEAD 2>/dev/null || true)"
if [ -z "$CURRENT_SHA" ] || [ "$BASE_SHA" = "$CURRENT_SHA" ]; then
  echo "Proceeding with Vercel build: redeploying commit ${CURRENT_SHA:-unknown}."
  exit 1
fi

# 3. Shallow clone guard (Vercel clones with --depth=10): if base SHA is missing -> build safely.
if ! git cat-file -e "${BASE_SHA}^{commit}" 2>/dev/null; then
  echo "Proceeding with Vercel build: previous SHA ($BASE_SHA) not present in clone history."
  exit 1
fi

# 4. Skip build only when zero files outside mobile/ changed since last successful deployment.
if git diff --quiet "$BASE_SHA" HEAD -- . ':(exclude)mobile'; then
  echo "Skipping Vercel build: only files inside mobile/ changed since $BASE_SHA."
  exit 0
else
  echo "Proceeding with Vercel build: changes detected outside mobile/ since $BASE_SHA."
  exit 1
fi
