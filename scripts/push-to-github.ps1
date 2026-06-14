# Initialize git (if needed), commit, and push to GitHub.
# Usage: .\scripts\push-to-github.ps1 -RepoUrl "https://github.com/KULLANICI/kyzen-airport-service.git"
#
# Prerequisites:
#   - GitHub repo already created (empty, no README)
#   - Git credentials configured (GitHub token or SSH key)

param(
  [Parameter(Mandatory = $true)]
  [string]$RepoUrl,
  [string]$Branch = "main"
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

if (-not (Test-Path ".git")) {
  Write-Host "Initializing git repository..." -ForegroundColor Yellow
  git init -b $Branch
}

$status = git status --porcelain
if ($status) {
  Write-Host "Staging and committing changes..." -ForegroundColor Yellow
  git add .
  git commit -m "Prepare Kyzen Airport Service for production deployment."
} else {
  Write-Host "No changes to commit." -ForegroundColor Gray
}

$remotes = git remote
if ($remotes -contains "origin") {
  git remote set-url origin $RepoUrl
} else {
  git remote add origin $RepoUrl
}

Write-Host "Pushing to $RepoUrl ($Branch)..." -ForegroundColor Yellow
git push -u origin $Branch

Write-Host ""
Write-Host "GitHub push complete!" -ForegroundColor Green
Write-Host "Next: import the repo at https://vercel.com/new" -ForegroundColor Cyan
