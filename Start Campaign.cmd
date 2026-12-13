@echo off
cd /d "%~dp0"
node -e "fetch('http://127.0.0.1:8792/status').catch(()=>process.exit(1))"
if errorlevel 1 start "Exile EDGE" /min node server.cjs
timeout /t 1 /nobreak >nul
start "" http://127.0.0.1:8792/
