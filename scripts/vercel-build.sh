#!/bin/sh
# Unified Vercel build script:
# 1. Install mobile/ dependencies for Expo Web static export
# 2. Export Expo Web SPA + 66-book Bible JSON + sql.js WASM into public/m
# 3. Run Next.js production build
set -eu

echo "📦 Installing mobile/ dependencies for Expo Web export..."
npm --prefix mobile ci --no-audit --no-fund

echo "📱 Exporting Expo Web app to public/m..."
sh scripts/build-mobile-web.sh

echo "▲ Building Next.js production app..."
npm run build
