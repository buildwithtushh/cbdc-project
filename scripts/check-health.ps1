$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

Write-Host "=== CBDC Studio Health Check ===" -ForegroundColor Cyan
Write-Host ("Node version : " + (node -v))
Write-Host ("NPM version  : " + (npm -v))
Write-Host ("Frontend src : " + (Test-Path "frontend/src/App.tsx"))
Write-Host ("Public PWA   : " + (Test-Path "frontend/public/manifest.webmanifest"))
Write-Host ("Backend API  : " + (Test-Path "backend/server.mjs"))
Write-Host ("Root .env    : " + (Test-Path ".env"))

if (Test-Path "dist/index.html") {
  Write-Host "dist/index.html: READY" -ForegroundColor Green
} else {
  Write-Host "dist/index.html: NOT BUILT YET (run scripts/build-all.ps1)" -ForegroundColor Yellow
}

npm run lint
node --check backend/server.mjs
Write-Host "Health check complete!" -ForegroundColor Green
