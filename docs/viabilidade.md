# Viabilidade da fábrica de memes

Data: 2026-12-16. Origem de cada dado: **[medido]** neste PC, **[fonte]** com link, **[inferência]** nossa, **[não verificado]**.

## 1. Veredito

**Viável para uso próprio, com poucos memes por dia. Ainda não comprovado como serviço vendido a clientes.**

- O PC já gera vídeo com som a partir de uma foto: três clipes de 5 s com o LTX-2.5 em 2026-12-16 [medido].
- Cada clipe levou de 7 a 21 minutos. Um meme de 4 cenas leva cerca de 1 hora, sem contar cenas refeitas.
- O gargalo parece ser a memória RAM, não a placa de vídeo [inferência, seção 3].
- Dar prioridade ao youtubeGen parece possível sem alterar nada nele (seção 5). Falta provar com renders reais, na entrega 2.4.
- A maior dúvida é de qualidade: se o rosto continua parecido entre as cenas. Só um teste responde (entrega 3.1).

## 2. O que existe no PC [medido]

| Item | Situação |
|---|---|
| ComfyUI | 0.49.1 pelo ComfyUI Desktop, PyTorch 2.12.0 com ROCm 7.14 nativo no Windows |
| Endereço | **`http://127.0.0.1:8188`**. A porta 8000 do pedido recusa conexão |
| Placa de vídeo | RX 7900 XTX, 24 GB; 8,6 GB livres com o uso normal no momento da medição |
| RAM | 32 GB instalados, 27,9 GB visíveis ao Windows, 5,4 GB livres no momento da medição |
| Disco | 1,27 TB livres; arquivo de paginação de 86 GB, com pico de 65 GB |
| Modelos | LTX-2.5 (21,5 GB), leitor de texto Gemma 4 12B (15,4 GB), FLUX.3 Klein para imagens (5,8 GB) |
| Faltam no PATH | `ffmpeg` e `uv` |

A diferença entre 32 e 27,9 GB provavelmente é memória reservada ao vídeo integrado do processador [inferência].

O Desktop usa a 8000 por padrão e muda quando ela está ocupada ([README do comfy-mcp](https://github.com/Comfy-Org/comfy-mcp)). O sistema deve conferir a porta a cada início.

## 3. Tempos reais

Três gerações "LTX-2.5 Image to Video", 5 s, cerca de 0,28 megapixel, 24 quadros/s, com som e `prompt_enhance` desligado. É quase o teste pedido para a primeira entrega.

| Clipe | Tamanho | Total | Preparo do texto | Cálculo do vídeo | Finalização |
|---|---|---|---|---|---|
| 1 | 704×384 | 6 min 55 s | não isolado | não isolado | 3 min 40 s |
| 2 | 640×448 | 20 min 46 s | 15 min 12 s | 43 s | 3 min 46 s |
| 3 | 640×448 | 13 min 51 s | 7 min 18 s | 1 min 27 s | 4 min 00 s |

Medido no histórico e no log do ComfyUI. O preparo inclui carregar modelos, e as etapas não somam o total porque há trocas de modelo entre elas.

**Leitura [inferência]:** os dois modelos principais somam 37 GB e não cabem juntos na RAM, então o Windows recorre ao disco. A causa ainda precisa ser provada com medição de RAM e disco durante a geração.

**Capacidade em 7 horas de noite, se o youtubeGen não usar o PC:**

| Cenário | Clipes | Memes de 4 cenas |
|---|---|---|
| Pior tempo (20 min 46 s) | 20 | 5 |
| Média (13 min 51 s) | 30 | 7 |
| Melhor tempo (6 min 55 s) | 60 | 15 |

O uso noturno do youtubeGen e as cenas refeitas reduzem esses números. São só três amostras.

**O que testar para acelerar, do mais barato ao mais caro:**
1. fechar programas pesados e medir de novo;
2. trocar o decodificador de vídeo pela versão leve (`-conv`), citada na [documentação do LTX-2.5](https://docs.comfy.org/tutorials/video/ltx/ltx-2-5);
3. preparar os textos de todas as cenas de uma vez, antes dos vídeos;
4. reduzir a memória reservada ao vídeo integrado;
5. comprar RAM: gasto, decisão do usuário, só com os números da entrega 1.2.

## 4. Peças do sistema

| Peça | Conclusão |
|---|---|
| **comfy-mcp** | Oficial, beta, 44 ferramentas, Python 3.10+. Usa `COMFY_LOCAL_URL`, não precisa de chave para uso local e sabe enviar, acompanhar e cancelar. Exige abrir nova sessão do Claude Code ([docs](https://docs.comfy.org/agent-tools/mcp)). |
| **Cuidados com o comfy-mcp** | Também oferece geração paga (`partner_generate`), instalação de nodes, atualização e reinício do ComfyUI. Essas ferramentas precisam ficar bloqueadas. Licença AGPL ou comercial: usar como programa separado, sem copiar código. |
| **LTX-2.5** | Vídeo e som na mesma geração, incluindo fala. Fala em português: [não verificado]. Uso comercial grátis abaixo de US$ 10 milhões de receita anual ([página do modelo](https://huggingface.co/Lightricks/LTX-2.5)). O texto completo da licença exige login e não foi lido. |
| **FLUX.3 Klein** (já baixado) | Licença própria, "FLUX Kommunity License". O texto exige login e **não foi lido**: não usar em trabalho vendido até conferir. |
| **Alternativas de imagem** | Qwen-Image-Edit-2511 e FLUX.2 Klein **4B** têm licença Apache 2.0, que permite uso comercial. A versão 9B do FLUX.2 não permite sem acordo. |
| **Alternativas de vídeo** | Wan 2.2 é Apache 2.0. HunyuanVideo 1.5 proíbe uso na UE, no Reino Unido e na Coreia do Sul. |
| **Música** | ACE-Step 1.5 XL: licença MIT, letra em mais de 50 idiomas ([anúncio](https://blog.comfy.org/p/ace-step-15-xl-commercial-grade-music)). Desempenho nesta placa: [não verificado]. Músicas conhecidas exigem licença própria. |
| **ComfyUI na AMD** | Funciona aqui [medido]. Há relatos de falta de memória de vídeo, sobretudo na finalização. Não encontramos tempos publicados do LTX-2.5 nesta placa. |

**Personagem parecido com a foto.** O modo atual usa a foto como primeiro quadro, então a semelhança tende a ser boa no começo e a cair quando a pessoa vira ou se move muito [inferência]. Entre cenas, o caminho é criar uma imagem inicial por cena a partir da mesma foto. Não há garantia de identidade perfeita, e a revisão humana continua necessária.

**Formato.** Os clipes de teste são horizontais e pequenos. Shorts, Reels e TikTok pedem vertical: gerar em torno de 416×736 e ampliar na montagem, com perda de nitidez a avaliar.

## 5. Convivência com o youtubeGen

Verificado no código e no banco, sem alterar nada:

- Ele faz um render por vez e segura uma **trava no Postgres** enquanto trabalha: `render:one-at-a-time` (render) e `export:one-at-a-time` (exportação inteira). Se o processo morre, a trava some.
- O memesGen pode **ler** essas travas. A consulta funcionou com uma trava de teste nossa; falta vê-la durante um render real (entrega 2.3).
- **As travas não bastam.** A cena 1 e os Shorts esperam por memória livre **antes** de pegar a trava. Com um meme ocupando a RAM, eles ficariam esperando sem nenhum sinal na trava. Por isso o memesGen também precisa ler as filas de render no banco.
- Os renders automáticos rodam das **0h às 7h** por padrão, o mesmo horário desejado para os memes. O valor pode ser mudado nas configurações do youtubeGen. Pedidos manuais rodam a qualquer hora.
- Ele só começa com **7 GB de RAM livres** (valor padrão, ajustável) e cancela o próprio render se a RAM do PC passar de 90%. **Um meme em geração pode atrasar ou derrubar um vídeo do youtubeGen.**

Na medição havia só 5,4 GB livres: com o uso normal do PC, o próprio youtubeGen já poderia estar esperando, mesmo sem memes. A entrega 1.2 mede a RAM com o ComfyUI vazio e fechado.

Portanto, não basta uma fila educada. É preciso vigiar durante a geração e soltar a memória quando o youtubeGen pedir. Durante o carregamento de um modelo o ComfyUI pode demorar a obedecer ao cancelamento [inferência]; a entrega 2.4 mede isso e prevê encerrar o processo.

## 6. Pessoas, leis e plataformas

Isto é pesquisa, não parecer jurídico. Antes de vender, um advogado deve revisar o termo de autorização.

- **Imagem:** o [art. 20 do Código Civil](https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm) permite proibir o uso da imagem sem autorização quando atinge a honra ou tem fim comercial.
- **Menores:** o art. 14 da [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) exige o melhor interesse da criança e consentimento específico e destacado de um dos pais ou do responsável. O ECA Digital está em vigor desde março de 2026; o efeito sobre este serviço não foi verificado.
- **União Europeia:** quem publica vídeo realista manipulado por IA deve avisar, regra aplicável desde 2 de agosto de 2026 ([art. 50](https://artificialintelligenceact.eu/article/50/)). Sátira tem aviso mais leve, mas tem aviso.
- **Plataformas:** [TikTok](https://support.tiktok.com/en/using-tiktok/creating-videos/ai-generated-content) exige rótulo em conteúdo realista de IA; o Instagram passou a reduzir o alcance de quem não rotula ([TechCrunch](https://techcrunch.com/2026/12/02/instagram-cracks-down-on-undisclosed-realistic-ai-generated-content/)). No [YouTube](https://support.google.com/youtube/answer/7671399), a pessoa retratada pode pedir remoção, mesmo com rótulo.
- **Privacidade:** a geração é local, mas uma foto mostrada ao Claude ou à OpenAI sai do PC. Por padrão, o roteirista recebe só a descrição em texto. O agente embutido no ComfyUI envia telemetria à nuvem da Comfy, com o log indicando "sem conteúdo"; conferir como desligar na entrega 1.1.

## 7. Roteirista: Claude ou OpenAI

As [regras do Claude Code](https://code.claude.com/docs/en/legal-and-compliance) destinam a assinatura ao uso comum e individual, e pedem chave de API a quem constrói produtos ou serviços. O `/meme` usado pelo próprio usuário cabe na assinatura [inferência]. Um serviço automático para clientes deve usar API paga, de qualquer dos dois. O roteiro é texto curto, então o custo deve ser baixo, mas não foi calculado.

## 8. Riscos

| Risco | Chance | Impacto | Resposta |
|---|---|---|---|
| Meme derruba ou atrasa vídeo do youtubeGen | Alta sem controle | Alto | Entregas 2.3 e 2.4 antes de qualquer geração sem o usuário presente |
| Rosto muda entre cenas | Alta | Alto | Teste 3.1 com critério de aprovação; refazer cenas; roteiros com menos movimento |
| Lentidão por falta de RAM | Alta | Médio | Medir na 1.2, ajustar, depois decidir sobre RAM |
| Uso de imagem sem autorização válida | Média | Alto | Bloqueio por foto (2.2); revogação apaga os arquivos |
| Licença impede venda | Média | Alto | Conferir os textos antes de vender; alternativas Apache 2.0 |
| Atualização do Comfy muda porta ou modelo | Média | Médio | Conferir no início; guardar cópia do fluxo usado |
| Gasto acidental com geração paga | Baixa | Médio | Sem chave; ferramentas pagas bloqueadas |

**O que inviabilizaria:** rosto irreconhecível na maioria das cenas; tempo mediano acima de 20 minutos por clipe mesmo depois dos ajustes; ou impossibilidade de liberar a memória para o youtubeGen em tempo útil.
