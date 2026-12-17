# Porteiro mínimo da entrega 1.3: só leitura. Sai com 0 se pode gerar, 1 se não.
# Regras: youtubeGen sem render (somente leitura), RAM livre >= 12 GB, ComfyUI vivo e fila vazia.
param([double]$MinRamGB = 12, [string]$Comfy = 'http://127.0.0.1:8188')
$motivos = @()
# youtubeGen: processos pesados ligados a ele (ffmpeg ou postgres cujo comando cita youtubeGen, ou qualquer ffmpeg fora do memesGen)
$procs = Get-CimInstance Win32_Process | Where-Object { $_.Name -match '^(ffmpeg|postgres)(\.exe)?$' }
foreach ($p in $procs) {
  if ($p.CommandLine -match 'memesGen') { continue }
  $motivos += "processo $($p.Name) (pid $($p.ProcessId)) em execução: pode ser o youtubeGen"
}
# ComfyUI: tentar 3 vezes (falha isolada não é servidor morto)
$st = $null
foreach ($i in 1..3) {
  try { $st = Invoke-RestMethod "$Comfy/system_stats" -TimeoutSec 5; break } catch { Start-Sleep -Seconds 2 }
}
if (-not $st) { $motivos += 'ComfyUI não responde (3 tentativas)' }
else {
  $livre = [math]::Round($st.system.ram_free / 1GB, 1)
  if ($livre -lt $MinRamGB) { $motivos += "RAM livre $livre GB abaixo de $MinRamGB GB" }
  try {
    $q = Invoke-RestMethod "$Comfy/queue" -TimeoutSec 5
    if (($q.queue_running.Count + $q.queue_pending.Count) -gt 0) { $motivos += 'fila do ComfyUI não está vazia' }
  } catch { $motivos += 'não consegui ler a fila do ComfyUI' }
}
if ($motivos.Count -eq 0) { "LIBERADO (RAM livre $livre GB)"; exit 0 }
"BLOQUEADO: " + ($motivos -join '; '); exit 1
