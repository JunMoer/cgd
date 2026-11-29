@echo off
cd /d "%~dp0"
echo ==========================================
echo   Publish to GitHub Pages + Aliyun ECS
echo ==========================================
echo.
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "%~dp0push-github.ps1"
echo.
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "%~dp0deploy-ecs.ps1"
echo.
pause
