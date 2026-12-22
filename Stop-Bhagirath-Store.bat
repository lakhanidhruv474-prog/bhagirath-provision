@echo off
title Stop Bhagirath Provision Store
echo Stopping Bhagirath Provision Store server on port 4000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr /R /C:":4000 .*LISTENING"') do (
    taskkill /PID %%a /F >nul 2>&1
)
echo Done.
timeout /t 2 /nobreak >nul
