@echo off
chcp 65001 >nul
title ProjectPulse Launcher

:: Переходим в папку со скриптом
cd /d "%~dp0"

echo ===================================================
echo           Запуск ProjectPulse Workspace
echo ===================================================
echo.

:: Проверка наличия Node.js
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ОШИБКА] Node.js не найден в системе PATH!
    echo Установите Node.js с официального сайта: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

:: Проверка наличия node_modules
if not exist "node_modules\" (
    echo [ИНФО] Папка node_modules не найдена. Устанавливаем зависимости...
    call npm install
    if %errorlevel% neq 0 (
        echo [ОШИБКА] Не удалось установить зависимости.
        pause
        exit /b 1
    )
)

echo [OK] Запуск Vite dev-сервера и открытие браузера...
echo.

:: Запуск dev-сервера с автоматическим открытием браузера
call npm run dev -- --open

pause
