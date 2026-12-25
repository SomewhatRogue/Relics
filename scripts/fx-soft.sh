#!/bin/bash
# Effect strips drawn in Node, no browser: scripts/fx-soft.sh <scene...> [--tag=x]   (scenes: scripts/fxsoft/scenes.ts; pictures: shots/fxsoft/)
cd "$(dirname "$0")/.."; R=$PWD; mkdir -p shots/fxsoft; T=$(mktemp -d)
node_modules/.bin/esbuild scripts/fxsoft/stage.ts --bundle --platform=node --format=cjs --outfile="$T/fx.cjs" --alias:@="$R/src" "--define:import.meta.env={}" "--define:import.meta.glob=__glob" --banner:js="$(cat scripts/herosoft/stub.js)" --loader:.css=empty --loader:.png=dataurl --log-level=error && node "$T/fx.cjs" "$@"
rm -rf "$T"
