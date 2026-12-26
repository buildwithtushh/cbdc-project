$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

Write-Host "=== Pre-Deploy Safety Check ===" -ForegroundColor Cyan

# Ensure .env is NOT tracked in git
$trackedEnv = git ls-files .env backend/.env
if ($trackedEnv) {
  Write-Host "ERROR: .env is tracked in git! Remove it before pushing." -ForegroundColor Red
  exit 1
}
Write-Host ".env safety check passed (not tracked)." -ForegroundColor Green

npm run lint
node --check backend/server.mjs
npm run build

Write-Host ""
Write-Host "Git status:" -ForegroundColor Cyan
git status -s
Write-Host ""
Write-Host "Ready to commit and push to master (triggers Netlify build)." -ForegroundColor Green
