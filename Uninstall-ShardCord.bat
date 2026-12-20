@echo off
title ShardCord Uninstaller
echo ========================================
echo   ShardCord Uninstaller for Discord
echo ========================================
echo.
echo Closing running Discord processes...
taskkill /F /IM Discord.exe >nul 2>&1
timeout /t 2 /nobreak >nul
echo Restoring original Discord...
node "%~dp0installer\cli.js" uninstall
echo.
pause
