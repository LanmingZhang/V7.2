@echo off
setlocal
cd /d "%~dp0"
if not exist "runtime\node.exe" goto incomplete
set "RETAIL_PORT=0"
set "URBAN_OPEN=1"
if /i "%~1"=="--no-browser" set "URBAN_OPEN=0"
echo Shanghai Demo80 - only for local course use
echo Keep this window open. Press Ctrl+C to stop.
"runtime\node.exe" "assistant\server.mjs"
if errorlevel 1 pause
exit /b
:incomplete
echo Please restore the complete local folder.
pause
exit /b 1
