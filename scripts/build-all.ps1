$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

Write-Host ""
Write-Host "=== Running Lint (oxlint) ===" -ForegroundColor Cyan
npm run lint

Write-Host ""
Write-Host "=== Checking Backend Syntax ===" -ForegroundColor Cyan
node --check backend/server.mjs
Write-Host "backend/server.mjs syntax OK" -ForegroundColor Green

Write-Host ""
Write-Host "=== Building Frontend -> dist/ ===" -ForegroundColor Cyan
npm run build

Write-Host ""
Write-Host "All checks and production build succeeded!" -ForegroundColor Green
