#!/bin/sh
# Export Expo Web SPA (66-book JSON + sql.js WASM + Metro bundle) into public/m
set -eu

npm --prefix mobile run export:web
