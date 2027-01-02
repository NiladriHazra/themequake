#!/bin/sh
# the hammer as it was next to the hammer as it is, on one page: sh tools/lab/serve.sh, then open http://localhost:5182
set -e
cd "$(dirname "$0")/../.."
out=tools/lab/out
lib=apps/web/static/themequake
rm -rf "$out" && mkdir -p "$out/was"
git archive 2e80420 "$lib" | tar x -C "$out/was"
ln -s "was/$lib" "$out/old"
ln -s "../../../$lib" "$out/new"
ln -s ../../../apps/web/static/fonts "$out/fonts"
cp tools/lab/hammer.html "$out/index.html"
exec python3 -m http.server "${1:-5182}" --bind 127.0.0.1 -d "$out"
