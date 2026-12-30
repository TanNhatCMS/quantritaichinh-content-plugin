#!/bin/sh
# Launcher đa nền tảng: ưu tiên Python 3, không có thì dùng Node.js 18+.
DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
if command -v python3 >/dev/null 2>&1; then
  exec python3 "$DIR/site_inventory.py" "$@"
elif command -v py >/dev/null 2>&1; then
  exec py -3 "$DIR/site_inventory.py" "$@"
elif command -v node >/dev/null 2>&1; then
  exec node "$DIR/site_inventory.mjs" "$@"
else
  echo "Cần Python 3 hoặc Node.js 18+ để chạy site_inventory" >&2
  exit 127
fi
