#!/usr/bin/env python3
import os
import shutil
import subprocess
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
APPS_DIR = BASE_DIR / "apps"
MAIN_SITE_DIR = APPS_DIR / "main-site"
DIST_DIR = BASE_DIR / "dist"

# Список SPA-проектов для сборки
PROJECTS = [
    {
        "name": "ProjectPulse (Dashboard)",
        "dir": APPS_DIR / "dashboard",
        "build_cmd": "npm run build",
        "dist_out": APPS_DIR / "dashboard" / "dist",
        "target_subpath": "projects/pulse"
    },
    {
        "name": "CardCraft (Cards)",
        "dir": APPS_DIR / "cards",
        "build_cmd": "npm run build",
        "dist_out": APPS_DIR / "cards" / "dist",
        "target_subpath": "projects/cards"
    },
    {
        "name": "Tasks & Finance Planner",
        "dir": APPS_DIR / "tasksWeb",
        "build_cmd": "npm run build",
        "dist_out": APPS_DIR / "tasksWeb" / "dist",
        "target_subpath": "projects/tasks"
    },
    {
        "name": "Life Roadmap Planner",
        "dir": APPS_DIR / "roadMap",
        "build_cmd": "npm run build",
        "dist_out": APPS_DIR / "roadMap" / "dist",
        "target_subpath": "projects/roadmap"
    },
    {
        "name": "Demo Bistro (Restaurant Booking)",
        "dir": APPS_DIR / "bistro",
        "build_cmd": "VITE_DEMO_MODE=true npm run build",
        "dist_out": APPS_DIR / "bistro" / "dist",
        "target_subpath": "projects/bistro"
    },
]

def run_cmd(cmd, cwd):
    print(f"\n[EXEC] {cmd} в папке {cwd}")
    res = subprocess.run(cmd, shell=True, cwd=cwd)
    if res.returncode != 0:
        print(f"[ERROR] Ошибка выполнения команды: {cmd}")
        sys.exit(res.returncode)

def main():
    print("=" * 60)
    print("  СБОРКА ПОРТФОЛИО (APPS -> DIST)")
    print("=" * 60)

    # 1. Собираем подпроекты
    for proj in PROJECTS:
        if not proj["dir"].exists():
            print(f"[SKIP] Директория {proj['dir']} не найдена, пропускаем...")
            continue
        print(f"\n--- Компиляция: {proj['name']} ---")
        run_cmd(proj["build_cmd"], cwd=proj["dir"])

    # 2. Подготавливаем чистую папку dist/
    print(f"\n--- Формирование финального бандла в {DIST_DIR} ---")
    if DIST_DIR.exists():
        shutil.rmtree(DIST_DIR)
    DIST_DIR.mkdir(parents=True, exist_ok=True)

    # 3. Копируем основной сайт (без node_modules)
    def ignore_patterns(path, names):
        ignored = set()
        if "node_modules" in names:
            ignored.add("node_modules")
        if ".git" in names:
            ignored.add(".git")
        if ".idea" in names:
            ignored.add(".idea")
        if ".vscode" in names:
            ignored.add(".vscode")
        return ignored

    shutil.copytree(MAIN_SITE_DIR, DIST_DIR, dirs_exist_ok=True, ignore=ignore_patterns)

    # 4. Копируем собранные SPA-приложения в целевые папки внутри dist/
    for proj in PROJECTS:
        target_dir = DIST_DIR / proj["target_subpath"]
        if target_dir.exists():
            shutil.rmtree(target_dir)
        target_dir.parent.mkdir(parents=True, exist_ok=True)

        if proj["dist_out"].exists():
            shutil.copytree(proj["dist_out"], target_dir)
            print(f"[COPIED] {proj['name']} -> {target_dir}")
        else:
            print(f"[WARN] Папка dist для {proj['name']} не найдена!")

    print("\n" + "=" * 60)
    print(f"  ГОТОВО! Финальный сайт собран в: {DIST_DIR}")
    print("=" * 60)

if __name__ == "__main__":
    main()
