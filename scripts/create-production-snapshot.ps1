# Creates a production snapshot zip (no node_modules, .next, or secrets).
# Usage: .\scripts\create-production-snapshot.ps1

$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$outputName = "kyzen-airport-service-production-$timestamp.zip"
$outputPath = Join-Path (Split-Path -Parent $projectRoot) $outputName

$excludePatterns = @(
  "node_modules",
  ".next",
  ".git",
  ".vercel",
  ".env.local",
  ".admin-auth",
  "*.zip"
)

Write-Host "Creating production snapshot..." -ForegroundColor Cyan
Write-Host "  Source: $projectRoot" -ForegroundColor Gray
Write-Host "  Output: $outputPath" -ForegroundColor Gray

$items = Get-ChildItem -Path $projectRoot -Force | Where-Object {
  $name = $_.Name
  -not ($excludePatterns | Where-Object { $name -like $_ })
}

if (Test-Path $outputPath) {
  Remove-Item $outputPath -Force
}

Compress-Archive -Path ($items | ForEach-Object { $_.FullName }) -DestinationPath $outputPath -CompressionLevel Optimal

Write-Host ""
Write-Host "Snapshot created: $outputPath" -ForegroundColor Green
Write-Host "Excluded: node_modules, .next, .git, .env.local, .admin-auth" -ForegroundColor Gray
