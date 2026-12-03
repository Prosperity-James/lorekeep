<#
  LOREKEEP - build and deploy to XAMPP (Windows PowerShell 5.1+)

    .\deploy-xampp.ps1                 # build, then copy to C:\xampp\htdocs\lorekeep
    .\deploy-xampp.ps1 -SkipBuild      # copy the existing dist\ + server\api\ only
    .\deploy-xampp.ps1 -Portfolio      # also refresh the static copy in the portfolio (offline mode)

  Result:  http://localhost/lorekeep/        (the app)
           http://localhost/lorekeep/api/    (the PHP API)

  The target folder is self-contained: upload it unchanged to cPanel (see README).
  config.local.php is copied only if it exists here, and never deleted from the target.
#>
param(
  [string]$Target = 'C:\xampp\htdocs\lorekeep',
  [string]$PortfolioTarget = (Join-Path $PSScriptRoot '..\..\phantom-artz\public\projects\lorekeep'),
  [switch]$SkipBuild,
  [switch]$Portfolio
)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

if (-not $SkipBuild) {
  # Node may be installed but not on this shell's PATH
  $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
  # Run through cmd so build warnings on stderr don't trip PowerShell 5.1's error handling
  cmd /c "npm run build 2>&1"
  if ($LASTEXITCODE -ne 0) { throw 'npm run build failed' }
}
if (-not (Test-Path 'dist\index.html')) { throw 'dist\index.html missing - run without -SkipBuild' }
if (-not (Test-Path 'server\api\catalog.json')) { throw 'server\api\catalog.json missing - run: npm run catalog' }

function Sync-Folder([string]$From, [string]$To, [string[]]$ExcludeDirs = @(), [string[]]$ExcludeFiles = @()) {
  New-Item -ItemType Directory -Force $To | Out-Null
  $rc = @($From, $To, '/MIR', '/NFL', '/NDL', '/NJH', '/NJS', '/NP', '/R:1', '/W:1')
  if ($ExcludeDirs.Count) { $rc += '/XD'; $rc += $ExcludeDirs }
  if ($ExcludeFiles.Count) { $rc += '/XF'; $rc += $ExcludeFiles }
  & robocopy @rc | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "robocopy failed ($LASTEXITCODE): $From -> $To" }
  $global:LASTEXITCODE = 0
}

# 1) The built app (keep the target's api\ folder out of the mirror)
Sync-Folder (Resolve-Path 'dist').Path $Target -ExcludeDirs @((Join-Path $Target 'api'))

# 2) The API (never mirror-delete the server's own config.local.php)
Sync-Folder (Resolve-Path 'server\api').Path (Join-Path $Target 'api') -ExcludeFiles @('config.local.php')
if (Test-Path 'server\api\config.local.php') {
  Copy-Item 'server\api\config.local.php' (Join-Path $Target 'api\config.local.php') -Force
} elseif (-not (Test-Path (Join-Path $Target 'api\config.local.php'))) {
  Write-Warning 'No config.local.php - copy api\config.example.php to api\config.local.php and fill it in.'
}
Write-Host "Deployed to $Target  ->  http://localhost/lorekeep/"

# 3) Optional: the portfolio's static copy (no PHP there: accounts show as offline)
if ($Portfolio) {
  $pt = [IO.Path]::GetFullPath($PortfolioTarget)
  if (Test-Path $pt) { Get-ChildItem $pt -Force | Remove-Item -Recurse -Force -Confirm:$false }
  Sync-Folder (Resolve-Path 'dist').Path $pt
  Write-Host "Refreshed portfolio copy at $pt"
}
