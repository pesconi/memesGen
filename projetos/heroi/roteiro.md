# Quadro de herói: o primeiro teste

Escrito em 2026-12-18. Pedido do dono: "entender o que é um heroi foda que qualquer pessoa pagaria pra ter um frame desse com sua imagem". Receita em `docs/direcao.md`, seção 4. **Nada foi enviado nem pago.**

**Por que vem antes de tudo:** se o quadro parado do cliente não impressiona, o vídeo feito dele também não vai.

## As três direções

Universo nosso, sem arma, sem raio, sem símbolo no peito. Pedidos completos em `quadros.json`.

| | O que se vê | Cores e luz | Por que testar |
|---|---|---|---|
| **1. O Guardião da Brasa** | acabou de pousar e se ergue; casaco longo de couro e lã com as costuras em brasa; atrás, um anel de pedra colossal, partido, num deserto de sal preto | brasa × azul-petróleo; a luz sai da roupa | a mais próxima da energia da referência |
| **2. O Capitão da Última Maré** | na proa de um barco, encharcado, meio sorriso; atrás, uma parede de mar do tamanho de uma catedral | ouro × verde-escuro; a luz sai de uma lanterna | mais carisma do que força; serve a quem não se vê "guerreiro" |
| **3. O Amigo da Onça de Pedra** | close, chuva, olhar direto; atrás, a cabeça de uma onça de pedra gigantesca acaba de abrir os olhos | âmbar × verde de mata; vaga-lumes | brasileira, rosto maior, a mais fácil de reconhecer |

## Como gerar

- **Referências de rosto:** três fotos originais, as mesmas sem corrente já usadas no Natal (principal, três quartos, séria). Nada de quadro gerado.
- **Modelo:** Seedream 4.5, o que o cliente 1 escolheu ("parece realmente eu"), em 2720 × 4080 (11 megapixels; cerca de 23 × 35 cm em qualidade de impressão fotográfica).
- `node scripts/heroi.ts` mostra tudo e não envia. `node scripts/heroi.ts enviar` só funciona com a frase do dono e o valor anotados em `cenas/heroi/teto.json`, até 1 US$.

| Etapa | Imagens | US$ |
|---|---|---|
| 4 versões de cada direção | 12 | 0,48 |
| Ajuste da direção escolhida | até 13 | até 0,52 |
| **Teto** | | **1,00** |

## Como julgar

1. A sessão elimina o que tiver mão, olho, dente ou roupa com defeito. Quem julga o rosto é o próprio cliente 1.
2. Ele vê no celular, em tela cheia, sem explicação. Três perguntas: **"Sou eu?" "Eu poria na parede?" "Eu pagaria?"**
3. **Passa** com três "sim" na mesma imagem. Só o rosto falhou: ajustar com outra foto. Só a imagem falhou: mudar a direção. Nenhuma passa em 1 US$: parar e repensar o modelo de imagem antes de qualquer vídeo.

## Vender o quadro como entrada: vale?

**Sim, como porta; não, como negócio.**

- **Conta:** o quadro custa de 0,50 a 0,75 US$ em imagens. A R$ 19,90 no Pix ficam cerca de 2,27 US$ depois de taxas e impostos (hipótese prudente de `docs/fabrica.md`, 4.4). **Sobram perto de 1,50 a 1,80 US$**, antes do tempo do dono.
- **O tempo decide.** Dez minutos de conferência por pedido comem essa sobra. Só funciona com as direções prontas e a pessoa escolhendo entre 4 versões.
- **O risco:** aplicativos gratuitos já fazem "você como herói". Só se vende o que eles não entregam: parecer mesmo a pessoa, direção de arte e arquivo para imprimir.
- **O que ele resolve:** hoje a pessoa teria de pagar o filme sem ter se visto nele (`docs/fabrica.md`, 4.5). Com o quadro, ela se vê, paga pouco e já deixa fotos e rosto aprovados para o vídeo.
- **Proposta para testar, não decidida:** 1 quadro por R$ 19,90, descontado do filme se ela fechar em 7 dias. Medir em 20 pedidos: quantos gostam de primeira, minutos por pedido e quantos passam ao filme. Abaixo de 1 em 5, não se sustenta.
