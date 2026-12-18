# Acabamento (A7d)

`node scripts/acabamento.ts <projeto.json> <saida.mp4>` junta as tomadas num vídeo 1080x1920 (H.264 High, AAC 48 kHz, 48 fps por padrão) com legendas, cor uniforme, mixagem a -14 LUFS e o aviso de IA. Só usa a CPU (libx264, 4 threads). Todos os arquivos de mídia ficam dentro da pasta do projeto. Ao lado da saída sai um `.relatorio.json` com o que foi medido e decidido.

Exemplo: `node scripts/acabamento.ts projetos/natal/acabamento-exemplo.json cenas/a7/exemplo_a7d.mp4`

## Projeto (JSON)

```json
{
  "fps": 48,
  "aviso": { "ativo": true, "texto": "Feito com IA" },
  "tomadas": [
    { "id": "cena2", "arquivo": "cenas/a7/clipe.mp4", "fala": "cenas/a7/voz.wav",
      "legendas": [{ "inicio": 1.25, "fim": 2.75, "texto": "Cadê o Zeca?", "posicao": "baixo" }],
      "cor": { "gamma": 1.0, "saturacao": 1.0 }, "manterAudioFraco": false }
  ],
  "musica": { "arquivo": "musicas/trilha.wav", "volumeDb": 0, "inicio": 0 },
  "efeitos": [{ "tomada": "cena2", "arquivo": "musicas/sinos.wav", "inicio": 0.5, "volumeDb": -6 }]
}
```

Só `tomadas[].id` e `tomadas[].arquivo` são obrigatórios. Tempos de legenda e de efeito são contados do início da tomada; o da música, do início do vídeo. `posicao: "topo"` sobe a legenda quando o rosto está embaixo.

## Regras
- **Área segura:** legenda centrada, a 672 px do fundo (35%) e 150 px dos lados; aviso no canto de cima à esquerda, a 290 px do topo. O script não detecta rosto: confira os quadros.
- **Cor:** só um ajuste pequeno de gamma (0,93 a 1,07) para reduzir o salto de luz em cada corte: compara o último meio segundo de uma tomada com o primeiro da seguinte, corrige 70% e ignora diferença de até 3 níveis. A matriz de cor é fixada em bt709 tomada a tomada (sem marcação é tratada como bt709); sem isso a pele mudava de tom.
- **Som:** fala de cada tomada levada a cerca de -16 LUFS; música a -24 LUFS e abaixada durante a fala (cerca de 9 dB, voltando em 1 s); efeitos no nível do arquivo mais `volumeDb`; total a -14 LUFS com limitador (pico até -1 dBFS).
- **Faixa quase muda** (abaixo de -35 LUFS) fica de fora para não amplificar ruído, salvo `manterAudioFraco`. Sai no relatório.
- **Texto de legenda:** `\n` no JSON força a quebra de linha; `{ }` e `\` viram `( )` e `/`.

## Fonte e licença
Segoe UI Black (`C:/Windows/Fonts/seguibl.ttf`), que vem com o Windows. O [FAQ de fontes da Microsoft](https://learn.microsoft.com/typography/fonts/font-faq) permite usar as fontes do Windows para criar conteúdo, também comercial, salvo aplicativo licenciado só para uso doméstico ou estudantil, e não permite redistribuir o arquivo da fonte. O FAQ não cita vídeo com legenda queimada: **é leitura nossa, a confirmar antes de vender** (junto com a revisão jurídica da fase D). O arquivo da fonte é copiado para uma pasta temporária em `data/` e apagado no fim; nunca entra no Git. Outra fonte: `"fonte": { "arquivo": "...ttf", "nome": "..." }`.
