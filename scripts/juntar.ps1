# Junta cenas (MP4 com áudio) de uma pasta em um vídeo vertical 1080x1920 com som.
# Uso: juntar.ps1 -Cenas cenas\<meme> -Saida prontos\<meme>.mp4
param([Parameter(Mandatory)][string]$Cenas, [Parameter(Mandatory)][string]$Saida)
$ff = (Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\Gyan.FFmpeg*\ffmpeg-*\bin\ffmpeg.exe" | Select-Object -First 1).FullName
if (-not $ff) { $ff = (Get-Command ffmpeg -ErrorAction Stop).Source }
$arqs = Get-ChildItem $Cenas -Filter 'cena-*.mp4' | Sort-Object Name
if ($arqs.Count -eq 0) { throw "sem cenas em $Cenas" }
$args = @('-y'); foreach ($a in $arqs) { $args += @('-i', $a.FullName) }
$n = $arqs.Count; $f = ''
for ($i = 0; $i -lt $n; $i++) {
  $f += "[$i`:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=24[v$i];[$i`:a]aresample=44100,aformat=channel_layouts=stereo[a$i];"
}
for ($i = 0; $i -lt $n; $i++) { $f += "[v$i][a$i]" }
$f += "concat=n=${n}:v=1:a=1[v][a]"
$args += @('-filter_complex', $f, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', $Saida)
& $ff @args 2>&1 | Select-Object -Last 3
if ($LASTEXITCODE -ne 0) { throw 'ffmpeg falhou' }
"OK $Saida"
