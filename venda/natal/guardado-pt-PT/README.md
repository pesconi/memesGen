# Guardado: material de venda para Portugal (pt-PT)

Guardado em 2026-12-18, quando o dono mudou o mercado para o Brasil e o inglês americano (Portugal fica para o futuro). **Não publicar nem enviar como está.**

- `landing/`: as duas páginas de Portugal (`index.html` em pt-PT, `br.html` em pt-BR para brasileiros em Portugal), com o `config.js`, o `pagina.js` e o `estilo.css` da época. Abrem sozinhas.
- `fontes/`, `saida/` e `parametros.json`: o kit de mensagens e condições, com os preços em euro (69, 99 e 149).
- `combos/`: posicionamento, oferta e funil de Portugal, e o roteiro antigo de aluguel de placa na nuvem.

**O que mudar antes de voltar a usar:**
1. **A regra da voz** (dono, 2026-12-18): pessoa real não fala. Aqui ainda há textos que prometem o contrário: a autorização `05`, parte A2, os vídeos-modelo e as "falas no sotaque certo".
2. O roteiro do "tio que tira a máscara" foi reprovado pelo dono.
3. Para gerar `saida/` de novo, é preciso o `gerar.ts` do commit `e11b390`; o atual só conhece o Brasil e os Estados Unidos.

**Ainda pode ser usado:** `saida/09-primeira-encomenda-6-pessoas.md`, a mensagem às 6 pessoas da primeira encomenda, que não depende do mercado. Retire dela a autorização de envio a serviços de IA se o vídeo não for refeito.
