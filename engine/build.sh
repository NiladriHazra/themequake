#!/bin/sh
# rustup target add wasm32-unknown-unknown, then sh engine/build.sh
set -eu
cd "$(dirname "$0")"
RUSTFLAGS="-C target-feature=+simd128,+bulk-memory" cargo build --release --target wasm32-unknown-unknown
out=../apps/web/static/themequake/core/core.wasm
cp target/wasm32-unknown-unknown/release/themequake.wasm $out
if command -v wasm-opt >/dev/null; then wasm-opt -O3 --enable-simd --enable-bulk-memory --enable-nontrapping-float-to-int --enable-sign-ext --enable-mutable-globals $out -o $out; fi
ls -l $out
