# Extrai o último quadro de um vídeo como PNG (primeiro quadro da próxima cena).
param([Parameter(Mandatory)][string]$Video, [Parameter(Mandatory)][string]$Saida)
$ff = (Get-ChildItem "$env:LOCALAPPDATA\Microsoft\WinGet\Packages\Gyan.FFmpeg*\ffmpeg-*\bin\ffmpeg.exe" | Select-Object -First 1).FullName
& $ff -y -sseof -0.2 -i $Video -frames:v 1 -update 1 $Saida 2>&1 | Out-Null
if (-not (Test-Path $Saida)) { throw 'não extraiu o quadro' }; "OK $Saida"
