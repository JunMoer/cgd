@echo off
setlocal
set "NODE_HOME=%LOCALAPPDATA%\Programs\nodejs"
if exist "%NODE_HOME%\npm.cmd" set "PATH=%NODE_HOME%;%PATH%"
cd /d "%~dp0"
call npm.cmd run dev
