# Nuvem no dia em que converter: roteiro de execução

> **Superado em 2026-12-18.** O dono parou a geração de vídeo no PC local e a produção passou para serviços de mercado pagos por chamada (`00-posicionamento.md`, `01-oferta-combos.md`). Alugar uma placa na nuvem deixou de ser um caminho. Este texto fica só como histórico.


*Escrito em 2026-12-18. Segue a opção recomendada da ficha C5 (`docs/decisoes.md`). **É um roteiro: nada foi criado, alugado nem gasto.** Preços lidos em 2026-12-18 nas páginas oficiais; reconferir antes de usar.*

## 1. A regra de quando alugar

**Primeiro, o que não precisa de nuvem:** os vídeos prontos com o nome da família (a base) e os extras de texto não usam a placa. Se o que converter for a base, vende-se sem limite só com o PC.

A nuvem serve para **trabalho com placa e sem fotos de clientes**: o extra "o Pai Natal diz o nome", cenas novas sem rostos, e a produção de vídeos de demonstração. As fotos de pessoas ficam no PC (decisão N4), a menos que o dono escolha a opção B da ficha C5.

Aluga-se quando **uma** destas for verdade:
1. há mais de 6 pedidos pagos de "diz o nome" à espera;
2. o PC está ocupado com vídeos com fotos e há trabalho sem fotos parado há mais de 4 horas;
3. um pedido pago sem fotos não chega a tempo da data prometida pelo PC.

Desliga-se quando a fila sem fotos ficar vazia. **Máquina ligada gasta mesmo parada.**

## 2. O que escolher

| Item | Escolha | Preço (USD, sem imposto) |
|---|---|---|
| Serviço | RunPod, "Secure Cloud" | — |
| Centro de dados | um da União Europeia (as fontes citam EU-RO-1, EU-CZ-1, EU-FR-1, EU-NL-1, EU-SE-1); **não** os da Islândia (EUR-IS), que ficam fora da UE | — |
| Placa do ensaio | L40S, 48 GB | 1,09 por hora |
| Se não houver L40S | RTX A6000 48 GB (0,69) ou RTX 6000 Ada 48 GB (1,09) | — |
| Evitar no ensaio | RTX 4090 (24 GB: só cabe a versão reduzida do gerador de vídeo) e as placas de geração mais nova (5090, PRO 6000), que pedem versões recentes dos programas e têm relatos de falhas ao carregar extensões | — |
| Disco | "network volume" de 100 GB no mesmo centro (os modelos ficam guardados entre sessões) | 0,09 por GB por mês: cerca de 9 por mês, 0,30 por dia |
| Imagem | o modelo oficial de ComfyUI do RunPod | — |
| Plano B | Verda (Finlândia e Alemanha): L40S a 1,958 por hora; A6000 a 0,951 | — |

A máquina fica presa ao centro de dados do disco: cria-se **primeiro o disco** no centro da UE e depois a máquina nesse centro. `runpodctl datacenter list` mostra onde há placas livres.

## 3. Passos, com quem faz e quanto demora

| # | Passo | Quem | Tempo |
|---|---|---|---|
| 1 | Criar a conta, aceitar o contrato de tratamento de dados, pôr 10 dólares, pôr um limite de gasto se o painel o tiver | **dono** | 15 min |
| 2 | Criar uma chave de API e guardá-la num ficheiro fora do projeto (por exemplo `%USERPROFILE%\Documents\runpod.key`); nunca no chat nem no Git | **dono** | 5 min |
| 3 | Criar o disco de 100 GB num centro da UE e a máquina L40S com o modelo de ComfyUI | sessão (com a chave) ou dono no painel | 10 min |
| 4 | Conferir a versão do ComfyUI: tem de ser a mesma do PC (0.49) ou mais nova, com os nós que os nossos fluxos usam. **Não instalar custom nodes**: os fluxos são nativos | sessão | 10 min |
| 5 | Baixar os modelos **direto do Hugging Face para a máquina** (não enviar de casa: 37 GB a 20 Mbit/s são cerca de 4 horas): LTX-2.5 e o codificador de texto, FLUX.3 Klein, SeedVR2 3B, RIFE 4.26, ACE-Step 1.5 com os codificadores. Os que pedem login usam um token do dono, guardado como a chave | sessão | 30 a 60 min (não medido) |
| 6 | Copiar do PC só o que é nosso e leve: os fluxos (`workflows/`), os quadros-chave e referências do modelo 3 (personagem inventada), e os scripts | sessão | 5 min |
| 7 | Apontar os scripts para a máquina (hoje falam com `127.0.0.1:8188`; passa a ser o endereço da máquina, por túnel SSH para a porta não ficar aberta à internet) | sessão | 15 min |
| 8 | **Ensaio:** gerar uma tomada com fala do modelo 3 e ampliá-la; comparar com a do PC; cronometrar | sessão; o dono ouve | 30 min |
| 9 | Desligar a máquina e conferir no painel que parou | sessão, e o dono confirma | 2 min |

**Total do primeiro dia: 2 a 3 horas**, das quais 20 minutos do dono. Com o disco já montado, das vezes seguintes a máquina fica pronta em cerca de 10 a 15 minutos (não medido).

## 4. O que copiar e o que nunca copiar

- **Copiar:** fluxos, scripts, quadros e referências de personagens inventadas, trilhas.
- **Nunca copiar:** fotos, recortes, quadros ou vídeos de clientes; a pasta de clientes; o banco `data/`; o registo de autorizações; chaves e dados da empresa.
- **No fim de cada sessão na nuvem:** trazer os vídeos gerados para o PC e apagar as saídas da máquina. O disco guarda só os modelos.

## 5. Custo por vídeo (estimativa até o ensaio medir)

O PC gasta 5 a 7 minutos por tomada e 5 a 7 minutos por segundo ampliado. Supondo a nuvem 2 a 3 vezes mais rápida (não medido) numa L40S a 1,09 dólares por hora:

| Trabalho | No PC | Na nuvem (suposto) | Custo na nuvem |
|---|---|---|---|
| "O Pai Natal diz o nome" (1 a 3 tentativas de 3 s + ampliar 3 s) | 25 a 40 min | 10 a 20 min | 0,20 a 0,40 $ |
| Produzir o modelo 3 inteiro (19 s gerados) | 2 h 30 a 3 h 45 | 1 h a 1 h 50 | 1,10 a 2,00 $ |
| Um vídeo de 25 a 28 s (tipo Dança ou pacote completo) | 4 a 5 h | 1 h 30 a 2 h 30 | 1,60 a 2,70 $ |

Com a placa de 96 GB (2,69 por hora), o mesmo vídeo de 25 s ficaria em 4 a 6 dólares: é a conta que o maestro tinha feito. Somar o disco (0,30 por dia) e o tempo de máquina ligada sem gerar (arranque, espera): na prática, contar com o dobro.

**Teto da ficha C5:** 10 dólares no ensaio, 50 até dia 24. Dez "diz o nome" por dia custariam menos de 5 dólares.

## 6. Riscos conhecidos

- **O sistema nunca correu numa placa NVIDIA.** O PC usa AMD; os fluxos são os mesmos, mas a velocidade, a memória e pequenos resultados podem mudar. O mesmo seed não dá a mesma imagem: os vídeos-mestre já aprovados não se refazem na nuvem.
- **Falta de memória:** a recomendação pública para o gerador de vídeo é 32 GB ou mais de placa e 100 GB de disco; em caso de falha, reduzir primeiro o número de quadros e só depois a resolução. No ampliador, usar a troca de blocos.
- **Sem placa livre na UE** no dia: tentar outro centro da UE; depois a Verda. Não usar centro fora da UE "só desta vez".
- **Fatura:** o RunPod cobra por cartão e manda recibo por e-mail; não confirmámos fatura com IVA em autoliquidação. Perguntar ao contabilista como lançar.
- **Contrato de dados:** o contrato de tratamento de dados do RunPod menciona subcontratantes nos Estados Unidos. Enquanto só for para lá trabalho sem dados de clientes, isso não pesa; pesa se a opção B da ficha C5 for escolhida.
- **O que continua a ser o limite:** o dono a ouvir cada "diz o nome" e a montar e enviar cada pedido.
