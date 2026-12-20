# Registro de consentimento (entrega B1)

Código: `src/consentimento.ts` (banco próprio `data/consentimento.db`, fora do Git; fotos e vozes em pastas sob uma raiz de dados). Testes: `test/consentimento.test.ts`.

**Desde 2026-12-20 (decisão REV2) a prova é o aceite do cliente nas condições, e não um termo assinado por cada pessoa.** O rascunho de termo no fim deste arquivo fica só como histórico; a voz de pessoa real continua fora.

## O que o registro guarda
- **Pessoa:** apelido, adulto ou menor; menor exige responsável e a concordância do próprio menor.
- **Consentimento (imagem e voz são registros separados):** finalidade, usos (privado, publicar, comercial), se pode ir a IA externa, versão do termo, prova (arquivo assinado ou mensagem), data, validade (padrão 365 dias, teto 730) e data da revogação.
- **Arquivo (foto ou amostra de voz):** caminho dentro da raiz e impressão digital SHA-256.
- **Derivados:** cenas e vídeos gerados a partir de cada arquivo, para a revogação achar.
- **Eventos:** trilha de auditoria só com ids e datas, sem dados pessoais.

## Regras (todas com teste)
`podeUsar(arquivo, uso, {iaExterna})` recusa: arquivo sem registro, sem consentimento do tipo (o de imagem não vale para voz), revogado, vencido, uso não permitido, IA externa não permitida, menor sem responsável ou sem concordância, arquivo trocado (hash diferente) ou ausente. Caminho fora da raiz de dados é recusado ao registrar, ler e apagar.

## RGPD
- **Consentimento explícito e separado** para imagem e voz, com finalidade e data (art. 7).
- **Revogação** (`revogar(pessoa, tipo?)`): vale na hora; apaga as fotos/vozes do tipo e as cenas derivadas; devolve os pedidos que a fila deve cancelar e a lista de vídeos prontos que o dono precisa remover (inclusive onde já publicou). Tão fácil quanto conceder: basta pedir ao dono, que roda a função.
- **Apagamento** (`apagarPessoa`, art. 17): remove pessoa, consentimentos, arquivos e derivados; sobra só o evento "apagamento" (id e data) como prova de cumprimento.
- **Acesso e portabilidade** (`exportar`, arts. 15 e 20) e **aviso de vencimento** (`aVencer`).
- Pendências fora do código: apagar também cópias em backups e em fila já em geração; a integração com a fila (cancelar `pedidosParaCancelar`) e com o porteiro das entregas B2/B3 chama estas funções.

## Rascunho do termo (precisa da revisão do usuário e de um jurista antes de uso; não é aconselhamento jurídico)

> **Termo de autorização de uso de imagem e de voz** (versão rascunho-1)
>
> Eu, ______ (nome completo), maior de idade, autorizo ______ (responsável pelo estúdio) a tratar o material abaixo para a finalidade descrita.
>
> 1. **Imagem.** ☐ Autorizo o uso de fotos minhas para criar um vídeo gerado por IA com a minha aparência.
> 2. **Voz.** ☐ Autorizo, em separado, o uso de gravações da minha voz para gerar fala sintética com a minha voz. Posso autorizar só a imagem.
> 3. **Finalidade:** ______ (ex.: vídeo de Natal para a família).
> 4. **Usos:** ☐ privado ☐ publicar (redes sociais) ☐ comercial.
> 5. **IA externa:** ☐ Autorizo o envio do material a serviços de IA de terceiros ☐ Não autorizo (tudo é processado no computador do estúdio).
> 6. **Validade:** até ____/____/____ (no máximo 2 anos). Depois disso o material é apagado ou peço renovação.
> 7. **Aviso:** o vídeo será identificado como gerado por IA.
> 8. **Meus direitos (RGPD):** posso revogar este consentimento a qualquer momento, sem justificar e sem prejuízo, por mensagem a ______; pedir cópia, correção ou o apagamento dos meus dados e do material; e reclamar à CNPD. A revogação não afeta o tratamento já feito, mas o material será apagado e os vídeos prontos serão retirados em até ___ dias.
> 9. **Conservação:** fotos, voz e vídeos ficam só no computador do estúdio, fora de serviços públicos.
> 10. **Menor de idade:** autorização do responsável legal (nome, parentesco), com a concordância do próprio menor; sem conteúdo que o exponha ou ridicularize.
>
> Data: ____ Assinatura: ______ (ou mensagem de confirmação guardada como prova)

Pontos para o usuário decidir ou validar com jurista: prazo para retirar vídeos já publicados; se `comercial` exige contrato à parte (cachê/cessão de direitos de imagem, que em Portugal tem regras próprias); idade mínima para consentir sozinho (em Portugal, 13 anos para serviços da sociedade da informação, mas imagem e voz de menor pedem o responsável); papel do usuário como responsável pelo tratamento e se precisa de registo de atividades de tratamento.
