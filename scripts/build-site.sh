#!/usr/bin/env bash
set -euo pipefail

project_dir="$(cd "$(dirname "$0")/.." && pwd)"
build_dir="$project_dir/dist"

rm -rf "$build_dir"
mkdir -p "$build_dir/client" "$build_dir/server"
cp "$project_dir"/{index.html,style.css,app.js,practice-logic.mjs,article-data.mjs,game-logic.mjs} "$build_dir/client/"
cp "$project_dir/worker.mjs" "$build_dir/server/index.js"
