param(
  [switch]$WithBackend
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

Write-Host ""
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "  CBDC (e-Rupee) Studio - Dev Launcher" -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan

if (-not (Test-Path "node_modules")) {
  Write-Host "[1/2] Installing dependencies..." -ForegroundColor Yellow
  npm install
}

if (-not (Test-Path ".env")) {
  Write-Host "[Note] No root .env found. Copy .env.example to .env to enable live Gemini AI and real voice." -ForegroundColor Yellow
}

if ($WithBackend) {
  Write-Host "[Backend] Starting Node API server on http://localhost:8787 ..." -ForegroundColor Green
  Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$ProjectRoot'; npm run backend"
}

Write-Host "[Frontend] Starting Vite dev server (frontend/) ..." -ForegroundColor Green
npm run dev
