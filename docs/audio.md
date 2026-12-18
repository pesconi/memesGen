# Trilha e efeitos (A7c)

`node scripts/audio-a7c.ts <tarefa> <seed> [...]` gera no ComfyUI local; tarefas: `trilha`, `sinos`, `passos`, `ohh`. `node scripts/audio-a7c.ts recortar` corta os trechos escolhidos para `cenas/a7/audio/pronto/`, que o acabamento (`docs/acabamento.md`) usa nas faixas `musica` e `efeitos`. Os pedidos (texto) e as sementes escolhidas estão no próprio script. Áudio fica fora do Git.

Cada geração pega a trava da placa, passa pelo porteiro, cancela se a RAM livre cair abaixo de 5 GB ou o youtubeGen precisar do PC, e libera a memória.

## Modelos (baixados em 2026-12-18, D6 itens 3 e 4; SHA-256 igual ao do Hugging Face)

| Uso | Arquivos (`ComfyUI-Shared/models`) | Repositório |
|---|---|---|
| Música | `unet/acestep_v1.5_xl_turbo_bf16`, `vae/ace_1.5_vae`, `clip/qwen_0.6b_ace15`, `clip/qwen_4b_ace15` | Comfy-Org/ace_step_1.5_ComfyUI_files |
| Efeitos | `checkpoints/stable_audio_3_medium`, `clip/t5gemma_b_b_ul2` | Comfy-Org/stable-audio-3 |

O `qwen3.5_2b` opcional (só reescreve o pedido) não foi baixado. Sem custom nodes.

Tempo medido (RX 7900 XTX): trilha de 30 s em cerca de 2 min (RAM livre mínima 5,6 GB, perto do limite de 5 GB); cada efeito em menos de 10 s.

## Licenças e uso comercial

Lidas em 2026-12-18. É leitura do texto, não parecer jurídico.

### ACE-Step 1.5 XL turbo (trilha)
- Licença **MIT** ([cartão do modelo](https://huggingface.co/ACE-Step/acestep-v15-xl-turbo), [LICENSE do projeto](https://github.com/ACE-Step/ACE-Step-1.5/blob/main/LICENSE)). O reempacotamento da Comfy-Org marca Apache-2.0; as duas permitem venda.
- **Uso comercial do áudio: permitido.** O cartão afirma isso e diz que o treino usou música licenciada, livre de direitos e sintética (afirmação dos autores, não conferida).
- Os autores pedem: conferir a originalidade do que for gerado (risco de semelhança de estilo), avisar que houve IA e não usar para infringir direitos.
- Não conferido: licença do Qwen3, base dos codificadores de texto.

### Stable Audio 3 Medium (efeitos)
- **Stability AI Community License** ([cartão](https://huggingface.co/stabilityai/stable-audio-3-medium), [acordo](https://stability.ai/community-license-agreement), [resumo](https://stability.ai/license)).
- **Uso comercial do áudio: permitido com condições.** Grátis só para quem fatura menos de **US$ 1 milhão por ano**; uso comercial exige **registro** em <https://stability.ai/community-license>. Acima do limite a licença acaba e é preciso a licença Enterprise. O que for gerado é do usuário.
- A exigência de "Powered by Stability AI" é para quem distribui o modelo, derivados ou produtos que os usam; o texto não cita o áudio gerado (leitura nossa).
- Traz o codificador T5Gemma, sob os [termos do Gemma](https://ai.google.dev/gemma/terms), com restrições de uso (não lidas).
- Não conferido: o `LICENSE.md` do próprio repositório do Stable Audio 3, que o cartão aponta junto com o acordo lido.

### Antes de vender
(Atualizado pela S1 em 2026-12-18: o `LICENSE.md` e os termos do Gemma foram lidos; ver `operacao.md` seção 7.4. Resta só o registro na Stability.)

1. Registrar o uso comercial na Stability (passo do usuário).
2. Ler o `LICENSE.md` do Stable Audio 3 e os termos do Gemma, junto com a revisão jurídica da fase D.
3. Manter o aviso de IA no vídeo.

Hoje vale a D2 (uso próprio, sem vender): nada acima bloqueia.
