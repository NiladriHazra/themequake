#!/bin/sh
set -eu
cd "$(dirname "$0")"
cargo build --release --target wasm32-unknown-unknown
cp target/wasm32-unknown-unknown/release/afterdark.wasm ../apps/web/src/lib/afterdark/motion.wasm
