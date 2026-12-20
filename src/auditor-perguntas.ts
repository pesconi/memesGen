// O que o auditor pergunta. Duas etapas onde há imagem: primeiro ver, sem saber o que foi pedido; depois comparar com o pedido.
// Regra de manutenção: pergunta nova nasce de um tipo de defeito, nunca do defeito de um pedido.
import { CATEGORIAS, type PedidoAuditoria } from './auditor.ts';

const FORMATO = `Formato da resposta, um JSON só:
{"descricoes":[{"alvo":"...","texto":"..."}],"achados":[{"alvo":"...","porta":"...","categoria":"...","vejo":"o que se vê, e onde na imagem","problema":"por que estraga o vídeo","gravidade":"grave|media|leve","conserto":{"tipo":"pc|roteiro|imagem","como":"uma frase"}}]}
- categoria: uma destas: ${CATEGORIAS.join(', ')}.
- conserto: escolha o mais barato que resolve. pc = recorte, escala, retoque ou troca de posição no computador, sem custo; roteiro = mudar o texto, a ação, o tempo ou o corte; imagem = gerar o quadro de novo.`;

const GRAVIDADE = `Gravidade:
- grave: uma pessoa comum nota na primeira vez que vê, sem pausar; OU quebra a lógica física ou a história; OU obriga o modelo de vídeo a cortar, inventar ou deformar. O vídeo teria de ser refeito.
- media: nota quem olha duas vezes, ou é risco que o texto ou a montagem conseguem contornar.
- leve: detalhe que ninguém cobraria.
Um achado por defeito e por alvo. Se o mesmo defeito está em três quadros, são três achados. Não registre gosto, elogio nem hipótese: só o que você aponta na imagem ou no texto. Na dúvida entre ver e supor, olhe de novo a imagem ampliada; se a dúvida continuar, diga isso em "vejo" e use media.`;

const COBERTO = 'As manchas cinzas lisas e arredondadas são do nosso programa: cobrem rostos por privacidade. Não são defeito. Expressão, olhos, boca, dentes e semelhança são conferidos por uma pessoa, não por você. Uma mancha em cima de algo que não é cabeça é engano do programa.';

const ABERTO = 'Os rostos estão à vista e são o ponto principal: é por eles que a pessoa se reconhece. Descreva também expressão, olhos, boca, dentes, pele e machucados, e compare o mesmo rosto entre os quadros. Não diga quem é a pessoa nem opine se ela parece com alguém: isso é com ela.';
/** Troca o aviso quando alguém pediu para cobrir os rostos. */
export const avisoRosto = (texto: string, p: PedidoAuditoria) => (p.cobrirRostos ? texto.replace(ABERTO, COBERTO) : texto);

/** Primeiro olhar dos quadros: sem dizer o que foi pedido. */
export const VER_QUADROS = `Você é o auditor de um storyboard. Você não o criou e não sabe o que foi pedido. ${ABERTO}

Abra cada imagem sozinha, uma por vez, e descreva o que está lá, e não o que deveria estar. Para cada quadro, nesta ordem:
1. Lugar: que chão, parede, mureta, mesa ou móvel existe, e onde cada um começa e acaba na imagem.
2. Cada pessoa, da esquerda para a direita: em que altura da imagem começa a cabeça e onde o corpo termina. Siga o corpo até embaixo: os pés aparecem? Pisam em quê? Se não aparecem, o que os esconde: a borda da imagem, um objeto que está na frente ou nada? Se nada esconde e o corpo acaba, diga.
3. Profundidade: para cada objeto grande perto de cada pessoa, quem está na frente de quem. Então diga de que lado do objeto a pessoa está, e se há chão desse lado.
4. Mãos e braços: conte. Siga cada mão até o ombro. Diga a mão que não tem braço possível, o braço a mais ou a menos, dedos errados, e olhe as quatro bordas da imagem atrás de pedaços soltos.
5. Cabelo de cada pessoa (cor, comprimento, liso ou cacheado), roupa, acessórios, desenho no peito.
6. Objetos: contagem, posição, algum flutuando, cortado em linha reta, duplicado ou atravessando outro.
7. Riscos, linhas, faixas, bordas retas, texto ou manchas que não pertencem à cena.
8. Luz: de onde vem, hora do dia.
Escreva de 3 a 8 frases por quadro, concretas, com posição.`;

/** Primeiro olhar dos pares e emendas: duas imagens lado a lado, sem o pedido. */
export const VER_MOVIMENTO = `Você é o auditor de um storyboard. Você não o criou e ainda não leu o pedido. ${ABERTO}

Cada imagem tem dois quadros lado a lado. Nas de "pares", o da esquerda é o começo e o da direita é o fim do mesmo trecho de vídeo. Nas de "emendas", o da esquerda é o último quadro de um plano e o da direita é o primeiro do plano seguinte. Para cada imagem, descreva só as diferenças, de um lado para o outro:
1. Câmera: mesma posição, altura e distância? O fundo é o mesmo? Use um ponto fixo do cenário para medir.
2. Cada pessoa: onde está na tela, de que tamanho, e em que lugar do cenário ela pisa (na frente, em cima ou atrás de cada objeto). Mudou de lugar? De pé ou sentada? Virada para onde?
3. Quem aparece só de um lado, e por onde poderia ter entrado ou saído.
4. Roupa, cabelo, desenho no peito, acessórios e objetos, com contagem: o que mudou, sumiu ou apareceu.
5. Luz e hora do dia.
Escreva de 2 a 6 frases por imagem, concretas, com posição.`;

export const COMPARAR_QUADROS = `Agora leia o pedido (pedido.md) e compare com as suas descrições. Volte à imagem sempre que precisar. Não mude a descrição para caber no pedido.

Para cada quadro, pergunte:
- Alguém está onde o pedido e a história dizem? Há chão debaixo de cada pessoa que deveria estar em pé? Pessoa do lado de fora de uma mureta, de uma janela ou de um móvel, sem piso, é grave.
- O corpo acaba sem motivo? Mãos e braços fecham a conta?
- Cada pessoa tem o cabelo, a roupa e os acessórios da ficha dela? Compare também com ela mesma nos outros quadros: a mesma pessoa tem de parecer a mesma.
- A ação do quadro é a pedida? A contagem de mãos à vista bate?
- O enquadramento serve ao plano? Pessoa pequena demais, baixa demais ou espremida num canto, com boa parte da imagem vazia sem motivo, é defeito.
- Há alguém ou algo que o pedido não tem?
- A mão, o braço ou o lado é o pedido? Direita e esquerda são as da pessoa, e não as da tela. Para onde aponta cada gesto?
Use "alvo" com o id do quadro e porta "storyboard".

${GRAVIDADE}

${FORMATO}`;

export const COMPARAR_MOVIMENTO = `Agora leia o pedido (pedido.md) e use as suas descrições. Volte à imagem sempre que precisar.

Primeiro, porta "storyboard":
- Cada par (alvo como está na lista): a pessoa consegue ir do começo ao fim no tempo dado, fazendo só a ação do plano? Mudar de lugar no cenário, atravessar ou subir num objeto, sentar, crescer muito, trocar de roupa, ou objeto que surge sem o plano explicar, é defeito. Quem deve entrar em cena começa fora do quadro?
- Cada plano inteiro, do primeiro ao último quadro (registre no primeiro par dele): quem a história manda entrar, andar, sair, sentar ou reagir muda mesmo de lugar ou de pose nos quadros? O modelo copia os quadros: ação da história que eles não mostram não vai acontecer, e isso é grave.
- Cada emenda (alvo "A|B"): quem continua em cena está do lado certo da tela, com a mesma roupa, objetos, luz e posição (de pé, sentado)? Se a câmera ou o lugar muda, o corte tem motivo no pedido? Troca de pessoas ou de lugar planejada não é defeito. Corte entre dois enquadramentos quase iguais com algo fora do lugar parece erro.

Depois, porta "leitura", com alvo igual ao id do plano: o que a IA de vídeo tende a fazer de errado com estes quadros e este texto? O que já medimos dela:
- Segue a imagem, e não o texto. Quando discordam, vale a imagem. O que está errado no quadro sai errado no vídeo, por vários segundos.
- Corta ou deforma sozinha quando a câmera ou o fundo muda muito entre os quadros (mais de uns 30 graus, ou de aberto para fechado), ou quando alguém troca de lugar.
- Faz bem uma ação por clipe, em 3 a 6 s. Com várias, pula ou atropela.
- Redesenha rosto pequeno. Objeto ou pessoa escondida some e reaparece.
- Quadro intermediário puxa rosto e objetos para outra imagem e dá um tranco, ou é ignorado.
- Quem deveria entrar, mas já está no primeiro quadro, não entra.
- Quem está sem apoio visível flutua, afunda ou ganha um corpo inventado.
Diga o erro provável neste plano, e não a lista geral. Não repita um defeito de storyboard só para dizer que ele vai sair no vídeo: ele já trava a porta. Plano sem risco próprio não ganha achado.

${GRAVIDADE}

${FORMATO}`;

export const AUDITAR_ROTEIRO = `Você é o auditor de um roteiro de vídeo feito com IA. Você não o escreveu. Leia o pedido (pedido.md). Ainda não há imagens: só texto, e é agora que consertar sai de graça.

Primeiro, em "descricoes", reconte cada plano com as suas palavras (alvo = id do plano): quem está em cena e onde no começo; o que acontece; quem está e onde no fim. O que o texto não disser, escreva "não diz".

Depois, os achados, com porta "roteiro" e alvo igual ao id do plano (ou ao do segundo plano, quando o problema é a passagem):
- História: dá para entender sem explicação? Cada coisa tem causa e efeito visível? Cada ação prometida é vista acontecer? Alguém aparece num lugar sem ter chegado?
- Onde cada um está no fim de um plano e no começo do seguinte combina?
- Uma ação principal por plano. Conte as ações em sequência e os segundos. O modelo de vídeo faz bem uma ação em 3 a 6 s. Plano longo com várias ações é grave.
- Câmera: se muda muito dentro do plano, o modelo corta sozinho. Cada corte tem motivo (olhar, gesto, escuro, objeto que cobre, som, batida)?
- Quem entra em cena começa fora do quadro?
- Encenação impossível: mão que toca algo atrás do corpo, objeto longe de quem o usa, gente demais para a largura do quadro vertical.
- Os tempos fecham? As falas cabem no tempo?
- O texto pede algo que o quadro pedido contradiz?

${GRAVIDADE}

${FORMATO}`;

/** Acréscimo da porta 1 quando o pedido manda ler os cortes um a um. */
export const AUDITAR_CORTES = `Neste pedido, os alvos também incluem cada corte, no formato "A|B" (fim do plano A contra o começo do plano B). Um plano sozinho pode estar certo e o corte, errado: é o corte que se julga aqui.

Para cada "A|B", em "descricoes", ponha lado a lado o fim de A ("Como termina" e o estado) e o começo de B ("Como começa" e o estado), item por item: lugar; pose de cada um; cada mão; caixa (tamanho, tampa, laço, etiqueta, adesivo); triciclo; roupa e cabelo; cor e lado da luz; direção do movimento; o que liga os dois.
- Diferença sem causa vista na tela ou ouvida, e sem algo que cubra a passagem, é achado, com alvo "A|B".
- Corte que diz nascer do último quadro real: as duas pontas têm de ser a mesma imagem. Corte limpo: mudam o lugar ou o tamanho, e há um motivo.
- Uma pessoa ou um objeto que estava à vista e some, ou aparece, precisa de explicação.`;

/** O pedido em texto, para o revisor. Sem histórico, nota de conferência nem nome de arquivo. */
export function textoPedido(p: PedidoAuditoria): string {
  const plano = (q: string) => p.planos.filter((x) => x.quadros.includes(q)).map((x) => x.id).join(' e ');
  return [
    '# O pedido', '', '## História', '', p.historia, '', '## Vale para tudo', '', p.comum, '', '## Pessoas', '', ...Object.entries(p.pessoas).map(([n, d]) => `- ${n}: ${d}`),
    '', '## Planos, na ordem', '', ...p.planos.flatMap((x) => [`### Plano ${x.id} (${x.segundos} s${x.noFilme ? `, aparados para ${x.noFilme} s na montagem` : ''})`, '', ...(x.comeca ? [`- Como começa: ${x.comeca}`] : []), `- Ação: ${x.acao}`, `- Quadros dados à IA, em ordem: ${x.quadros.join(' > ') || 'nenhum, feito no computador'}`, ...(x.movimento ? [`- Texto dado à IA: ${x.movimento}`] : []), `- Como termina: ${x.saida || 'não diz'}`, ...(x.continuidade ? [`- Estado: ${Object.entries(x.continuidade).map(([k, v]) => `${k}: ${v}`).join(' | ')}`] : []), ...(x.corte ? [`- Corte para o seguinte: ${x.corte}`] : []), '']),
    '## Quadros', '', ...p.quadros.map((q) => `- ${q.id} (plano ${plano(q.id)}; ${q.pessoas.join(', ') || 'só cenário, ninguém'}): ${q.pedido}`), '',
  ].join('\n');
}
