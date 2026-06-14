# Upload all env vars from vercel-env-production.txt to Vercel via CLI.
# Usage:
#   1) npx.cmd vercel login
#   2) npx.cmd vercel link
#   3) powershell -ExecutionPolicy Bypass -File .\scripts\import-vercel-env.ps1

$ErrorActionPreference = "Continue"
$projectRoot = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $projectRoot "vercel-env-production.txt"

if (-not (Test-Path $envFile)) {
  Write-Host "vercel-env-production.txt not found. Running prepare script first..." -ForegroundColor Yellow
  powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot "prepare-vercel-env.ps1")
}

if (-not (Test-Path (Join-Path $projectRoot ".vercel\project.json"))) {
  Write-Error @"
Project is not linked to Vercel yet.

Run these commands first:
  cd $projectRoot
  npx.cmd vercel login
  npx.cmd vercel link

Then run this script again.
"@
}

Set-Location $projectRoot

$lines = Get-Content $envFile | Where-Object {
  $_.Trim() -and -not $_.Trim().StartsWith("#") -and $_ -match "^([^=]+)=(.*)$"
}

Write-Host ""
Write-Host "Uploading $($lines.Count) environment variables to Vercel (Production)..." -ForegroundColor Cyan
Write-Host ""

$success = 0
$failed = 0

foreach ($line in $lines) {
  if ($line -match "^([^=]+)=(.*)$") {
    $key = $matches[1].Trim()
    $value = $matches[2].Trim()

    if (-not $key -or -not $value) {
      Write-Warning "Skipping empty entry: $key"
      continue
    }

    Write-Host "  Adding $key..." -ForegroundColor Gray -NoNewline

    $output = $value | & npx.cmd vercel env add $key production --force 2>&1
    $exitCode = $LASTEXITCODE

    if ($exitCode -eq 0) {
      Write-Host " OK" -ForegroundColor Green
      $success++
    } else {
      Write-Host " FAILED" -ForegroundColor Red
      if ($output) {
        Write-Host "    $output" -ForegroundColor DarkRed
      }
      $failed++
    }
  }
}

Write-Host ""
Write-Host "Finished: $success added, $failed failed." -ForegroundColor $(if ($failed -eq 0) { "Green" } else { "Yellow" })
Write-Host ""
Write-Host "Redeploy to apply changes:" -ForegroundColor Cyan
Write-Host "  npx.cmd vercel --prod" -ForegroundColor White
Write-Host "  or Vercel Dashboard > Deployments > Redeploy" -ForegroundColor White
