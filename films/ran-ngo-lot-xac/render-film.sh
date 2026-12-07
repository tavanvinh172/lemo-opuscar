#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ ! -e node_modules ]; then ln -s ../../framework/lemo-animation/node_modules node_modules; fi
: "${LEMO006_BROWSER:?Set LEMO006_BROWSER to the Chromium headless shell}"
: "${LEMO006_FFMPEG:?Set LEMO006_FFMPEG to the full FFmpeg executable}"
render=../../framework/lemo-animation/tools/render-evidence.mjs
manifest=production-visual-r02.json
project_python="${LEMO006_PYTHON:-../../.venv/bin/python}"
out=out/r02
mkdir -p "$out"
"$project_python" mix-visual.py
node ../../framework/lemo-animation/tools/production-lock.mjs "$manifest" production-lock-visual-r02.json
anchors=$(node -p "require('./production-visual-r02.json').render.anchors.join(',')")
node "$render" film.jsx DoiMatMauSuong "$out/visual-locked" "$anchors" \
  --manifest="$manifest" --sheet=Poster --film=picture.mp4 --browser-executable="$LEMO006_BROWSER" --crf=18 --concurrency=4
range=$(node -p "let s=require('./cut.json').scenes[9];s.start+'-'+(s.end-1)")
shed=$(node -p "let s=require('./cut.json').scenes[9]; [0,.29,.38,.46,.53,.65,.81,.98].map(x=>Math.round(s.start+x*(s.end-s.start-1))).join(',')")
node "$render" film.jsx Clean "$out/ecdysis-final" "$shed" \
  --manifest="$manifest" --range="$range" --film=lot-xac-1x.mp4 --browser-executable="$LEMO006_BROWSER" --concurrency=2
node film-geometry.mjs "$manifest"
node check-interactions.mjs
"$project_python" export-film.py
"$project_python" make-review.py
