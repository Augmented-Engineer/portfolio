#!/bin/bash
PROJECT_DIR="$HOME/Documents/Web_Dev/DashBoardProjects"

cd "$PROJECT_DIR" || exit 1

# Запуск Vite в фоновом режиме
npm run dev -- --open &
SERVER_PID=$!

# Ожидание сигнала завершения при закрытии
wait $SERVER_PID
