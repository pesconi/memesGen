# Decisões

## Pendentes

Nenhuma trava as entregas 1.1 a 2.4. Ordem: D1, D2, D3, D4 (D4 é só o teste do decodificador leve, da 1.2).

### D1

```text
DECISÃO D1 — O que pode ser gerado de noite sem você dizer "pode"

O que você está aprovando: "Da meia-noite às 7h, a fábrica de memes pode gerar sozinha
qualquer pedido que eu tenha colocado na fila, mesmo que eu não tenha aprovado o roteiro.
Continua obrigatória a autorização das pessoas que aparecem nas fotos, e o youtubeGen
sempre tem prioridade."

Por que agora: sua regra de ouro diz "autorização expressa OU durante a noite", mas o seu
pedido do comando /meme diz "me mostra antes de gerar". É preciso saber qual vale de noite.
Só trava a primeira noite automática (entrega 2.5).

Contexto que você precisa saber:
- O youtubeGen faz os vídeos automáticos dele das 0h às 7h (fato, lido no código; é o valor
  padrão e pode ter sido mudado). Os memes usariam só as sobras desse horário.
- Um meme de 4 cenas deve levar perto de 1 hora (estimativa nossa, pela média de 3 clipes de
  5 segundos medidos no seu PC; nenhum meme completo foi feito ainda).
- Gerar no seu PC não custa crédito. Um roteiro ruim gasta horas da noite e energia.
- No começo você aprova pelo Claude Code; o painel previsto só abre no PC. Aprovar pelo
  celular ainda não está no plano (fato).
- A noite nunca substitui a autorização da pessoa da foto (regra do plano).

Opções:
A) Tudo que estiver na fila — de noite roda sem aprovação; você pode cancelar antes de começar.
   + Você acorda com vídeos prontos, mesmo sem ter olhado o celular.
   - Riscos: noite gasta com roteiro que você não queria (chance: média; impacto: baixo);
     cena de mau gosto com pessoa real, até menor de idade, fica pronta (chance: baixa;
     impacto: alto). Mitigação:
     nada é publicado sozinho.
   Custo: zero. Dá para voltar atrás? Sim, fácil.
B) Só roteiros que você já aprovou — a noite vira apenas o horário de rodar.
   + Nenhuma surpresa.
   - Riscos: noites vazias quando você esquecer de aprovar (chance: alta; impacto: baixo).
   Custo: zero. Dá para voltar atrás? Sim, fácil.
C) Meio-termo — sem fotos de pessoas reais, roda sozinho; com pessoas, exige sua aprovação.
   + Protege quem aparece e ainda aproveita a noite.
   - Riscos: pedidos com pessoas esperam se você esquecer (chance: média; impacto: baixo).
   Custo: zero. Dá para voltar atrás? Sim, fácil.

Recomendação: C — mantém sua regra para a maior parte dos casos e pede seu ok só onde um
erro atinge alguém de verdade. É mais restrita do que a regra que você escreveu; A é a
leitura literal dela.
Segunda opinião (Fable): C também. Lembrou que, até existir roteiro automático (entrega 4.2),
os roteiros nascem com você presente, então a vantagem da A é pequena no começo.
Se você não responder: tudo segue até a entrega 2.4, e nada roda sozinho de noite.

Responda: A, B ou C, ou a letra + ajuste, ou "explica melhor".
```

### D2

```text
DECISÃO D2 — Uso próprio primeiro ou já preparar para vender

O que você está aprovando: "A fábrica começa para uso próprio e de pessoas conhecidas que
autorizaram, sem cobrar. A venda a clientes só começa depois de provar a qualidade, conferir
as licenças e ter o termo de autorização revisado por um advogado."

Por que agora: só trava o atendimento a clientes (entrega 4.3), mas muda quais modelos de IA
vale a pena testar já na parte do rosto (entrega 3.1).

Contexto que você precisa saber:
- Termo de autorização é o documento em que a pessoa permite usar a imagem dela. Cliente
  piloto é um primeiro cliente de teste, com expectativa combinada.
- O modelo de vídeo (LTX-2.5) permite uso comercial grátis para quem fatura menos de
  US$ 10 milhões por ano (fato, página do modelo; licença completa não lida).
- O modelo de imagem já baixado (FLUX.3 Klein) tem licença própria que não conseguimos ler
  sem login. Há alternativas com licença livre (fato).
- No Brasil, usar a imagem de alguém com fim comercial sem autorização pode gerar proibição
  e indenização (fato, Código Civil, art. 20). Na Europa, vídeo realista de IA precisa de
  aviso (fato, lei europeia de IA, art. 50).
- Ainda não sabemos se o rosto fica parecido o bastante para alguém pagar (não verificado).

Opções:
A) Uso próprio primeiro, venda depois de provar.
   + Aprende sem cliente esperando e sem gasto com advogado agora.
   - Riscos: a receita demora (chance: alta; impacto: baixo).
   Custo: zero agora. Dá para voltar atrás? Sim, fácil.
B) Preparar a venda desde já — termo jurídico e licenças antes dos testes.
   + Chega antes ao primeiro cliente.
   - Riscos: pagar advogado por um produto que pode não atingir a qualidade (chance: média;
     impacto: médio); prazo estourado, porque o PC faz poucos memes por noite (chance: média;
     impacto: médio). Mitigação: um cliente piloto só.
   Custo: advogado, valor não pesquisado. Dá para voltar atrás? Com custo.
C) Só uso próprio, sem planos de venda.
   + Projeto menor e mais simples.
   - Riscos: descartar uma receita possível (chance: média; impacto: médio).
   Custo: zero. Dá para voltar atrás? Sim, fácil.

Recomendação: A — a dúvida principal é a qualidade do rosto, e o teste dela é gratuito.
Enquanto isso, damos preferência a modelos que permitem venda.
Segunda opinião (Fable): A também. A qualidade do rosto decide se há produto, e testá-la não
exige advogado. Sugeriu dar preferência, já nos testes, a modelos que permitem venda.
Se você não responder: seguimos como na opção A, sem vender nada.

Responda: A, B ou C, ou a letra + ajuste, ou "explica melhor".
```

### D3

```text
DECISÃO D3 — Quem escreve os roteiros: Claude ou OpenAI

O que você está aprovando: "No começo, os roteiros são escritos pelo Claude dentro do Claude
Code, usando a assinatura que já pago. Uma chave de API paga por uso (do Claude ou da OpenAI)
só entra quando existir o painel, com um teto mensal que eu ainda vou aprovar."

Por que agora: só trava o roteiro automático (entrega 4.2). O comando /meme já nasce usando
o Claude.

Contexto que você precisa saber:
- API é a conexão paga por uso, cobrada fora da assinatura.
- A Anthropic destina a assinatura ao uso individual e pede API para produtos e serviços
  (fato, regras do Claude Code). Memes seus, pedidos por você: cabe (inferência nossa).
- Em A, B e C, o texto do pedido sai do seu PC para a empresa da IA. As fotos não são
  enviadas por padrão (regra do plano).
- O youtubeGen já usa a OpenAI por API (fato), então você já tem conta lá.
- Um roteiro é texto curto, então deve custar pouco (inferência nossa; preço não calculado).

Opções:
A) Claude pela assinatura agora; API só com o painel.
   + Nenhum gasto novo.
   - Riscos: consome o limite semanal do seu plano (chance: média; impacto: baixo); exige
     abrir o Claude Code para pedir um meme (chance: certa; impacto: baixo).
   Custo: zero. Dá para voltar atrás? Sim, fácil.
B) API da OpenAI desde já.
   + Funciona sem abrir o Claude Code.
   - Riscos: gasto antes de saber se o produto funciona (chance: alta; impacto: baixo).
     Mitigação: teto mensal.
   Custo: por uso, a calcular. Dá para voltar atrás? Sim, fácil.
C) API do Claude desde já.
   + Igual à B, com o mesmo roteirista dos testes.
   - Riscos: os da B, mais uma conta de API nova para administrar (chance: média; impacto: baixo).
   Custo: por uso, a calcular. Dá para voltar atrás? Sim, fácil.
D) IA de texto rodando no seu PC.
   + Sem custo por uso, e nada sai do computador.
   - Riscos: roteiro mais fraco (chance: média; impacto: médio); ocupa a memória que já falta
     para os vídeos (chance: alta; impacto: médio). Mitigação: nunca rodar junto com vídeo.
   Custo: zero. Dá para voltar atrás? Sim, fácil.

Recomendação: A — evita gasto enquanto a qualidade não está provada. O roteirista será uma
peça trocável, então a escolha entre Claude e OpenAI pode esperar uma comparação real.
Segunda opinião (Fable): A também. Evita gasto antes da prova de qualidade. Pediu para incluir
a opção D, que faltava.
Se você não responder: seguimos com a opção A.

Responda: A, B, C ou D, ou a letra + ajuste, ou "explica melhor".
```

### D4

```text
DECISÃO D4 — Baixar o decodificador de vídeo leve do LTX-2.5 (1,35 GB)

O que você está aprovando: "Pode baixar o arquivo ltx-2.5-video-vae-conv-bf16.safetensors
(1,35 GB) do repositório oficial Lightricks/LTX-2.5 no Hugging Face, para a pasta de modelos
do ComfyUI, só para medir se a finalização do vídeo fica mais rápida e leve. Nada mais é
baixado ou instalado."

Por que agora: é o último teste da entrega 1.2 (clipe de teste e tempos). Sem ele, a 1.2 fica
concluída só com essa medição em aberto. Não trava nenhuma outra entrega.

Contexto que você precisa saber:
- Decodificador é a peça que transforma o resultado do cálculo em quadros de vídeo; é a
  etapa de "finalização", que hoje leva 3,5 a 4 min dos ~6 min de cada clipe (fato, medido).
- Já temos a versão normal (1,47 GB). A leve tem 1,35 GB, e a documentação do LTX-2.5 a
  cita como alternativa mais econômica (fato, documentação oficial; ganho real não medido).
- O clipe já leva 6 min, bem abaixo dos 20 min que pediriam ação (fato, medido). O ganho
  esperado é pequeno (inferência nossa).
- O arquivo vem do repositório oficial da fabricante do modelo; não usamos nodes novos.
- Sua regra: baixar modelo só com seu ok.

Opções:
A) Baixar e testar — 1 clipe de 5 s com a versão leve, comparando tempo, memória e imagem.
   + Fecha a medição e pode reduzir RAM na finalização (onde a memória fica no mínimo).
   - Riscos: a qualidade da imagem piorar (chance: baixa; impacto: baixo; basta voltar ao
     decodificador normal); ocupar 1,35 GB de disco (chance: certa; impacto: nenhum, há
     1,27 TB livres).
   Custo: zero, ~10 min de uma geração. Dá para voltar atrás? Sim, apagar o arquivo.
B) Não baixar — fica o decodificador normal.
   + Nada muda.
   - Riscos: perder um ganho de memória que talvez importe se o youtubeGen disputar a RAM
     (chance: baixa; impacto: baixo).
   Custo: zero. Dá para voltar atrás? Sim, a qualquer momento.

Recomendação: A — barato e reversível, e a RAM livre na finalização é o ponto mais apertado
medido. Pode esperar: sem resposta, nada trava.
Segunda opinião: dispensada (baixo risco, totalmente reversível, sem dinheiro).
Se você não responder: nada é baixado; as próximas entregas seguem com o decodificador normal.

Responda: A ou B, ou "explica melhor".
```

## Decididas

| Data | Assunto | Decisão | Quem decidiu |
|---|---|---|---|
| 2026-12-16 | Prioridade no PC | youtubeGen sempre tem prioridade; memes só com autorização expressa ou de noite | usuário (pedido original) |
| 2026-12-16 | Fotos de pessoas | Só adultos, ou menores com autorização do responsável, que aceitaram participar | usuário (pedido original) |
| 2026-12-16 | Conteúdo e nodes | Personagens originais, sem copiar marcas; custom nodes só com ok; uma geração por vez | usuário (pedido original) |
| 2026-12-16 | Endereço do ComfyUI | 8188, conferido a cada início, no lugar de 8000 | técnica — decidida pelo maestro |
| 2026-12-16 | Fila automática | Fala direto com a API do ComfyUI; o MCP fica para uso com o Claude presente | técnica — decidida pelo maestro |
| 2026-12-16 | Sinal do youtubeGen | Ler as travas e as filas de render no Postgres, em modo somente leitura; na dúvida, não gerar | técnica — decidida pelo maestro |
| 2026-12-16 | ComfyUI da fila automática | Processo próprio, com a instalação existente, para poder encerrá-lo; o Desktop do usuário nunca é fechado | técnica — decidida pelo maestro |
| 2026-12-16 | Base do serviço | TypeScript e SQLite, só em `127.0.0.1` | técnica — decidida pelo maestro |

## Decisões que podem surgir

- **Comprar RAM:** só com as medições da entrega 1.2.
- **Mudar o produto:** só se a semelhança do rosto reprovar na entrega 3.1.
