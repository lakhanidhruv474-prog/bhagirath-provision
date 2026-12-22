@echo off
title Bhagirath Provision Store
set "APP_DIR=%~dp0"
if "%APP_DIR:~-1%"=="\" set "APP_DIR=%APP_DIR:~0,-1%"
cd /d "%APP_DIR%"

set "NODE_EXE=C:\Program Files\nodejs\node.exe"
if not exist "%NODE_EXE%" set "NODE_EXE=node"

netstat -ano | findstr /R /C:":4000 .*LISTENING" >nul
if %errorlevel%==0 (
    echo Bhagirath Provision Store is already running in the background.
    start "" "http://localhost:4000"
    timeout /t 2 /nobreak >nul
    exit /b 0
)

echo Starting Bhagirath Provision Store in the background...
powershell -NoProfile -Command "Start-Process -FilePath '%NODE_EXE%' -ArgumentList 'server\index.js' -WorkingDirectory '%APP_DIR%' -WindowStyle Hidden"

timeout /t 2 /nobreak >nul
start "" "http://localhost:4000"
echo Website started! You can close this window safely.
timeout /t 2 /nobreak >nul
