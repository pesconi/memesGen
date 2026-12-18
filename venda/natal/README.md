# Kit de venda do Natal (entrega S2) — só texto

**Estado:** rascunho para o dono ler; segue as decisões N1 a N5 (opção A) já aprovadas, com a privacidade trocada em 2026-12-18 (fornecedores de IA) e o posicionamento de `combos/00-posicionamento.md`. **Nada foi enviado, publicado ou cobrado.** Sem revisão de advogado nem do contabilista: ver `saida/12-perguntas-advogado.md`.

## O que tem aqui

| Arquivo (em `saida/`) | Para quê |
|---|---|
| `01-oferta-pt-PT.md`, `02-oferta-pt-BR.md` | mensagem de oferta, por mensagem direta |
| `03-condicoes.html` (e `.md`) | a página única "como funciona e condições", com a política de privacidade |
| `04-aviso-pessoa-retratada.md` | o aviso que cada pessoa da foto recebe |
| `05-autorizacao-pessoa.md` | texto fixo de autorização, roteiro do áudio, versão à parte para "publicar" |
| `06-prova-e-fotos.md` | guardar a prova e cuidar das fotos |
| `07-respostas-prontas.md` | respostas a perguntas comuns |
| `08-lista-de-reserva.md` | mensagem da lista de reserva de janeiro |
| `09-primeira-encomenda-6-pessoas.md` | mensagem às 6 pessoas da primeira encomenda |
| `10-lista-de-conferencia.md` | lista de conferência de um pedido |
| `11-contabilista.md` | mensagem ao contabilista e texto da fatura |
| `12-perguntas-advogado.md` | o que foi simplificado, para janeiro |
| `00-decisoes-aprovadas.md` | as decisões N1 a N5 (opção A) que os textos seguem |

`fontes/` tem os textos com campos entre chaves duplas; `saida/` tem os textos prontos; `parametros.json` tem **todos os números**.

## Os números num só lugar

Preço, IVA, vagas, datas, prazo, horas de resposta, dias de exclusão: tudo está em [parametros.json](parametros.json). Os textos não repetem números à mão (o gerador recusa datas, horas e valores escritos nas fontes). Para trocar:

```powershell
# edite parametros.json, depois:
node venda/natal/gerar.ts
```

`node venda/natal/gerar.ts --verificar` só confere (nenhuma promessa proibida, valores só os dos parâmetros, nenhum número fiscal).

### Se mudar vagas ou prazo (por exemplo, com máquinas na nuvem)
O dono disse que "demanda alta não é problema" e o maestro avalia máquinas na nuvem. Se isso virar capacidade real:
1. Mude `vagas_firmes`, `entrada_fecha`, `regra_de_parada` e `entrega_ate` em `parametros.json` e rode `gerar.ts`. Todos os textos mudam juntos.
2. Releia à mão: `03` secção 4 (o prazo prometido), `07` ("Preciso para amanhã" e "Quanto tempo demora") e `10` (os passos com hora-limite).
3. **Não prometa um prazo menor que o do plano** (ficha N3) sem ter medido a produção. Vender mais do que se entrega não tem conserto.
4. **Desde 2026-12-18 a produção usa fornecedores de serviços de IA** (decisão do dono). Os textos `03` (secção 7), `04`, `05`, `06`, `07` e `10` já dizem que as fotos são enviadas a fornecedores, com autorização de cada pessoa. O gerador recusa as promessas antigas ("não vão a IA de terceiros", "processado no computador"). A lista de fornecedores entra pelo campo `FORNECEDORES` dos dados da empresa. **Nenhuma foto de cliente é enviada antes de o dono conferir os fornecedores** (`combos/05-privacidade-fornecedores.md`, ficha M2).

## Preencher os dados da empresa (fora do repositório)

Nome da empresa, NIF, morada, contacto, IBAN, entidade de litígios, o link do livro de reclamações e a lista dos fornecedores de IA **não estão neste repositório** e ficam como `[NOME DA EMPRESA]` etc. Para os preencher:

```powershell
Copy-Item venda/natal/dados-exemplo.json $env:USERPROFILE\Documents\dados-natal.json
# preencha o arquivo copiado, depois:
node venda/natal/gerar.ts --dados $env:USERPROFILE\Documents\dados-natal.json --saida $env:USERPROFILE\Documents\natal-envio
```

O gerador **recusa** gravar dados reais dentro do repositório. Os campos entre [ ] nos textos (como [NOME] ou [DATA]) são preenchidos à mão em cada mensagem.

## Como o dono usa isto, em ordem

1. Ler `saida/` na ordem; aprovar ou pedir mudanças.
2. Enviar hoje `11-contabilista.md` (parte A) ao contabilista.
3. Preencher os dados da empresa (acima).
4. **Só depois do portão de sábado, 20h** (primeira encomenda pronta e aprovada; licenças lidas, S1; barreira da pasta de clientes, S3): enviar a oferta a conhecidos, um a um. Antes disso, nada é oferecido com preço.
5. Por pedido: `10-lista-de-conferencia.md`.
6. Hoje ou sábado: `09-primeira-encomenda-6-pessoas.md`.

## Regras internas (não vão ao cliente)

- **Vagas condicionais** (`vagas_condicionais`): abrem no portão de sábado só se a primeira encomenda, cronometrada inteira, tiver custado até 5 horas de placa (regra do plano). A oferta fala só das vagas firmes.
- **Regra de parada** (`regra_de_parada`): o pedido que não cabe é avisado.
- **Nenhuma sessão envia, publica ou cobra.** Quem envia é o dono.
- **Mudanças em relação ao plano:** a regra "12 horas sem resposta, vai para o fim da fila" foi acrescentada por este kit (o plano só dá as 12 horas); confira.
