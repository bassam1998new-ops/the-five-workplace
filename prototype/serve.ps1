# The Five Workplace prototype: serves this folder on this computer only (127.0.0.1) and opens the test hub.
# Close this window to stop. Run with -NoOpen to start the server without opening the browser.
param([switch]$NoOpen)
$root = [IO.Path]::GetFullPath((Split-Path -Parent $MyInvocation.MyCommand.Path)).TrimEnd('\') + '\'
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css'; '.json'='application/json'; '.jpg'='image/jpeg'; '.png'='image/png'; '.webp'='image/webp'; '.mp4'='video/mp4'; '.svg'='image/svg+xml' }
$l = $null; $port = 0
foreach ($try in 8765..8785) {
  $x = New-Object System.Net.HttpListener; $x.Prefixes.Add("http://127.0.0.1:$try/")
  try { $x.Start(); $l = $x; $port = $try; break } catch { $x.Close() }
}
if (-not $l) { Write-Host 'No free port between 8765 and 8785. Close other local servers and try again.'; Read-Host 'Press Enter to close'; exit 1 }
$url = "http://127.0.0.1:$port/project/Hub.dc.html"
Write-Host "Workplace prototype running at $url"
Write-Host 'Close this window to stop.'
if (-not $NoOpen) { Start-Process $url }
while ($l.IsListening) {
  try {
    $c = $l.GetContext()
    $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/'))
    if ($p -eq '') { $p = 'index.html' }
    $f = [IO.Path]::GetFullPath((Join-Path $root $p))
    if (-not $f.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -or -not (Test-Path -LiteralPath $f -PathType Leaf)) { $c.Response.StatusCode = 404; $c.Response.Close(); continue }
    $bytes = [IO.File]::ReadAllBytes($f)
    $ext = [IO.Path]::GetExtension($f).ToLower()
    if ($p.StartsWith('_blob/') -and $bytes.Length -ge 12) {
      $h = [Text.Encoding]::ASCII.GetString($bytes, 0, 12)
      if ($h.StartsWith('RIFF') -and $h.Substring(8) -eq 'WEBP') { $ext = '.webp' } elseif ($bytes[0] -eq 0xFF) { $ext = '.jpg' } elseif ($bytes[1] -eq 0x50) { $ext = '.png' } elseif ($h.StartsWith('<svg') -or $h.StartsWith('<?xml')) { $ext = '.svg' } else { $ext = '.mp4' }
    }
    if ($types.ContainsKey($ext)) { $c.Response.ContentType = $types[$ext] }
    $c.Response.Headers.Add('Cache-Control', 'no-cache')
    $c.Response.ContentLength64 = $bytes.Length
    $c.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    $c.Response.Close()
  } catch { try { $c.Response.Abort() } catch {} }
}
