#!/bin/bash
# The crisp goblins drawn in Node by a small software painter: no build, no browser, no turn to wait for. Sheets into shots/gobs/.
# Usage: scripts/gob-soft.sh poses|deaths|far [--sorts=,bow,shield+plated] [--looks=halve,behead] [--times=0,.1,.2] [--way=front|rear|left] [--yaws=0,180] [--ppt=56] [--zoom=2] [--name=x]
cd "$(dirname "$0")/.." || exit 1
D=scripts/gobsoft B=$(mktemp -d)
node_modules/.bin/esbuild $D/main.ts --bundle --platform=node --format=cjs --outfile="$B/soft.cjs" "--define:import.meta.env={}" "--define:import.meta.glob=__glob" --banner:js="$(cat scripts/herosoft/stub.js)" --loader:.css=empty --loader:.png=dataurl --log-level=error && SOFT_DIR="$PWD/$D" node "$B/soft.cjs" "$@"
rm -r "$B"
