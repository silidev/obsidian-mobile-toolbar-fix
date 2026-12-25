param(
  [switch]$SkipInstall
)

$ErrorActionPreference = "Stop"
$sourceDir = Split-Path -Parent $PSScriptRoot
$mirrorDir = "D:\helge\Prog\obsidian-mobile-toolbar-fix"

New-Item -ItemType Directory -Force -Path $mirrorDir | Out-Null

Write-Host "Mirroring $sourceDir -> $mirrorDir ..."
$robocopyArgs = @(
  $sourceDir,
  $mirrorDir,
  "/MIR",
  "/XD", ".git", "node_modules",
  "/XF", "main.js", "*.log",
  "/NFL", "/NDL", "/NJH", "/NJS", "/NP"
)
& robocopy @robocopyArgs | Out-Null
if ($LASTEXITCODE -ge 8) {
  throw "robocopy failed with exit code $LASTEXITCODE"
}

Push-Location $mirrorDir
try {
  if (-not $SkipInstall -and -not (Test-Path (Join-Path $mirrorDir "node_modules"))) {
    Write-Host "Running npm install on D: ..."
    npm install --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { throw "npm install failed" }
  }

  Write-Host "Typechecking..."
  npm run typecheck
  if ($LASTEXITCODE -ne 0) { throw "typecheck failed" }

  Write-Host "Running unit tests..."
  npm test
  if ($LASTEXITCODE -ne 0) { throw "tests failed" }

  Write-Host "Building production main.js..."
  npm run build
  if ($LASTEXITCODE -ne 0) { throw "build failed" }

  Copy-Item (Join-Path $mirrorDir "main.js") (Join-Path $sourceDir "main.js") -Force
  Write-Host "BUILD OK -> $(Join-Path $sourceDir 'main.js')"
} finally {
  Pop-Location
}
