# Builds a Vercel-ready env file from local .env.local + .admin-auth
# Output: vercel-env-production.txt (gitignored)
# Usage: .\scripts\prepare-vercel-env.ps1

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $projectRoot ".env.local"
$adminFile = Join-Path $projectRoot ".admin-auth"
$output = Join-Path $projectRoot "vercel-env-production.txt"

if (-not (Test-Path $envFile)) {
  Write-Error ".env.local not found. Copy .env.local.example and fill in your values first."
}

function Read-EnvMap([string]$path) {
  $map = @{}
  Get-Content $path | ForEach-Object {
    $line = $_.Trim()
    if ($line -and -not $line.StartsWith("#") -and $line -match "^([^=]+)=(.*)$") {
      $map[$matches[1].Trim()] = $matches[2].Trim()
    }
  }
  return $map
}

$envMap = Read-EnvMap $envFile

if (Test-Path $adminFile) {
  $adminLines = Get-Content $adminFile | Where-Object { $_.Trim() }
  if ($adminLines.Count -ge 2) {
    $envMap["ADMIN_USERNAME"] = $adminLines[0].Trim()
    $envMap["ADMIN_PASSWORD_HASH"] = $adminLines[1].Trim()
  }
}

$envMap["NEXT_PUBLIC_SITE_URL"] = "https://kyzenairportservice.com"
$envMap["NEXTAUTH_URL"] = "https://kyzenairportservice.com"

$required = @(
  "RESEND_API_KEY",
  "COMPANY_EMAIL",
  "FROM_EMAIL",
  "QUOTE_FROM_EMAIL",
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "NEXTAUTH_URL",
  "NEXTAUTH_SECRET",
  "ADMIN_USERNAME",
  "ADMIN_PASSWORD_HASH"
)

$missing = $required | Where-Object { -not $envMap.ContainsKey($_) -or -not $envMap[$_] }
if ($missing.Count -gt 0) {
  Write-Warning "Missing values for: $($missing -join ', ')"
}

$lines = @(
  "# Kyzen Airport Service - Vercel Environment Variables",
  "# Paste each line into Vercel Project Settings > Environment Variables",
  ""
)

foreach ($key in $required) {
  $value = if ($envMap.ContainsKey($key)) { $envMap[$key] } else { "" }
  $lines += "$key=$value"
}

$lines | Set-Content -Path $output -Encoding UTF8

Write-Host ""
Write-Host "Vercel env file created:" -ForegroundColor Green
Write-Host "  $output" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next: open Vercel dashboard and add these variables for Production." -ForegroundColor Yellow
