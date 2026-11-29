@echo off
setlocal
cd /d "%~dp0app"

set "NODE_HOME=%LOCALAPPDATA%\Programs\nodejs"
if exist "%NODE_HOME%\npm.cmd" set "PATH=%NODE_HOME%;%PATH%"

if not exist "node_modules" (
  echo [setup] Installing dependencies...
  call npm.cmd install
  if errorlevel 1 (
    echo [error] npm install failed.
    pause
    exit /b 1
  )
)

powershell -NoProfile -Command "try { $r=Invoke-WebRequest -Uri 'http://127.0.0.1:5173/' -UseBasicParsing -TimeoutSec 2; if($r.StatusCode -eq 200){exit 0} } catch {}; exit 1"
if not errorlevel 1 (
  echo [dev] Server already running: http://127.0.0.1:5173/
  start "" "http://127.0.0.1:5173/"
  timeout /t 2 >nul
  exit /b 0
)

echo [dev] Starting Vite...
call npm.cmd run dev
echo.
echo [dev] Server stopped.
pause
