@echo off
chcp 65001 >nul
title Building L Launcher
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js first: https://nodejs.org & pause & exit /b)
echo [1/3] Installing...
call npm install || (pause & exit /b)
echo [2/3] Building EXE...
call npm run build || (pause & exit /b)
echo [3/3] Done
echo.
echo.
echo dist\win-unpacked\L Launcher.exe is ready (portable folder). For the small installer use the GitHub workflow.
pause
