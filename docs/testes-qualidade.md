# Roteiro de testes de qualidade (do mais barato ao mais caro)

Regra: uma geração por vez, só com o porteiro LIBERADO (`powershell -File scripts/porteiro.ps1`), `/free` ao fim de cada rodada. Tempos de vídeo abaixo são estimativas [inferência]; só o clipe de 5 s foi medido (mediana 6 min 42 s, `docs/viabilidade.md` 3.1). Decodificador de vídeo: o padrão (o leve foi reprovado).

## Etapa 1 — imagem inicial (minutos, pouca RAM)
Objetivo: aprovar o personagem antes de animar. Gere só a imagem (modelo de imagem local, sem vídeo), 4 a 6 variações do mesmo personagem original, em 9:16.
- Aprova se: rosto/traços iguais entre as variações, sem mãos ou texto estranhos, fundo limpo.
- Reprova: refazer o texto da imagem; não gaste vídeo.

## Etapa 2 — rascunho de movimento (clipe curto)
Uma imagem aprovada, 3 s, 0,30 MP, `prompt_enhance` desligado, 1 ação por clipe.
- Compare 2 textos: ação simples ("vira a cabeça") contra ação composta. Mesma seed, só o texto muda.
- Aprova se: o rosto não deforma e o movimento é o pedido.

## Etapa 3 — seeds
Texto aprovado, 3 a 4 seeds diferentes, 3 s. Anote qual seed dá melhor rosto. Seed boa vira padrão da cena.

## Etapa 4 — som
No clipe aprovado, mude só a parte de som do texto (ambiente, fala curta). Conferir: o som toca, bate com a cena, sem ruído estranho.

## Etapa 5 — continuidade entre cenas
2 cenas de 5 s: a cena 2 parte do último quadro da 1 (`scripts/ultimo-quadro.ps1`). Conferir se o personagem se mantém e se há "salto" no corte.

## Etapa 6 — resolução final
Só com tudo aprovado: refazer a melhor cena em resolução maior (acima de 0,30 MP) para ver se vale o tempo extra. Medir tempo e RAM mínima antes de adotar.

## Como registrar
Uma linha por teste: data, etapa, texto, seed, duração, tempo, nota (0 a 5 no rosto, movimento, som). Guardar em `docs/testes-qualidade.md` abaixo, não commitar mídia.

| Data | Etapa | Texto/seed | Tempo | Rosto | Movimento | Som | Observação |
|---|---|---|---|---|---|---|---|
