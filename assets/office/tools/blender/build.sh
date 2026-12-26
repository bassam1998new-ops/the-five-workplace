#!/usr/bin/env bash
# Builds every item and exports it. BLENDER names the Blender program.
set -euo pipefail
cd "$(dirname "$0")/../.."
run() { "$BLENDER" --background --factory-startup --disable-autoexec --python-exit-code 1 --python "$@"; }
for script in tools/blender/items/*.py; do
  run "$script" -- --out "src/kit/$(basename "$script" .py).blend"
done
run tools/blender/export_kit.py -- --in src/kit --out src/export
