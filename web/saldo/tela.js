// Tela do saldo. Demonstração: as regras são as de src/saldo.ts, mas a "produção" é um filme já pronto e nada é cobrado.
const $ = (s) => document.querySelector(s), { plano, cenas, filme } = DADOS;
let eventos = [{ tipo: 'pagou', valor: precoTotal(plano) }], aviso = '', nota = 0, pedindo = false, defeito = false, vez = 0;
const dinheiro = (c) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: plano.moeda, minimumFractionDigits: c % 100 ? 2 : 0 }).format(c / 100);
const etapa = (id) => plano.etapas.find((e) => e.id === id);
const botao = (texto, acao, classe = 'principal') => `<button class="${classe}" data-acao="${acao}">${texto}</button>`;
const ROTEIRO = ['De joelhos na pedra, ele respira com dificuldade.', 'Uma sombra passa pelo rosto. Ele olha para cima.', 'Ao longe, algo enorme se move dentro da fumaça.', 'Ele cerra os dentes e decide.', 'De pé, fecha os olhos. Silêncio.', 'As pedras começam a subir em volta dele. A capa acorda.', 'Os olhos se abrem.', 'O chão cede. Ele já não está lá.', 'Ao longe, o impacto ilumina a fumaça.'];
const CURTO = { roteiro: 'Roteiro', cenas: 'Cenas', video: 'Vídeo', final: 'Final' };
const FAZER = { roteiro: 'Escrever o roteiro', cenas: 'Aprovar e criar as cenas', video: 'Aprovar e gerar o vídeo', final: 'Aprovar e finalizar' };
const ESPERA = { roteiro: 'Escrevendo a sua história…', cenas: 'Criando os rostos e as cenas…', video: 'Dando movimento às cenas…', final: 'Colocando som e acabamento…' };
const INCLUI = { roteiro: 'A história, cena por cena', cenas: 'Uma imagem de cada cena, com o rosto', video: 'O filme em movimento, para aprovar', final: 'Som, cor e o arquivo para o celular' };
const MOTIVO = { rosto: 'O rosto não ficou parecido', historia: 'A história não é o que eu queria', visual: 'Não gostei do visual', preco: 'Não quero gastar mais', outro: 'Outro motivo' };

function cabeca(c) {
  const largura = (e) => `style="flex:${e.preco}"`;
  $('.conta').innerHTML = `<div class="valores"><span class="saldo">${c.encerrada ? `Devolvido ${dinheiro(c.devolver)}` : `Saldo ${dinheiro(c.saldo)}`}</span><span class="usado">Usado ${dinheiro(c.usado)}${c.separado ? ` · separado ${dinheiro(c.separado)}` : ''}</span></div>
  <div class="trilho" role="img" aria-label="${c.entregues.length} de ${plano.etapas.length} etapas prontas. Usado ${dinheiro(c.usado)} de ${dinheiro(c.pago)}">${plano.etapas.map((e) => `<div class="trecho ${c.entregues.includes(e.id) ? 'usado' : c.fazendo === e.id ? 'fazendo' : ''}" ${largura(e)}><i></i></div>`).join('')}</div>
  <div class="nomes" aria-hidden="true">${plano.etapas.map((e) => `<span ${largura(e)} class="${(c.fazendo ?? c.proxima?.id) === e.id && !c.encerrada ? 'agora' : ''}">${CURTO[e.id]}</span>`).join('')}</div>`;
}
const imagens = () => `<div class="cenas">${cenas.map((s, i) => `<img src="${s}" alt="Cena ${i + 1}: ${ROTEIRO[i]}">`).join('')}</div>`;
const video = (previa) => `<div class="caixa-filme ${previa ? 'previa' : ''}"><video src="${filme}" controls playsinline preload="metadata" poster="${cenas[0]}"></video></div>`;
const RESULTADO = {
  roteiro: () => ['O seu roteiro', 'Leia com calma. Daqui saem as cenas.', `<ol class="roteiro">${ROTEIRO.map((t, i) => `<li><b>${i + 1}</b>${t}</li>`).join('')}</ol>`],
  cenas: () => ['Como cada cena vai ficar', 'Confira os rostos. É a última parada antes do vídeo.', imagens()],
  video: () => ['O filme em movimento', 'Prévia para você aprovar.', video(true)],
};
function acoes(c) {
  const ult = c.entregues.at(-1), e = c.proxima, preco = precoDaMudanca(plano, c, ult), resta = etapa(ult).mudancas - (c.mudancas[ult] ?? 0);
  return `<div class="acoes">${botao(`${FAZER[e.id]} · ${dinheiro(e.preco)}`, 'fazer')}<p class="custa">Depois sobram ${dinheiro(c.saldo - e.preco)}</p>
  ${!versoesRestantes(c, ult) ? `<p class="custa">Esta é a versão final desta etapa: cada uma vai até a ${VERSOES_MAXIMAS}ª.</p>` : `${botao('Quero mudar algo', 'mudar', 'secundario')}<p class="custa">Versão ${c.versoes[ult]} de ${VERSOES_MAXIMAS}. ${preco === 0 ? (resta === 1 ? '1 mudança incluída' : `${resta} mudanças incluídas`) : `Esta mudança custa ${dinheiro(preco)} a mais`}. Erro nosso não desconta.</p>`}
  ${botao('Encerrar o filme', 'parar', 'discreto')}</div>`;
}
function corpo(c) {
  const topo = aviso ? `<p class="aviso" role="status">${aviso}</p>` : '';
  if (c.encerrada) return `<h1 tabindex="-1">Filme encerrado</h1><p>Vamos devolver <strong>${dinheiro(c.devolver)}</strong> pela mesma forma de pagamento. O que já foi feito é seu: ${c.entregues.length ? c.entregues.map((x) => etapa(x).nome.toLowerCase()).join(', ') : 'nada chegou a ser produzido'}.</p><p>Obrigado por dizer o motivo. É com isso que a gente melhora.</p>`;
  if (c.parando) {
    const ult = c.entregues.at(-1);
    const TEXTO = { refazer: [`Refazer de graça: ${ult ? etapa(ult).nome.toLowerCase() : ''}`, 'Você diz o que incomodou e a gente refaz. Não desconta nada.'], caminho: ['Tentar outro caminho', 'Mandamos duas ideias novas para a história, sem custo. Você decide depois.'], conversa: ['Falar com uma pessoa', 'Alguém do estúdio responde por mensagem. O filme fica parado, sem gastar.'] };
    return `<h1 tabindex="-1">Antes de ir, uma proposta</h1><p>Você disse: “${MOTIVO[c.parando]}”.</p><div class="escolhas">${ofertas(c).map((o, i) => `<button class="${i ? '' : 'boa'}" data-acao="ficar:${o}"><b>${TEXTO[o][0]}</b><span>${TEXTO[o][1]}</span></button>`).join('')}</div><div class="acoes">${botao(`Encerrar e receber ${dinheiro(c.saldo)}`, 'encerrar', 'secundario')}</div>${c.separado ? `<p class="custa">A etapa em produção (${dinheiro(c.separado)}) já começou e conta como usada.</p>` : ''}`;
  }
  if (pedindo) return `<h1 tabindex="-1">O que não agradou?</h1><p>Se encerrar agora, você recebe ${dinheiro(c.saldo)} de volta.</p><div class="escolhas">${MOTIVOS.map((m) => `<button data-acao="motivo:${m}">${MOTIVO[m]}</button>`).join('')}</div><div class="acoes">${botao('Voltar ao filme', 'voltar', 'discreto')}</div>`;
  if (c.fazendo) return `<h1 tabindex="-1">${ESPERA[c.fazendo]}</h1><p>${dinheiro(c.separado)} separados. Só descontam quando a etapa sair.</p><div class="espera">Na vida real você pode fechar a página: a gente avisa.</div>${botao('Encerrar o filme', 'parar', 'discreto')}`;
  if (c.pronto) return `<h1 tabindex="-1">O seu filme está pronto</h1>${topo}${video(false)}<h2 style="margin-top:26px">Que nota você dá?</h2><div class="notas">${[1, 2, 3, 4, 5].map((n) => `<button data-acao="nota:${n}" aria-pressed="${n === nota}" aria-label="Nota ${n}">${n}</button>`).join('')}</div><p class="custa" style="margin-top:12px" role="status">${!nota ? '1 é ruim, 5 é excelente' : nota <= 3 ? 'Obrigado. Uma pessoa vai falar com você sobre isso.' : 'Obrigado!'}</p>`;
  if (!c.entregues.length) return `<h1 tabindex="-1">Conte a sua ideia</h1>${topo}<p>Cada etapa tem um preço fixo, que você vê antes. Pode parar quando quiser e receber o que sobrou.</p><label><span class="rotulo" style="margin-top:16px">A ideia do filme</span><textarea class="ideia">Um herói caído levanta, junta as forças e sai voando para enfrentar o inimigo.</textarea></label><ul class="precos">${plano.etapas.map((e) => `<li><span>${e.nome}<small>${INCLUI[e.id]}</small></span><b>${dinheiro(e.preco)}</b></li>`).join('')}</ul><div class="acoes">${botao(`${FAZER.roteiro} · ${dinheiro(c.proxima.preco)}`, 'fazer')}${botao('Encerrar o filme', 'parar', 'discreto')}</div>`;
  const [titulo, linha, meio] = RESULTADO[c.entregues.at(-1)]();
  return `<h1 tabindex="-1">${titulo}</h1>${topo}<p>${linha}</p>${meio}${acoes(c)}`;
}
function mostrar(focar = true) {
  const c = conta(plano, eventos);
  cabeca(c); $('main').innerHTML = corpo(c);
  $('.demo').innerHTML = `<span>Demonstração. Nada é cobrado.</span>${c.encerrada || c.pronto ? '<button data-acao="recomecar">Recomeçar</button>' : c.parando || pedindo ? '' : `<button data-acao="defeito">${defeito ? 'Erro marcado para a próxima' : 'Simular erro nosso'}</button>`}`;
  if (focar) { scrollTo(0, 0); $('main h1').focus({ preventScroll: true }); }
}
function fazer() {
  const id = conta(plano, eventos).proxima.id, minha = ++vez;
  eventos = acrescentar(plano, eventos, { tipo: 'iniciou', etapa: id });
  setTimeout(() => {
    const c = conta(plano, eventos);
    if (minha !== vez || c.fazendo !== id || c.parando) return;
    aviso = '';
    if (defeito) { defeito = false; eventos = acrescentar(plano, eventos, { tipo: 'falhou', etapa: id }); aviso = `Não saiu bom o bastante, então não mostramos nem descontamos. ${dinheiro(etapa(id).preco)} voltaram para o saldo.`; }
    else eventos = acrescentar(plano, eventos, { tipo: 'entregou', etapa: id });
    if (!pedindo) mostrar();
  }, 2200);
}
document.addEventListener('click', (ev) => {
  const a = ev.target.closest('[data-acao]')?.dataset.acao;
  if (!a) return;
  const [nome, valor] = a.split(':'), c = conta(plano, eventos);
  aviso = '';
  if (nome === 'fazer') { if (c.fazendo) return; fazer(); }
  else if (nome === 'mudar') { const ult = c.entregues.at(-1), preco = precoDaMudanca(plano, c, ult), falta = faltaParaMudar(plano, c, ult); if (preco && falta) eventos = acrescentar(plano, eventos, { tipo: 'pagou', valor: falta }); eventos = acrescentar(plano, eventos, { tipo: 'mudou', etapa: ult, culpa: 'cliente' }); aviso = preco ? `Mudança feita. Custou ${dinheiro(preco)}, pagos à parte.` : 'Mudança feita. Estava incluída, não descontou nada.'; }
  else if (nome === 'parar') pedindo = true;
  else if (nome === 'voltar') pedindo = false;
  else if (nome === 'motivo') { eventos = acrescentar(plano, eventos, { tipo: 'quis-parar', motivo: valor }); pedindo = false; }
  else if (nome === 'ficar') { eventos = acrescentar(plano, eventos, { tipo: 'ficou', oferta: valor }); aviso = { refazer: 'Etapa refeita de graça. O saldo não mudou.', caminho: 'Duas ideias novas a caminho. O saldo não mudou.', conversa: 'Uma pessoa vai falar com você. O filme está parado e o saldo não muda.' }[valor]; retomar(); }
  else if (nome === 'encerrar') eventos = acrescentar(plano, eventos, { tipo: 'encerrou' });
  else if (nome === 'nota') { nota = Number(valor); return mostrar(false); }
  else if (nome === 'defeito') { defeito = !defeito; return mostrar(false); }
  else if (nome === 'recomecar') { vez++; eventos = eventos.slice(0, 1); nota = 0; defeito = false; }
  if (nome === 'voltar') retomar();
  mostrar();
});
/** Quem desistiu de encerrar no meio de uma etapa volta a vê-la terminar. */
function retomar() {
  const id = conta(plano, eventos).fazendo;
  if (!id) return;
  const minha = ++vez;
  setTimeout(() => { if (minha !== vez || pedindo || conta(plano, eventos).parando) return; eventos = acrescentar(plano, eventos, { tipo: 'entregou', etapa: id }); mostrar(); }, 1200);
}
mostrar(false);
