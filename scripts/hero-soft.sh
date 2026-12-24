#!/bin/bash
# A hero's sheet drawn in Node by a small software painter: no build, no browser, no turn to wait for. The shapes and colours are the
# game's; the outline and the light are near, not exact, so judge the last pictures with hero-sheet.cjs or the real page.
# Usage: scripts/hero-soft.sh poses:wand [--tag=a]   (sheets as scripts/heromoves.cjs names them; pictures into shots/soft/)
cd "$(dirname "$0")/.." || exit 1
D=scripts/herosoft B=$(mktemp -d)
node_modules/.bin/esbuild $D/soft.ts --bundle --platform=node --format=cjs --outfile="$B/soft.cjs" "--define:import.meta.env={}" "--define:import.meta.glob=__glob" --banner:js="$(cat $D/stub.js)" --loader:.css=empty --loader:.png=dataurl --log-level=error && SOFT_DIR="$PWD/$D" node "$B/soft.cjs" "$@"
rm -r "$B"
