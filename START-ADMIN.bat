@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 yoki undan yangi versiyasini o'rnating: https://nodejs.org/
  pause
  exit /b 1
)
echo Afsona Maktabi serveri ishga tushmoqda...
start "Afsona Maktabi server" /D "%~dp0" cmd /k node server.mjs
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:4173/admin"
echo Admin: http://127.0.0.1:4173/admin
echo Server oynasini yopmang. To'xtatish uchun server oynasida Ctrl+C bosing.
endlocal
