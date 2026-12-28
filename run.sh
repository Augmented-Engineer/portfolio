#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

PORT="${PORT:-8080}"

if [[ ! -f "$SCRIPT_DIR/dist/index.html" ]]; then
  echo "Собранная версия портфолио не найдена. Запускаю сборку..."
  python3 "$SCRIPT_DIR/build_portfolio.py"
fi

echo "Запускаю портфолио: http://localhost:${PORT}"
python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$SCRIPT_DIR/dist"
