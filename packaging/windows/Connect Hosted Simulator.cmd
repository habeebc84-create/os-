@echo off
setlocal
cd /d "%~dp0" || exit /b 1
".\simulator.exe" --allow-hosted
if errorlevel 1 pause
