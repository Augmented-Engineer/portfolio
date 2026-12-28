#!/usr/bin/env bash

set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if [[ ! -d node_modules ]]; then
  echo "Устанавливаю зависимости..."
  npm install
fi

echo "Запускаю приложение: http://localhost:3000"
npm run dev
