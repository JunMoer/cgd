@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo   发布到 GitHub Pages + 阿里云 ECS
echo ============================================
echo.
pwsh -NoProfile -ExecutionPolicy Bypass -File "%~dp0push-github.ps1"
if errorlevel 1 (
  echo.
  echo [警告] GitHub 推送失败，ECS 部署继续执行。
)
echo.
pwsh -NoProfile -ExecutionPolicy Bypass -File "%~dp0deploy-ecs.ps1"
echo.
pause
