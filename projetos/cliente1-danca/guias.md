# Vídeos-guia da dança

O computador copia **os passos** de um vídeo real e põe o herói no lugar de quem dança. O dono escolheu **vídeos prontos** (2026-12-18). Rosto, roupa e cenário do dançarino não devem aparecer no filme: vêm da nossa imagem. **Os quatro foram baixados** em 2026-12-18, com o ok do dono, para `cenas/cliente1/guias/originais/` (fora do Git); os seis trechos estão cortados em 3,00 s, com o corpo inteiro no quadro; só o do P3 foi enviado e usado.

## Um trecho por herói

Vistos quadro a quadro no reprodutor da página, em 2026-12-18. Corpo inteiro, uma pessoa, câmera parada no trecho.

| Herói | Passo | Vídeo | Trecho | Arquivo na página |
|---|---|---|---|---|
| **P3 (teste)** | chute baixo para o lado e para trás, um pé por vez, com um braço marcando | [homem dançando na quadra](https://mixkit.co/free-stock-video/boy-dancing-a-lively-choreography-in-the-street-51320/) | 4,3 a 7,3 s | 25 s, 8,71 MB |
| P4 | abre as pernas de um lado para o outro, com o braço subindo | o mesmo vídeo | 0,6 a 3,6 s | o mesmo |
| P5 | robô: estica o braço e trava o antebraço no ar, pés plantados | [homem dançando na garagem](https://mixkit.co/free-stock-video/full-shot-of-an-urban-fashion-dancer-40372/) | 0,6 a 3,6 s | 14 s, 4,73 MB |
| P1 | punhos juntos na frente do peito, marca ombro e peito, e leva os braços para o lado | o mesmo vídeo | 7,1 a 10,1 s | o mesmo |
| P2 | cruza um pé na frente do outro, abrindo os braços, quadril junto | [mulher dançando na quadra](https://mixkit.co/free-stock-video/talented-urban-woman-dancing-at-night-on-a-basketball-court-51314/) | 3,2 a 6,2 s | 22 s, 7,94 MB |
| P6 | quadril de um lado para o outro com as mãos na cintura, e abre os braços | [mulher dançando na quadra, calça rosa](https://mixkit.co/free-stock-video/dynamic-choreography-by-a-girl-on-the-street-at-night-51304/) | 4,8 a 7,8 s | 22 s, 7,64 MB |

Baixei em 1080p: **306 MB** os quatro. Os tamanhos da tabela são os da página, de uma versão menor.

**É dança de rua, não funk.** Não achei passinho nem funk com licença clara. O de P3 é o mais parecido. A Mixkit não informa o nome do autor do vídeo nem a idade de quem dança: os quatro parecem adultos, o homem da quadra e o da garagem têm barba.

**Fraquezas para conferir no teste:** os vídeos são horizontais, então recorto a faixa do dançarino; são escuros e coloridos; no de P4 a mão sai por cima por instantes; no de P2 o cabelo cobre parte do rosto em alguns quadros, sem efeito esperado no nosso rosto.

## Ritmo contra as 130 batidas

No trecho de P3, o pé chega ao alto em 5,0, 5,6 e 6,2 s: um passo a cada 0,6 s, **cerca de 100 por minuto. É preciso acelerar 1,3 vez.** P4 (0,58 s) e os dois da mesma série, P2 e P6, dão perto do mesmo. P1 e P5 têm o corpo quase parado e não deu para contar; meço com o arquivo na mão.

A aceleração é feita no PC **depois** de gerar, porque o programa erra com movimento rápido. Três segundos de clipe viram 2,3 s de filme; o maior uso, o de P6, gasta 2,95 s.

## O teste do P3 (2026-12-18)

Custou **0,54 US$**: imagem 0,04 e dança 0,50. A fal.ai cobrou 3 unidades por um guia de 3,00 s exatos; a saída veio com 2,93 s, 30 quadros por segundo, 1072 x 1920.

- **Funcionou:** os passos são os do guia; traje, emblema, luvas, botas, mureta e luz ficam firmes; nada do chapéu, da camisa ou da quadra apareceu. O detector achou um rosto em todos os 88 quadros. Se é o rosto certo, quem diz é o dono.
- **Defeitos:** o programa inventou uma torre atrás da cabeça, apagada no PC com o fundo limpo; dois ou três quadros isolados saem borrados no movimento rápido; no chute para trás a bota encosta na borda esquerda.
- **Ritmo medido:** chutes nos quadros 20, 39 e 57, um a cada 0,62 s. Na montagem cada um cai numa batida (1,3 a 1,35 vez).

Para os outros cinco:
- guia com **3,00 s exatos** (72 quadros a 24), senão a conta passa a 4 s;
- o guia vai por endereço, e não embutido no pedido; o recorte do rosto precisa de 300 px de lado (as duas recusas não foram cobradas);
- rosto da imagem com mais de 170 px em 2560 de altura: aproximar a câmera 1,2 vez;
- pôr a pessoa mais para o lado oposto ao do chute;
- usar o fundo baixo de mureta (`compor-d3.py`): o gerador de imagem faz a mureta alta demais e troca o facho por um poste. Guardar o fundo limpo, para apagar o que o programa inventar atrás da cabeça.

## As outras cinco danças e as partidas (2026-12-19)

Seis imagens (a do P4 foi feita duas vezes), cinco danças e quatro partidas custaram **5,58 US$**; o filme inteiro fechou em **11,55 US$**. Nenhum vídeo desta rodada foi refeito.

- **Engasgo:** a saída tem 30 quadros por segundo, mas um em cada cinco é repetido (resto 3). Tirar os repetidos e usar os outros um para um deixa o passo liso e 1,25 vez mais rápido.
- **Braços para fora:** medir no guia até onde vão as mãos, em fração da altura do corpo, e só então decidir o tamanho e o lugar da pessoa na imagem. Dois graves do auditor vieram daí (P5 e P6), os dois consertados no PC.
- **Rosto:** o limite de 170 px vale na altura do vídeo (1920), e não na da imagem (2560).
- **Borrões:** a dança do P2 se desfaz em algumas passagens rápidas; o trecho usado foge delas.
- **Prédio aceso inventado** ao lado da cabeça (P1): apagado no PC com o fundo limpo.
- **Cortes entre danças:** poeira e faíscas do PC cobrem a troca, e o céu de todas as imagens foi igualado.

## Licença

| Fonte | Uso comercial e alteração | Uso com IA | Pessoas que aparecem |
|---|---|---|---|
| **[Mixkit](https://mixkit.co/license/)**, "Stock Video Free License", lida em 2026-12-18 | permite baixar, copiar, modificar, distribuir e usar em projeto comercial, inclusive filme, sem crédito | **não fala do assunto**; os [termos](https://mixkit.co/terms/) proíbem baixar em massa com robô | não fala de autorização; o material vem "como está", sem garantia |
| [Pexels](https://www.pexels.com/license/) | permite, sem crédito | proíbe coleta em massa para treinar IA; não fala de usar um vídeo como entrada | não garante autorização |
| [Pixabay](https://pixabay.com/service/license-summary/) | permite, sem crédito | igual | igual |

**Minha leitura:** copiar o movimento de um vídeo é modificar, e a licença da Mixkit permite. O risco que sobra é o silêncio sobre IA e sobre a autorização de quem dança. É baixo aqui, porque rosto, roupa e lugar não aparecem, mas não é zero.

**Descartados:** Pexels, porque o site pediu verificação contra robôs e não a contornei (não consegui assistir a nenhum); Pixabay, porque a busca trouxe quase só animação.

## O que o programa exige (lido em 2026-12-18)

Kling 3.0 Motion Control, versão pro, na fal.ai ([preço e campos](https://fal.ai/models/fal-ai/kling-video/v3/pro/motion-control), [regras da Kling](https://kling.ai/document-api/api/video/motion-control)).

- **0,168 US$ por segundo** (a standard, 0,126). A Kling cobra pela duração que sai; a fal.ai não diz como arredonda.
- Guia de 3 a 30 s, um só plano, câmera parada, .mp4 ou .mov, até 100 MB, lados de 340 a 3850 pixels. Com duas pessoas, copia só a maior. Passo difícil ou rápido pode devolver um vídeo mais curto.
- Pessoa, roupa e fundo vêm da nossa imagem. Aceita um reforço de rosto: o retrato aprovado e o recorte original. Nenhuma página garante que nada do rosto do guia passe.
- A versão pro saiu em 1072 x 1920. A fal.ai não diz por quanto tempo guarda o que se envia.

## Reserva: gravar no celular

Se o teste falhar por causa do guia: celular na vertical e parado, uma pessoa de corpo inteiro com folga em volta, boa luz, 5 s seguidos, com `musica-para-gravar.mp3` (em `cenas/cliente1/para-ver/`) tocando. Só adultos que aceitaram por escrito o envio do vídeo à fal.ai.
