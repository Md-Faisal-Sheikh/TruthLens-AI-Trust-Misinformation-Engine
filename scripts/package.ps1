$ErrorActionPreference = "Stop"

$root = Resolve-Path (Join-Path $PSScriptRoot "..")
$zip = Join-Path $root "truthlens-ai.zip"
$staging = Join-Path $root ".zip-staging"

if (Test-Path $zip) {
  Remove-Item -LiteralPath $zip -Force
}
if (Test-Path $staging) {
  Remove-Item -LiteralPath $staging -Recurse -Force
}

New-Item -ItemType Directory -Path $staging | Out-Null

$exclude = @("node_modules", "dist", "dist-server", ".git", ".zip-staging", "truthlens-ai.zip")
Get-ChildItem -LiteralPath $root -Force | Where-Object {
  $exclude -notcontains $_.Name
} | ForEach-Object {
  Copy-Item -LiteralPath $_.FullName -Destination $staging -Recurse -Force
}

Compress-Archive -Path (Join-Path $staging "*") -DestinationPath $zip -Force
Remove-Item -LiteralPath $staging -Recurse -Force

Write-Host "Created $zip"
