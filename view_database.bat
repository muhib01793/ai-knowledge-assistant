@echo off
title AI Knowledge Assistant - Prisma Database Studio
echo ========================================================
echo   Starting Prisma Database Studio UI...
echo ========================================================
echo.
cd /d "%~dp0backend\api"
call npx prisma studio
pause
