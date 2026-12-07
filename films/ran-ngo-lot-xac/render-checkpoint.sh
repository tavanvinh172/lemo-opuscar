#!/bin/sh
set -eu
cd "$(dirname "$0")"
project="$PWD"
framework="$project/../../framework/lemo-animation"
out="$project/out/r01"
if [ ! -e node_modules ]; then
  ln -s ../../framework/lemo-animation/node_modules node_modules
fi
: "${LEMO006_BROWSER:?Set LEMO006_BROWSER to a Chromium headless-shell path}"
export LEMO006_BROWSER
mkdir -p "$out"
node "$framework/tools/production-lock.mjs" production.json production-lock.json
node render-boards.mjs "$out"
anchors=$(node -p "require('./production.json').render.anchors.join(',')")
node "$framework/tools/render-evidence.mjs" root.jsx Motion "$out" "$anchors" \
  --manifest=production.json --film=motion-preview.mp4 --browser-executable="$LEMO006_BROWSER" --concurrency=4
