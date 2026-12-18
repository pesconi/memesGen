# O que muda nos textos se a resposta do dono for outra

Os textos foram escritos com a resposta registrada do dono (**N2: A, pela empresa, IVA de 23 %, sócio único, já tem programa de faturação**) e, nas outras fichas ainda sem resposta (N1, N3, N4, N5), **com a recomendação de cada uma**. Quando o dono responder, confira esta tabela.

| Ficha | Resposta | O que está escrito | Se for outra, mude |
|---|---|---|---|
| **N1** cobrar já | A (rec.) | oferta com preço, condições com a frase dos 14 dias, aviso de que são condições sem revisão de advogado | **C (não cobrar):** nada se envia com preço; `01` e `02` perdem a linha de preço e de pagamento, e `03` perde as secções 3, 5 e a fatura de `11`. **B (abrir ao público):** fora do Sprint; não há texto para anúncio |
| **N2** empresa | **A (respondida)** | empresa vende; IVA 23 %: 69 € = 56,10 € + 12,90 €; transferência; contabilista em `11` | Só falta a resposta do contabilista e se há livro de reclamações eletrónico: `03` secção 8 e `11` |
| **N3** produto, preço, vagas | A (rec.): 69 €, 2 vagas firmes + 2 vagas condicionais, reserva 4, entrada segunda-feira, 21 de dezembro, às 12h, entrega quarta-feira, 23 de dezembro, às 22h | `parametros.json` | **B (preço maior):** mude `preco_total_eur`. **C (4 firmes):** mude `vagas_firmes`. **D (sinal de 50 %):** reescreva `03` (secções 3 e 4) e `11`; o plano cobra tudo depois da prévia. **Nuvem / mais capacidade:** ver a seção "Se mudar vagas ou prazo" do README |
| **N4** fotos de pessoas | A (rec.): só adultos; autorização escrita e áudio de cada pessoa; dono confere rostos; sem IA externa; apagar em 30 dias | `03` secções 6 e 7, `04`, `05`, `06` | **B (menores):** reescrever `03`/`05` (responsável legal, concordância do menor) e `07`. **C (sessão confere rostos):** retirar de `03` (secção 7), `04` e `05` a frase "sem serviços de IA de terceiros", e acrescentar a frase de autorização para IA externa |
| **N5** nome e canal | A (rec.): sem marca, mensagem direta | `[NOME DA EMPRESA]` como quem vende; sem nome de estúdio | **B/C:** acrescentar o nome do estúdio; `01`/`02` não preveem publicação aberta nem anúncio |
