@echo off
setlocal
cd /d "%~dp0" || exit /b 1
".\simulator.exe"
if errorlevel 1 pause
