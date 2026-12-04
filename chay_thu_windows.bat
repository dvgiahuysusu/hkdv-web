@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Chua cai Node.js. Tai ban LTS 24 tai https://nodejs.org roi chay lai file nay. & pause & exit /b 1)
echo Dang chay may chu Hao Kiet Dai Viet... Dong cua so nay de tat.
start "" cmd /c "timeout /t 2 >nul & start http://localhost:8080"
node server.js
pause
