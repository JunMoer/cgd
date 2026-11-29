# 把本地改动提交并推送到 GitHub（触发 Pages 自动构建）
# 用法：双击 push-github.bat，或 pwsh -File .\push-github.ps1 -Message "说明"
param([string]$Message)

$ErrorActionPreference = 'Stop'

$git  = 'C:\Users\程国栋\AppData\Local\DevTools\PortableGit\cmd\git.exe'
$root = $PSScriptRoot

if (-not (Test-Path $git)) { throw "找不到 git：$git" }

Push-Location $root
try {
    & $git add -A
    $changes = & $git status --porcelain
    if (-not $changes) {
        Write-Host '没有检测到改动，无需提交。' -ForegroundColor Yellow
        return
    }

    Write-Host '本次改动的文件：' -ForegroundColor Cyan
    $changes | ForEach-Object { Write-Host "  $_" }

    $msg = $Message
    if ([string]::IsNullOrWhiteSpace($msg)) {
        $msg = Read-Host '提交说明（直接回车使用默认）'
    }
    if ([string]::IsNullOrWhiteSpace($msg)) { $msg = '更新站点内容' }

    & $git commit -m $msg
    if ($LASTEXITCODE -ne 0) { throw '提交失败' }

    & $git push
    if ($LASTEXITCODE -ne 0) { throw '推送失败' }

    Write-Host ''
    Write-Host '已推送，GitHub Pages 会在 1-2 分钟内自动更新：' -ForegroundColor Green
    Write-Host '  https://junmoer.github.io/cgd/' -ForegroundColor Green
} finally {
    Pop-Location
}
