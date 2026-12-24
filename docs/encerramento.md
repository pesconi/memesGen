# Encerramento do memesGen (2026-12-23)

Palavras do usuário: "Ah mano, desisto... projeto abandonado, veja o que aproveitamos daqui para o youtubeGen, não da pra continuar gastando dinheiro a toa."

**Nada mais é gerado nem gasto aqui.** Total nos livros de gastos: US$ 182,76 (a cobrança da fal mostra cerca de US$ 10 de diferença, sem explicação encontrada).

## Por que parou

- O produto dependia de a pessoa se reconhecer no filme. Em ângulos novos a semelhança não se manteve: no último teste, 5,5 e 7 de 10.
- Os filmes aprovados precisaram de muitas rodadas de correção com o usuário. Isso não se repete por cliente a um custo que se venda.

## O que serve para o youtubeGen

Comparado com o código dele em 2026-12-23, só por leitura. Nada foi copiado.

| Ordem | Peça | O que acrescenta | O que ele já tem |
|---|---|---|---|
| 1 | Página quadro a quadro: `scripts/visualizador.py` e `scripts/visualizador.html` | Ver o vídeo no celular quadro a quadro e marcar o que mudar. Limite de 30 MB: serve para Shorts e trechos, não para um vídeo longo inteiro | Só uma folha de quadros parados dos Shorts |
| 2 | Desconto do movimento de câmera: `scripts/movimento.ts` | Distingue cena viva de foto com zoom, nos clipes pagos | `src/lib/screen-motion.ts` mede tela parada nos Shorts próprios, sem descontar a câmera |
| 3 | Lições de vídeo gerado: `projetos/licoes.json` e `docs/metodo-estudio.md` | Perguntas de sim ou não para conferir clipes (causa antes do efeito, velocidade física, estado que atravessa o corte) | Auditores com lições próprias, sem estas |

Leitura de apoio, sem código: `docs/direcao.md` (ritmo, câmera, luz e som).

## O que não vale levar

- **Geração de vídeo pela fal** (`scripts/video-pago.ts`): o Kling custa US$ 0,157 por segundo; o modelo da Runway que o youtubeGen usa custa US$ 0,03. A qualidade dos dois não foi comparada.
- **Efeitos e batida sintetizados, trilha paga**: ele já tem fonte de música; não há falta conhecida.
- **Conferência de emendas** (`scripts/emendas.ts`): só ajuda em plano contínuo feito de vários clipes, que ele não usa.
- **Rosto, clientes, pedidos, Saldo, fila e ComfyUI**: sem uso lá.

## Arquivos apagados

Em 2026-12-24, a pedido do usuário ("Pode apagar tudo"), foram apagados `cenas/` (22 GB), `data/`, as imagens de `projetos/natal/quadros/` e os 6 vídeos do herói em Downloads. Não há cópia. Os livros detalhados de gastos foram junto; o total está no começo deste documento.
