# ============================================================
# Kyzen Airport Service — One-Command Deploy Script (VPS)
# Usage: .\deploy.ps1
# Note: For Vercel, push to GitHub and import the repo instead.
# ============================================================

param(
  [string]$Server = "207.154.236.70",
  [string]$User = "root",
  [string]$RemotePath = "/var/www/kyzen",
  [string]$AppName = "kyzen",
  [switch]$IncludeEnv
)

$ErrorActionPreference = "Stop"
$env:PATH = $env:PATH + ";C:\Program Files\nodejs"

Write-Host ""
Write-Host "  KYZEN AIRPORT SERVICE — DEPLOY" -ForegroundColor Cyan
Write-Host "  Target: $User@$Server`:$RemotePath" -ForegroundColor Gray
Write-Host ""

# Step 1 — Build
Write-Host "[1/4] Building production bundle..." -ForegroundColor Yellow
npm run build
Write-Host "  Build complete." -ForegroundColor Green

# Step 2 — Upload files via SCP
Write-Host ""
Write-Host "[2/4] Uploading files to server..." -ForegroundColor Yellow

$files = @(
  ".next",
  "public",
  "package.json",
  "package-lock.json",
  "next.config.ts",
  "start.sh"
)

if ($IncludeEnv) {
  $files += ".env.local"
  Write-Host "  Including .env.local (ensure production URLs are set)." -ForegroundColor Yellow
} else {
  Write-Host "  Skipping .env.local — configure env vars on the server." -ForegroundColor DarkGray
}

foreach ($f in $files) {
  if (Test-Path $f) {
    Write-Host "  Uploading $f..." -ForegroundColor Gray
    scp -r $f "$User@${Server}:$RemotePath/"
  } else {
    Write-Host "  Skipping $f (not found)" -ForegroundColor DarkGray
  }
}

Write-Host "  Upload complete." -ForegroundColor Green

# Step 3 — Install production deps on server
Write-Host ""
Write-Host "[3/4] Installing dependencies on server..." -ForegroundColor Yellow

$remoteCmd = @"
  cd $RemotePath
  npm install --omit=dev --silent
"@

ssh "$User@$Server" $remoteCmd
Write-Host "  Dependencies installed." -ForegroundColor Green

# Step 4 — Restart app with PM2
Write-Host ""
Write-Host "[4/4] Restarting app with PM2..." -ForegroundColor Yellow

$restartCmd = @"
  cd $RemotePath
  chmod +x start.sh 2>/dev/null || true
  if pm2 list | grep -q '$AppName'; then
    pm2 restart $AppName
  else
    if [ -f start.sh ]; then
      pm2 start ./start.sh --name '$AppName'
    else
      pm2 start 'npm start' --name '$AppName'
    fi
    pm2 save
  fi
"@

ssh "$User@$Server" $restartCmd

Write-Host ""
Write-Host "  DEPLOY COMPLETE!" -ForegroundColor Green
Write-Host "  Site: https://kyzenairportservice.com" -ForegroundColor Cyan
Write-Host ""
