# "O Pai Natal da família" (pt-PT) como vídeo-modelo de venda: complemento de produção

Escrito em 2026-12-18. **Este arquivo não repete o roteiro.** A história, as 8 cenas, as fichas das personagens, o cenário, as falas em pt-PT e a ordem de trabalho estão em [`roteiro-pt.md`](roteiro-pt.md) (versão Portugal, da entrega A8), que por sua vez reaproveita [`roteiro.md`](roteiro.md) (versão Brasil, o Papai Noel). Aqui fica só o que a versão portuguesa precisa **para ser vendida em níveis** (ficha C2b de `docs/decisoes.md`) e como entra o resultado dos dois testes em curso (sotaque pt-PT e troca de rosto).

> **Nota de 2026-12-18:** a produção saiu do PC local para serviços de IA de mercado. O que este arquivo diz sobre placa, LTX, FLUX e "nenhuma foto vai a IA externa" descreve a rota antiga. Na rota nova, as fotos de clientes seguem para fornecedores de IA com autorização de cada pessoa, e só para fornecedores conferidos (`venda/natal/combos/05-privacidade-fornecedores.md`, ficha M2). As secções 2 a 4 (papéis, o que muda no Moderado, diferenças de Portugal) continuam a valer para a venda.

**Estado:** por produzir. Bloqueado pelos testes T1 e T2 abaixo. Não usa a placa enquanto a entrega A8 a estiver a usar.

## 1. O que os testes decidem

| Teste | Pergunta | Se passar | Se falhar |
|---|---|---|---|
| **T1, sotaque** (`roteiro-pt.md`, secção 2) | o LTX-2.5 fala com sotaque de Portugal a partir do prompt? | as falas saem do LTX, como na versão Brasil; usar a fórmula de prompt que passou em todas as cenas com fala | (a) grafia fonética nas falas; (b) voz separada, que pede custom node e ok do dono; (c) versão sem falas, com legendas e efeitos. Entre (b) e (c) decide o dono (ficha) |
| **T2, troca de rosto** | um rosto real, a partir de 1 a 3 fotos, fica parecido nos quadros e mantém-se nas cenas com fala? | abre os níveis Simples e Moderado; anotar aqui o método que passou (referência no FLUX Klein por quadro, ou outro), quantas fotos pede e o tempo por rosto | Simples e Moderado dos vídeos de Natal não se vendem; o modelo fica só como exemplo e base do Freedom sem falas de pessoas reais |

**A preencher por quem fizer os testes** (uma linha cada): fórmula de prompt do sotaque que passou; sementes aprovadas; método de troca de rosto; fotos necessárias por pessoa (ângulo, luz); tempo de placa medido por rosto e por cena; o que o olho do dono reprovou.

## 2. Onde entram os rostos do cliente (nível Simples)

O modelo tem 5 papéis. O cliente escolhe **2 ou 3** para receberem rostos da família; os outros ficam com as personagens inventadas.

| Papel | Cenas em que aparece (`roteiro.md`, secção 3) | Tem fala? | Notas para a venda |
|---|---|---|---|
| Avó (Avó Graça) | 1, 2, 5, 8 | sim, 3 falas | o papel com mais falas: o mais arriscado na troca; oferecer só se T2 passar com fala |
| Mãe (Helena) | 1, 4, 8 | sim, 1 fala | bom primeiro papel |
| Pai (Rui) | 1, 8 (ao fundo) | não | **o papel mais seguro**: aparece sem falar |
| Tio sem máscara (Tio Zé) | 6, 7 | sim, 1 fala | é a piada do vídeo: o papel mais pedido; close na revelação, exige a melhor parecença |
| Pai Natal mascarado | 3, 6 | "Ho, ho, ho" | nunca recebe rosto: é máscara |

Trocar a avó obriga a refazer 4 das 8 cenas; trocar o pai, 2; trocar o tio, 2 (com a revelação). É daqui que vêm as 4 a 5 horas de placa do Simples.

Regras de produção do Simples:
- **Só adultos, com autorização escrita e áudio de cada um** (N4). Pasta do cliente fora do repositório; nenhuma foto, recorte ou quadro de cliente vai a IA externa nem a subagente: quem confere os rostos é o dono.
- O papel mantém a roupa, o lugar à mesa e a fala do modelo; muda só o rosto (e cabelo, se o método o pedir). Idade e género do cliente devem ser compatíveis com o papel; se não forem, é Moderado (muda-se a personagem).
- Refazem-se só as cenas em que o papel aparece, mais a ampliação desses segundos; as outras cenas e o som vêm do modelo pronto.
- O nome da família entra no cartão final ("Feliz Natal, Família [nome]") e o tratamento nas falas pode trocar "Zé" pelo nome do tio real **só se** a fala nova passar em até 3 sementes (regra D9); senão fica "tio".

## 3. O que pode mudar no nível Moderado (2 cenas à escolha)

Lista fechada, para o dono poder dizer sim ou não na conversa sem consultar ninguém:

| Mudança | Como se faz | Custo a mais |
|---|---|---|
| **Número de pessoas à mesa** (2 a 5 adultos) | quadros novos das cenas 1 e 8 com as fichas das pessoas a mais ou a menos | 2 quadros + 2 cenas |
| **Comida da mesa** (ex.: polvo ou cabrito em vez de bacalhau; arroz-doce, sonhos, tronco de Natal) | trocar a frase fixa do cenário (`roteiro-pt.md`, secção 3) nos quadros das cenas de mesa | quadros das cenas escolhidas |
| **Pormenores da casa** (lareira ou salamandra, azulejos, presépio grande, cão ou gato, cachecol de um clube **sem emblema nem marca**) | acrescentar à frase do cenário; conferir que não aparece marca nem texto | idem |
| **A última fala do tio** (ex.: "Ainda há rabanadas?") | trocar a fala da cena 7; até 3 sementes | 1 cena com fala |
| **A frase do cartão final** | montagem, sem placa | nenhum |

Não entra no Moderado: mudar a história, acrescentar cenas, crianças a aparecer, marcas, música conhecida. Isso é Freedom, ou não se faz.

## 4. Diferenças de Portugal que o exemplo público tem de mostrar

O dono pediu que as duas versões sejam diferentes "na mesa posta, na decoração e no tipo de pessoa". Na versão pt-PT, antes de aprovar o exemplo, conferir quadro a quadro:
- mesa de consoada (bacalhau cozido com batatas e couves, azeite, bolo-rei, rabanadas, vinho tinto), toalha de linho bordada;
- sala de inverno: janela fechada, lareira ou aquecedor, presépio no aparador, pinheiro com luzes quentes; ninguém de manga curta;
- vocabulário: "Pai Natal", "consoada", "prendas" (não "presentes"), tratamento por "tu" em família, "Ó Zé";
- legendas em pt-PT (ortografia e pontuação portuguesas);
- nada que pareça marca: sem rótulos legíveis nas garrafas, sem logótipos na roupa.

## 5. Prompt da sessão de produção (Opus; usa a placa; só com a placa livre)

```text
Execute a produção do vídeo-modelo "O Pai Natal da família" (pt-PT) do projeto memesGen.
Leia, nesta ordem: projetos/natal/roteiro-pt-venda.md (secção 1: resultado dos testes T1 e T2),
projetos/natal/roteiro-pt.md (personagens, cenário, falas, ordem de trabalho) e as secções 1, 4
e 8 de projetos/natal/roteiro.md (regras, cenas e quadros da versão Brasil).
Se T1 (sotaque) não tiver resultado anotado, faça só o T1 (3 sementes da fala da avó, cena 2) e
pare para o dono ouvir. Com T1 aprovado: referências dos 4 personagens portugueses, 9 quadros,
8 cenas com `scripts/cenas-a8.ts --versao pt` (regra D9: até 3 sementes por fala), revelação pelo
método da A5, prévia baixa com som, e pare para o ok do dono antes de ampliar.
Regras: `scripts/porteiro.ps1` antes de cada geração; uma geração por vez; limpar a memória entre
gerações; nada pago; nenhum custom node novo; só personagens inventados neste exemplo.
Aceite: o dono vê a prévia e diz se pagaria; depois, `prontos/natal-pt.mp4` ampliado, com
legendas pt-PT, -14 LUFS e o aviso "Feito com IA". Anote os tempos reais de placa por etapa
na secção 1 de roteiro-pt-venda.md: são eles que corrigem a ficha de preços (C2b).
```
