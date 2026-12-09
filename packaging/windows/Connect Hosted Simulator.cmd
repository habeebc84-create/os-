@echo off
setlocal
cd /d "%~dp0" || exit /b 1
if not exist "simulator.exe" (
    echo Extract all files from the Windows app ZIP and run this launcher from the extracted folder.
    pause
    exit /b 1
)
".\simulator.exe" --allow-hosted --open
set "result=%errorlevel%"
if not "%result%"=="0" pause
exit /b %result%
