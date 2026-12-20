@echo off
title ShardCord Installer
echo ========================================
echo   ShardCord Installer for Discord
echo ========================================
echo.
echo Closing running Discord processes...
taskkill /F /IM Discord.exe >nul 2>&1
timeout /t 2 /nobreak >nul
echo Installing ShardCord...
node "%~dp0installer\cli.js" install --chain
echo.
pause
