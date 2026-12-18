# Cobre os rostos de um quadro, no PC, antes de o quadro ir ao auditor. Mantém cabelo, corpo e cenário.
# Usa só o detector de rosto do Windows e o System.Drawing: nada é baixado nem enviado.
#
#   powershell -NoProfile -File scripts/cobrir-rostos.ps1 -Lista lista.json
# lista.json: [{ "entrada": "a.png", "saida": "a.jpg", "pessoas": 2, "ficticias": 0, "caixas": [[x,y,w,h]] }]
#   pessoas: quantas o pedido põe no quadro. ficticias (opcional): quantas delas não são gente real e podem ficar sem cobrir.
#   caixas (opcional): rostos marcados à mão, em pixels do original, para quando o detector não acha todos.
# Imprime um JSON por quadro. ok=false: a saída não é gravada e o quadro não segue.
param([Parameter(Mandatory)][string]$Lista, [int]$Largura = 720, [switch]$SoMedir)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime, System.Drawing
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.SoftwareBitmap, Windows.Graphics, ContentType = WindowsRuntime]
$null = [Windows.Media.FaceAnalysis.FaceDetector, Windows.Media.FaceAnalysis, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.IRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Wait-Op($op, [Type]$tipo) { $t = $asTask.MakeGenericMethod($tipo).Invoke($null, @($op)); $t.Wait(); $t.Result }
$detector = Wait-Op ([Windows.Media.FaceAnalysis.FaceDetector]::CreateAsync()) ([Windows.Media.FaceAnalysis.FaceDetector])

function Find-Rosto([string]$arq) {
  $f = Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($arq)) ([Windows.Storage.StorageFile])
  $s = Wait-Op ($f.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
  try {
    $d = Wait-Op ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($s)) ([Windows.Graphics.Imaging.BitmapDecoder])
    $b = Wait-Op ($d.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $g = [Windows.Graphics.Imaging.SoftwareBitmap]::Convert($b, [Windows.Graphics.Imaging.BitmapPixelFormat]::Gray8)
    $r = Wait-Op ($detector.DetectFacesAsync($g)) ([System.Collections.Generic.IList[Windows.Media.FaceAnalysis.DetectedFace]])
    foreach ($x in $r) { , @([int]$x.FaceBox.X, [int]$x.FaceBox.Y, [int]$x.FaceBox.Width, [int]$x.FaceBox.Height) }
  } finally { $s.Dispose() }
}
# Reduz a imagem; com caixas, pinta uma mancha lisa por cima de cada rosto
function Save-Copia([string]$de, [string]$para, [int]$larg, $caixas) {
  $img = [System.Drawing.Image]::FromFile($de)
  try {
    $e = [Math]::Min(1.0, [double]$larg / $img.Width); $w = [int]($img.Width * $e); $h = [int]($img.Height * $e)
    $bmp = New-Object System.Drawing.Bitmap $w, $h
    $g = [System.Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($img, 0, 0, $w, $h)
    $cor = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 128, 128, 128))
    foreach ($c in $caixas) {
      # A caixa vai da sobrancelha ao queixo. A folga cobre barba, óculos, nariz e boca de quem está de perfil (caixa estreita) e deixa o cabelo
      $cw = [Math]::Max($c[2] * 1.25, $c[3] * 0.9); $ch = $c[3] * 1.18; $cx = $c[0] + $c[2] / 2; $cy = $c[1] + $c[3] * 0.55
      $x = ($cx - $cw / 2) * $e; $y = ($cy - $ch / 2) * $e; $lw = $cw * $e; $lh = $ch * $e; $r = $lw * 0.8
      $p = New-Object System.Drawing.Drawing2D.GraphicsPath
      $p.AddArc([single]$x, [single]$y, [single]$r, [single]$r, 180, 90); $p.AddArc([single]($x + $lw - $r), [single]$y, [single]$r, [single]$r, 270, 90)
      $p.AddArc([single]($x + $lw - $r), [single]($y + $lh - $r), [single]$r, [single]$r, 0, 90); $p.AddArc([single]$x, [single]($y + $lh - $r), [single]$r, [single]$r, 90, 90)
      $p.CloseFigure(); $g.FillPath($cor, $p); $p.Dispose()
    }
    $g.Dispose(); $bmp.Save($para, [System.Drawing.Imaging.ImageFormat]::Jpeg); $bmp.Dispose()
  } finally { $img.Dispose() }
}

foreach ($q in (Get-Content -Raw -Encoding UTF8 $Lista | ConvertFrom-Json)) {
  $ent = (Resolve-Path $q.entrada).Path; $sai = [IO.Path]::GetFullPath([IO.Path]::Combine($PWD.Path, $q.saida))
  if (-not $SoMedir -and (Test-Path $sai)) { Remove-Item $sai -Confirm:$false }
  $img = [System.Drawing.Image]::FromFile($ent); $lw = $img.Width; $lh = $img.Height; $img.Dispose()
  $manual = @(); if ($q.PSObject.Properties['caixas']) { $manual = @($q.caixas) }
  # O detector muda de resposta com a escala: procura em três tamanhos e junta o que não se sobrepõe
  $cx = New-Object System.Collections.ArrayList; foreach ($m in $manual) { $null = $cx.Add(@($m)) }
  $tmp = [IO.Path]::Combine([IO.Path]::GetTempPath(), "auditor-$PID.jpg")
  foreach ($larg in 1440, 1080, 720) {
    if ($larg -gt $lw -and $larg -ne 1440) { continue }
    Save-Copia $ent $tmp $larg @(); $esc = [double]$lw / [Math]::Min($larg, $lw)
    foreach ($c in @(Find-Rosto $tmp)) {
      $n = @($c | ForEach-Object { [int]($_ * $esc) }); $mx = $n[0] + $n[2] / 2; $my = $n[1] + $n[3] / 2
      $novo = $true; foreach ($v in $cx) { if ([Math]::Abs($v[0] + $v[2] / 2 - $mx) -lt ($v[2] + $n[2]) / 3 -and [Math]::Abs($v[1] + $v[3] / 2 - $my) -lt ($v[3] + $n[3]) / 3) { $novo = $false } }
      if ($novo) { $null = $cx.Add($n) }
    }
  }
  $motivo = $null; $sobra = 0
  $fic = 0; if ($q.PSObject.Properties['ficticias']) { $fic = [int]$q.ficticias }
  $aviso = $null
  if ($cx.Count -gt $q.pessoas) { $aviso = "achei $($cx.Count) rosto(s) para $($q.pessoas) pessoa(s): cobri todos; pode haver um intruso" }
  if ($cx.Count + $fic -lt $q.pessoas) { $motivo = "achei $($cx.Count) rosto(s), o pedido tem $($q.pessoas)" }
  elseif (-not $SoMedir) {
    Save-Copia $ent $tmp $Largura $cx
    $sobra = @(Find-Rosto $tmp).Count
    if ($sobra) { $motivo = "ainda ha $sobra rosto(s) a mostra depois de cobrir" } else { $null = New-Item -ItemType Directory -Force (Split-Path $sai); Copy-Item $tmp $sai -Force }
  }
  if (Test-Path $tmp) { Remove-Item $tmp -Confirm:$false }
  [pscustomobject]@{ entrada = $q.entrada; saida = $q.saida; ok = ($null -eq $motivo); motivo = $motivo; aviso = $aviso; largura = $lw; altura = $lh; caixas = $cx.ToArray() } | ConvertTo-Json -Compress -Depth 5
}
