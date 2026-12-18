# Kit de venda (Brasil e Estados Unidos) — só texto

**Estado em 2026-12-18:** rascunho para o dono ler. Segue as decisões dele de mercado (Brasil primeiro, inglês americano depois) e de voz (pessoa real não fala). **Nada foi enviado, publicado ou cobrado.** Sem revisão de advogado nem do contabilista. A pasta ainda se chama `natal` por causa dos caminhos; o conteúdo serve o ano todo.

| Pasta ou arquivo | Para quê |
|---|---|
| `landing/` | as páginas de venda: `index.html` (pt-BR, a principal) e `en.html` (en-US). É a única pasta que se publica |
| `fontes/` → `saida/` | mensagens, condições, autorizações e listas. `fontes/` tem campos entre chaves duplas; `saida/` é gerada |
| `combos/` | posicionamento, oferta, funil, privacidade e a pesquisa de impostos, leis e preços |
| `parametros.json` | **todos os números**: preços, vagas, prazos |
| `guardado-pt-PT/` | tudo o que foi escrito para Portugal, fora do caminho de publicação |

## O que há em `saida/`

| Arquivo | Para quê |
|---|---|
| `00-decisoes-aprovadas` | as decisões que os textos seguem |
| `01-oferta-pt-BR`, `02-oferta-en-US` | mensagem de oferta |
| `03-condicoes-pt-BR`, `03-terms-en-US` (`.md` e `.html`) | condições, com a declaração do cliente e a privacidade; valem para os 3 níveis e dizem o mesmo que a página |
| `04-aviso-pessoa-retratada`, `05-autorizacao-pessoa` | o que cada pessoa da foto lê e assina, nas duas línguas |
| `06-prova-e-fotos`, `10-lista-de-conferencia` | uso interno, em cada pedido |
| `07-respostas-prontas`, `08-lista-de-espera` | mensagens comuns, nas duas línguas |
| `11-contabilista`, `12-perguntas-advogado` | o que perguntar antes de cobrar |

## Trocar preços e números

1. Edite `parametros.json` **e** `landing/config.js` (preços, vagas e dias de exclusão têm de ser iguais).
2. Rode:

```powershell
node venda/natal/gerar.ts
```

`node venda/natal/gerar.ts --verificar` só confere: números iguais nos dois lugares, nenhum preço escrito à mão, nenhum número fiscal e nenhuma promessa proibida (que a pessoa da foto fala, que as fotos não saem do computador, que os serviços de IA não treinam, resultado garantido).

Preço `null` quer dizer "por aprovar": os textos mostram "[PREÇO EM REAIS: FICHA BR1]" e a página mostra "a definir", com a faixa de rascunho.

## Preencher os dados da empresa (fora do repositório)

```powershell
Copy-Item venda/natal/dados-exemplo.json $env:USERPROFILE\Documents\dados-venda.json
```

Preencha o arquivo copiado e depois:

```powershell
node venda/natal/gerar.ts --dados $env:USERPROFILE\Documents\dados-venda.json --saida $env:USERPROFILE\Documents\venda-envio
```

O gerador **recusa** gravar dados reais dentro do repositório. O mesmo vale para a página: preencha uma cópia de `landing/` fora do projeto e publique a cópia.

## Antes de oferecer a qualquer pessoa

A lista está em `combos/01-oferta-combos.md`, seção 4: vídeo-modelo aprovado, rosto real testado, resposta do contabilista, Stripe com o Pix testado, preços aprovados. **Nenhuma sessão envia, publica ou cobra.** Quem envia é o dono.
