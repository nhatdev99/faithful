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

# 4. Skip Vercel build only when all changes are native-only / iOS-CI / mobile test files
#    (changes to web files OR mobile/src app code rebuild both Next.js and /m Expo Web).
if git diff --quiet "$BASE_SHA" HEAD -- . \
  ':(exclude)mobile/ios' \
  ':(exclude)mobile/android' \
  ':(exclude)mobile/src/__tests__' \
  ':(exclude).github/workflows/ios-unsigned-ipa.yml'; then
  echo "Skipping Vercel build: only native-only / iOS CI / mobile test files changed since $BASE_SHA."
  exit 0
else
  echo "Proceeding with Vercel build: detected web or Expo Web app changes since $BASE_SHA."
  exit 1
fi
