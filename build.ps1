# Packs everything in src\ into the single playable index.html.
# Run it after editing anything in src\:  right-click > Run with PowerShell
$ErrorActionPreference = 'Stop'
$src = Join-Path $PSScriptRoot 'src'
$enc = New-Object Text.UTF8Encoding $false
$mime = @{ '.mp4' = 'video/mp4'; '.jpg' = 'image/jpeg'; '.png' = 'image/png'; '.woff2' = 'font/woff2' }

$html = [IO.File]::ReadAllText("$src\template.html", $enc)
$css = [IO.File]::ReadAllText("$src\style.css", $enc)
$three = [IO.File]::ReadAllText("$src\vendor\three.min.js", $enc)
$three = [regex]::Replace($three, 'console\.warn\(''Scripts "build/three\.js"[^)]*\)', 'void 0')
$js = (Get-ChildItem "$src\js\*.js" | Sort-Object Name | ForEach-Object {
  "// ---- $($_.Name) ----`n" + [IO.File]::ReadAllText($_.FullName, $enc)
}) -join "`n"

$html = $html.Replace('/*{{css}}*/', $css).Replace('/*{{three}}*/', $three).Replace('/*{{game}}*/', $js)
Get-ChildItem "$src\media" -File | ForEach-Object {
  $token = "{{data:$($_.Name)}}"
  if ($html.Contains($token)) {
    $uri = 'data:' + $mime[$_.Extension] + ';base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($_.FullName))
    $html = $html.Replace($token, $uri)
  }
}
$out = Join-Path $PSScriptRoot 'index.html'
[IO.File]::WriteAllText($out, $html, $enc)
"Built index.html ({0:N2} MB)" -f ((Get-Item $out).Length / 1MB)
