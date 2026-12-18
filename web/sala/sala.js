// A página do cliente: uma etapa por vez. Todo texto entra por textContent, nunca como HTML.
import { TEXTOS } from './textos.js';

const BASE = `/s/${location.pathname.split('/')[2]}`;
const topo = document.getElementById('topo'), tela = document.getElementById('tela'), folha = document.getElementById('folha'), aviso = document.getElementById('aviso');
const LETRA = 'ABCDEFGHIJ';

let s; // o que o servidor contou
let T; // textos no idioma da página
let vendo = null; // etapa que a pessoa abriu para rever; nulo = a etapa da vez
let parar = () => {}; // encerra o que a tela anterior deixou andando
const local = { capaVista: false, papel: null, escolhas: {}, quadro: 0, junto: false };

// ---------- base ----------

/** Cria um elemento. `x`: propriedades; as que começam com "on" são eventos. */
function el(tag, x = {}, ...filhos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(x)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k in e && typeof v !== 'string') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...filhos.flat().filter((f) => f !== null && f !== undefined && f !== false));
  return e;
}
const botao = (texto, fazer, classe = 'principal') => el('button', { type: 'button', class: classe, onclick: async (ev) => {
  const b = ev.currentTarget;
  if (b.getAttribute('aria-busy')) return;
  b.setAttribute('aria-busy', 'true');
  try { await fazer(); } finally { b.removeAttribute('aria-busy'); }
} }, texto);
const imagem = (versao, alt, classe) => el('img', { src: `${BASE}/arquivo/${versao}`, alt, class: classe, draggable: 'false' });
const idiomaSalvo = () => { try { return localStorage.getItem('idioma'); } catch { return null; } };

let relogioAviso;
function avisar(texto) {
  aviso.textContent = texto;
  aviso.classList.add('aparece');
  clearTimeout(relogioAviso);
  relogioAviso = setTimeout(() => aviso.classList.remove('aparece'), 5000);
}
const textoErro = (codigo) => T.erros[codigo] ?? T.erros.erro;

async function chamar(rota, corpo, tipo) {
  let r;
  try {
    r = await fetch(`${BASE}/${rota}`, corpo === undefined ? {} : { method: 'POST', headers: { 'content-type': tipo ?? 'application/json' }, body: tipo ? corpo : JSON.stringify(corpo) });
  } catch { throw new Error('rede'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.erro ?? 'erro');
  return d;
}
/** Manda e mostra o novo estado. Devolve se deu certo. */
async function mandar(rota, corpo) {
  try { s = await chamar(rota, corpo); return true; } catch (e) {
    avisar(textoErro(e.message));
    if (e.message === 'mudou') await atualizar();
    return false;
  }
}
async function atualizar() {
  try { s = await chamar('estado'); mostrar(); } catch (e) { if (e.message === 'link') location.reload(); else avisar(textoErro(e.message)); }
}

// ---------- folha que sobe de baixo ----------

let voltarFoco;
function abrirFolha(titulo, ...conteudo) {
  if (folha.hidden) voltarFoco = document.activeElement;
  const t = el('h2', { id: 'folha-titulo', tabindex: '-1' }, titulo);
  folha.replaceChildren(el('div', { class: 'fundo', onclick: fecharFolha }), el('section', { class: 'cartao', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'folha-titulo' }, el('button', { type: 'button', class: 'x', 'aria-label': T.fechar, onclick: fecharFolha }, '×'), t, ...conteudo));
  folha.hidden = false;
  topo.inert = tela.inert = true;
  t.focus();
}
function fecharFolha() {
  folha.hidden = true;
  folha.replaceChildren();
  topo.inert = tela.inert = false;
  voltarFoco?.focus?.();
}
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !folha.hidden) fecharFolha(); });
/** Pergunta simples, com um "sim" claro. */
function perguntar(titulo, texto, sim, fazer, classe) {
  abrirFolha(titulo, el('p', {}, texto), el('div', { class: 'acoes' }, botao(sim, async () => { await fazer(); }, classe), botao(T.cancelar, fecharFolha, 'discreto')));
}

// ---------- topo e caminho ----------

const atual = () => s.etapas.find((e) => e.estado === 'atual');
function desenharTopo() {
  const e = atual(), n = s.etapas.indexOf(e) + 1, minha = e?.vez === 'cliente';
  topo.replaceChildren(el('button', { type: 'button', class: 'caminho', onclick: abrirCaminho, 'aria-label': T.caminho },
    el('span', { class: 'barras', 'aria-hidden': 'true' }, s.etapas.map((x) => el('i', { class: x.estado }))),
    el('span', { class: 'linha' },
      el('span', {}, e ? `${T.parte(n, s.etapas.length)} · ${T.etapas[e.nome]}` : T.pronto),
      el('strong', { class: minha ? 'vez minha' : 'vez' }, e ? (minha ? T.suaVez : T.nossaVez) : ''))));
  topo.hidden = false;
}
/** O que já foi, o que falta agora e o que vem depois. */
function abrirCaminho() {
  const podeRever = s.entregue ? {} : { historia: s.fechado, heroi: !!s.heroi, storyboard: s.quadros.length > 0, previa: !!s.previa };
  abrirFolha(T.caminho,
    el('ol', { class: 'etapas' }, s.etapas.map((e) => el('li', { class: e.estado },
      el('div', {}, el('strong', {}, T.etapas[e.nome]), el('small', {}, e.estado === 'desligada' ? T.desligado : e.estado === 'feita' ? T.feita : `${e.estado === 'atual' ? T.agora : T.depois}. ${T.falta[e.nome]}`)),
      e.estado === 'feita' && podeRever[e.nome] ? el('button', { type: 'button', class: 'mini', onclick: () => { vendo = e.nome; local.quadro = 0; local.junto = false; fecharFolha(); mostrar(); } }, T.rever) : null))),
    el('div', { class: 'rodape' },
      el('button', { type: 'button', class: 'elo', onclick: abrirPrivacidade }, T.privacidade),
      el('button', { type: 'button', class: 'elo', onclick: () => { const i = T === TEXTOS.pt ? 'en' : 'pt'; try { localStorage.setItem('idioma', i); } catch { /* sem memória: vale só agora */ } falar(i); fecharFolha(); mostrar(); } }, T.idioma)));
}
function abrirPrivacidade() {
  abrirFolha(T.privacidade, el('p', {}, T.privacidadeTexto), el('p', { class: 'nota' }, T.ateDia(dia(s.apagaEm))), botao(T.apagarTudo, () => perguntar(T.apagarTudo, T.apagarCerteza, T.apagarSim, async () => {
    try { await chamar('apagar', { confirmo: true }); } catch (e) { avisar(textoErro(e.message)); return; }
    fecharFolha(); parar(); topo.hidden = true; clearInterval(batida);
    tela.replaceChildren(el('section', { class: 'recado' }, el('h1', {}, T.apagado), el('p', {}, T.apagadoTexto)));
  }, 'perigo'), 'discreto'));
}
const dia = (iso) => new Intl.DateTimeFormat(T === TEXTOS.pt ? 'pt-BR' : 'en-US', { day: 'numeric', month: 'long' }).format(new Date(iso));
function falar(i) { T = TEXTOS[i] ?? TEXTOS.pt; document.documentElement.lang = i; document.title = T.nome; }

// ---------- qual tela ----------

function mostrar() {
  parar(); parar = () => {};
  desenharTopo();
  const e = atual(), etapa = vendo ?? e?.nome ?? 'entrega';
  const espera = !vendo && e?.vez === 'estudio';
  document.body.dataset.etapa = espera ? 'espera' : etapa;
  const desenhar = { historia: telaHistoria, pessoas: telaPessoas, heroi: telaHeroi, storyboard: telaImagens, previa: telaPrevia, filme: telaFilme, entrega: telaEntrega }[etapa];
  tela.replaceChildren(...[].concat(espera ? telaEspera(etapa) : desenhar()).filter(Boolean));
  tela.scrollTop = 0;
  scrollTo(0, 0);
}
const voltarAgora = () => (vendo ? botao(T.voltar, () => { vendo = null; mostrar(); }, 'discreto') : null);
const cabeca = (titulo, texto) => el('header', { class: 'cabeca' }, el('h1', {}, titulo), texto ? el('p', {}, texto) : null);

// ---------- espera ----------

function telaEspera(etapa) {
  const i = s.etapas.findIndex((e) => e.nome === etapa), depois = s.etapas.slice(i + 1).find((e) => e.estado === 'depois');
  const fundo = s.heroi?.escolhida ? `${BASE}/arquivo/${s.heroi.escolhida}` : `${BASE}/cena/capa`;
  return el('section', { class: 'cheia' },
    el('img', { src: fundo, alt: '', class: 'fundo-cheio respira' }),
    el('div', { class: 'sobre' },
      el('h1', {}, T.espera[etapa]), el('p', {}, T.esperaTexto),
      s.emAnalise ? el('p', { class: 'nota' }, T.emAnalise) : s.mudancaRecebida ? el('p', { class: 'nota' }, T.mudancaRecebida) : null,
      depois ? el('p', { class: 'seguir' }, el('strong', {}, `${T.aSeguir}: ${T.etapas[depois.nome]}. `), T.falta[depois.nome]) : null,
      el('div', { class: 'acoes' },
        etapa === 'filme' && s.filme ? botao(T.filmeTitulo, () => { vendo = 'filme'; mostrar(); }, 'secundario') : null,
        s.quadros.length && etapa !== 'historia' ? botao(T.verDeNovo, () => { vendo = 'storyboard'; local.junto = false; mostrar(); }, 'secundario') : null,
        botao(T.rascunhoDeNovo, atualizar, 'discreto'))));
}

// ---------- 1. história ----------

function telaHistoria() {
  if (!s.fechado && !local.capaVista && s.campos.every((c) => !c.valor)) return telaCapa();
  if (s.textoNovo) return telaTextoNovo();
  const campos = s.campos.map((c) => {
    const conta = el('small', { class: 'conta' }, T.letras([...c.valor].length, c.max));
    const entrada = el('input', { id: `c-${c.chave}`, type: 'text', maxlength: String(c.max), value: c.valor, autocomplete: 'off', 'aria-describedby': `a-${c.chave}`, oninput: () => { conta.textContent = T.letras([...entrada.value].length, c.max); } });
    return { chave: c.chave, entrada, caixa: el('div', { class: 'campo' }, el('label', { for: `c-${c.chave}` }, c.pergunta), entrada, el('div', { class: 'ajuda' }, el('small', { id: `a-${c.chave}` }, c.ajuda, ' ', T.exemplo(c.exemplo)), conta)) };
  });
  const ler = () => Object.fromEntries(campos.map((c) => [c.chave, c.entrada.value.trim().replace(/\s+/g, ' ')]));
  const faltando = () => { const c = campos.find((x) => !x.entrada.value.trim()); if (c) { avisar(T.erros.texto_invalido); c.entrada.focus(); } return !!c; };
  const enviar = async () => {
    if (faltando()) return;
    if (s.fechado) return pedirMudanca({ tipo: 'textos', textos: ler() });
    if (await mandar('historia', { textos: ler() })) mostrar();
  };
  return [el('img', { src: `${BASE}/cena/capa`, alt: '', class: 'faixa' }), el('section', { class: 'miolo' },
    cabeca(s.fechado ? T.historiaMudar : T.historiaTitulo, s.sinopse),
    s.textoRecusado ? el('p', { class: 'alerta' }, T.textoRecusado) : null, s.textoEmLeitura ? el('p', { class: 'alerta' }, T.textoLendo) : null,
    campos.map((c) => c.caixa), el('div', { class: 'acoes' }, botao(s.fechado ? T.verEfeito : T.continuar, enviar), voltarAgora()))];
}
function telaCapa() {
  return el('section', { class: 'cheia' }, el('img', { src: `${BASE}/cena/capa`, alt: '', class: 'fundo-cheio respira' }),
    el('div', { class: 'sobre' }, el('h1', { class: 'titulo-filme' }, s.titulo), el('p', {}, s.sinopse), el('div', { class: 'acoes' }, botao(T.comecar, () => { local.capaVista = true; mostrar(); }))));
}
function telaTextoNovo() {
  const { versao, textos } = s.textoNovo;
  return [el('img', { src: `${BASE}/cena/capa`, alt: '', class: 'faixa' }), el('section', { class: 'miolo' }, cabeca(T.textoNovo, T.textoNovoAjuda),
    el('dl', { class: 'textos' }, s.campos.map((c) => el('div', {}, el('dt', {}, c.pergunta), el('dd', {}, textos[c.chave]), textos[c.chave] !== c.valor ? el('dd', { class: 'antes' }, c.valor) : null))),
    el('div', { class: 'acoes' }, botao(T.usarTexto, async () => { if (await mandar('aprovar', { versoes: [versao] })) { vendo = null; mostrar(); } }), botao(T.manterTexto, async () => { if (await mandar('texto/manter', {})) { vendo = null; mostrar(); } }, 'discreto')))];
}

// ---------- 2. pessoas ----------

function telaPessoas() {
  const p = s.pessoas.find((x) => x.papel === local.papel);
  if (p) return p.autorizada ? telaFotos(p) : telaAutorizacao(p);
  const todas = s.pessoas.every((x) => x.fotos.length);
  return el('section', { class: 'miolo alto' }, cabeca(T.pessoasTitulo, T.pessoasAjuda),
    el('ul', { class: 'pessoas' }, s.pessoas.map((x) => el('li', {}, el('button', { type: 'button', onclick: () => { local.papel = x.papel; mostrar(); } },
      x.fotos.length ? el('img', { src: `${BASE}/foto/${x.fotos[0]}`, alt: '' }) : el('span', { class: 'vaga', 'aria-hidden': 'true' }, '+'),
      el('span', {}, el('strong', {}, x.nome), el('small', {}, x.dica)), el('em', { class: x.fotos.length ? 'ok' : '' }, x.fotos.length ? T.fotosN(x.fotos.length) : T.faltaPessoa))))),
    el('p', { class: 'nota' }, T.fotosGuarda),
    el('div', { class: 'acoes' }, todas ? botao(T.fecharPessoas, () => perguntar(T.fecharPessoas, T.fecharCerteza, T.confirmar, async () => { if (await mandar('pessoas/fechar', {})) { fecharFolha(); mostrar(); } })) : null));
}
const voltarPessoas = () => botao(T.voltar, () => { local.papel = null; mostrar(); }, 'discreto');
function telaAutorizacao(p) {
  const nome = el('input', { id: 'apelido', type: 'text', maxlength: '40', autocomplete: 'off' });
  const marca = (id, texto) => { const c = el('input', { id, type: 'checkbox' }); return { c, linha: el('label', { class: 'marca', for: id }, c, el('span', {}, texto)) }; };
  const adulto = marca('adulto', T.adulto), aceitou = marca('aceitou', T.aceitou);
  return el('section', { class: 'miolo alto' }, cabeca(p.nome, p.dica),
    el('div', { class: 'campo' }, el('label', { for: 'apelido' }, T.comoChama), nome, el('div', { class: 'ajuda' }, el('small', {}, T.comoChamaAjuda))), adulto.linha, aceitou.linha, el('p', { class: 'nota' }, T.fotosGuarda),
    el('div', { class: 'acoes' }, botao(T.irFotos, async () => { if (await mandar(`pessoas/${p.papel}/autorizar`, { apelido: nome.value.trim(), adulto: adulto.c.checked, aceitou: aceitou.c.checked })) mostrar(); }), voltarPessoas()));
}
/** O próprio celular abre, vira e diminui a foto. Sai daqui um JPEG sem local nem data. */
async function prepararFoto(arquivo) {
  const b = await createImageBitmap(arquivo, { imageOrientation: 'from-image' }), k = Math.min(1, 3000 / Math.max(b.width, b.height));
  const c = el('canvas', { width: Math.round(b.width * k), height: Math.round(b.height * k) });
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
  b.close();
  const r = await new Promise((ok) => { c.toBlob(ok, 'image/jpeg', 0.93); });
  if (!r) throw new Error('foto_tipo');
  return r;
}
function telaFotos(p) {
  const botaoTexto = el('span', {}, T.juntarFotos);
  const escolher = el('input', { type: 'file', accept: 'image/*', multiple: true, id: 'arquivos', onchange: async () => {
    const lista = [...escolher.files].slice(0, s.fotosMax - p.fotos.length);
    if (escolher.files.length > lista.length) avisar(T.erros.fotos_demais);
    escolher.disabled = true;
    for (const [i, f] of lista.entries()) {
      botaoTexto.textContent = T.enviando(i + 1, lista.length);
      try { s = await chamar(`pessoas/${p.papel}/fotos`, await prepararFoto(f).catch(() => { throw new Error('foto_tipo'); }), 'image/jpeg'); } catch (e) { avisar(textoErro(e.message)); }
    }
    mostrar();
  } });
  return el('section', { class: 'miolo alto' }, cabeca(p.nome, T.fotosAjuda),
    el('ul', { class: 'fotos' }, p.fotos.map((f, i) => el('li', {}, el('img', { src: `${BASE}/foto/${f}`, alt: `${i + 1}` }), el('button', { type: 'button', 'aria-label': T.tirarFoto, onclick: async () => { if (await mandar(`fotos/${f}/tirar`, {})) mostrar(); } }, '×'))),
      p.fotos.length < s.fotosMax ? el('li', {}, el('label', { class: 'juntar', for: 'arquivos' }, el('b', { 'aria-hidden': 'true' }, '+'), botaoTexto, escolher)) : null),
    p.fotos.length && p.fotos.length < 3 ? el('p', { class: 'nota' }, T.poucas) : null,
    el('div', { class: 'acoes' }, p.fotos.length ? botao(T.continuar, () => { local.papel = null; mostrar(); }) : voltarPessoas(),
      botao(T.tirarPessoa, () => perguntar(T.tirarPessoa, T.tirarPessoaCerteza, T.tirarPessoa, async () => { if (await mandar(`pessoas/${p.papel}/tirar`, {})) { local.papel = null; fecharFolha(); mostrar(); } }, 'perigo'), 'discreto')));
}

// ---------- 3 e 4. imagens ----------

const pendente = (q) => q.opcoes.some((o) => o.nova);
const escolhaDe = (q) => q.opcoes.find((o) => o.versao === local.escolhas[q.chave])?.versao ?? (pendente(q) ? null : q.escolhida);

/** Uma imagem grande, as letras e duas ações. `aoEscolher` recebe a versão. */
function escolher(q, rotulo, aoEscolher) {
  let i = Math.max(0, q.opcoes.findIndex((o) => o.versao === (escolhaDe(q) ?? q.escolhida)));
  const varias = q.opcoes.length > 1, foto = el('img', { class: 'fundo-cheio', draggable: 'false' });
  const letras = el('div', { class: 'letras', role: 'group' }), acoes = el('div', { class: 'acoes lado' });
  const secao = el('section', { class: 'cheia imagem' }, foto, letras, el('div', { class: 'sobre' }, rotulo ? el('small', { class: 'rotulo' }, rotulo) : null, el('h1', {}, q.titulo), q.texto ? el('p', {}, q.texto) : null, q.emAjuste ? el('p', { class: 'nota' }, pendente(q) ? T.refazendo : T.refazendoUma) : null, acoes));
  const trocar = (n) => {
    i = (n + q.opcoes.length) % q.opcoes.length;
    const o = q.opcoes[i], escolhida = escolhaDe(q) === o.versao;
    foto.src = `${BASE}/arquivo/${o.versao}`;
    foto.alt = varias ? `${q.titulo}. ${T.opcao(LETRA[i])}` : q.titulo;
    letras.replaceChildren(...(varias ? q.opcoes.map((x, n2) => el('button', { type: 'button', 'aria-pressed': String(n2 === i), 'aria-label': T.opcao(LETRA[n2]), class: escolhaDe(q) === x.versao ? 'marcada' : '', onclick: () => trocar(n2) }, LETRA[n2])) : []));
    acoes.replaceChildren(
      botao(escolhida && !pendente(q) ? T.continuar : varias ? T.escolherEsta(LETRA[i]) : T.gostei, () => aoEscolher(o.versao)),
      ...(q.emAjuste ? [] : [botao(T.algoErrado, () => apontar(q, o.versao, secao), 'secundario')]));
  };
  let x0 = null;
  foto.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
  foto.addEventListener('pointerup', (e) => { if (varias && x0 !== null && Math.abs(e.clientX - x0) > 45) trocar(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
  trocar(i);
  return secao;
}

function telaHeroi() {
  return [escolher(s.heroi, T.etapas.heroi, async (versao) => {
    if (vendo && !pendente(s.heroi)) { vendo = null; mostrar(); return; }
    if (await mandar('aprovar', { versoes: [versao] })) { vendo = null; mostrar(); }
  }), vendo ? el('div', { class: 'canto' }, voltarAgora()) : null];
}

function telaImagens() {
  const qs = s.quadros;
  if (local.junto) return telaJunto();
  const q = qs[Math.min(local.quadro, qs.length - 1)];
  return [escolher(q, T.cena(qs.indexOf(q) + 1, qs.length), (versao) => {
    local.escolhas[q.chave] = versao;
    const faltam = qs.findIndex((x, i) => i > local.quadro && escolhaDe(x) === null);
    if (faltam >= 0) local.quadro = faltam; else local.junto = true;
    mostrar();
  }), el('div', { class: 'canto' }, botao(T.rever2, () => { local.junto = true; mostrar(); }, 'discreto'))];
}
function telaJunto() {
  const faltam = s.quadros.filter((q) => pendente(q) && !q.emAjuste && escolhaDe(q) === null).length;
  const versoes = s.quadros.filter(pendente).map(escolhaDe).filter((v) => v !== null), ajuste = s.quadros.some((q) => q.emAjuste);
  return el('section', { class: 'miolo alto' }, cabeca(T.rever2, T.reverAjuda),
    el('ul', { class: 'grade' }, s.quadros.map((q, i) => el('li', {}, el('button', { type: 'button', onclick: () => { local.quadro = i; local.junto = false; mostrar(); } },
      imagem(escolhaDe(q) ?? q.opcoes[0].versao, q.titulo, escolhaDe(q) === null ? 'apagada' : ''), el('span', {}, el('strong', {}, q.titulo), q.emAjuste ? el('small', {}, T.refazendoUma) : escolhaDe(q) === null ? el('small', { class: 'falta' }, T.faltaPessoa) : null))))),
    faltam ? el('p', { class: 'nota' }, T.faltamEscolher(faltam)) : null,
    el('div', { class: 'acoes' }, versoes.length && (!faltam || ajuste) ? botao(ajuste ? T.aprovarProntas : T.aprovarImagens, async () => { if (await mandar('aprovar', { versoes })) { local.escolhas = {}; local.junto = false; local.quadro = 0; vendo = null; mostrar(); } }) : null, voltarAgora()));
}

// ---------- pedir mudança ----------

/** Toque no ponto que incomoda; depois, o motivo. */
function apontar(q, versao, secao) {
  const foto = secao.querySelector('img'), dica = el('div', { class: 'dica' }, el('p', {}, T.toqueOnde), el('div', {}, botao(T.semPonto, () => escrever(), 'secundario'), botao(T.cancelar, () => mostrar(), 'discreto')));
  secao.classList.add('apontando');
  secao.append(dica);
  const escrever = (ponto) => perguntarMotivo(T.oQueIncomoda, (motivo) => ({ tipo: 'imagem', versao, ...ponto, motivo }), null, () => secao.querySelector('.ponto')?.remove());
  foto.addEventListener('click', (e) => {
    secao.querySelector('.ponto')?.remove();
    const r = foto.getBoundingClientRect(), p = pontoNaImagem(foto, e.clientX - r.left, e.clientY - r.top);
    if (!p) return;
    const marca = el('i', { class: 'ponto' });
    marca.style.left = `${e.clientX - r.left}px`;
    marca.style.top = `${e.clientY - r.top}px`;
    secao.append(marca);
    escrever(p);
  });
}
/** A imagem aparece inteira, com sobra nas bordas: converte o toque para a posição na imagem, de 0 a 1. Na sobra não há ponto. */
function pontoNaImagem(foto, x, y) {
  if (!foto.naturalWidth) return null;
  const k = Math.min(foto.clientWidth / foto.naturalWidth, foto.clientHeight / foto.naturalHeight);
  const px = (x + (foto.naturalWidth * k - foto.clientWidth) / 2) / (foto.naturalWidth * k), py = (y + (foto.naturalHeight * k - foto.clientHeight) / 2) / (foto.naturalHeight * k);
  const dentro = (v) => v >= 0 && v <= 1, curto = (v) => Math.round(v * 1000) / 1000;
  return dentro(px) && dentro(py) ? { x: curto(px), y: curto(py) } : null;
}
function perguntarMotivo(titulo, alvo, antes) {
  const texto = el('textarea', { id: 'motivo', rows: 3, maxlength: '400', 'aria-label': T.oQueIncomoda, placeholder: T.motivoAjuda });
  abrirFolha(titulo, antes, texto, el('div', { class: 'acoes' }, botao(T.verEfeito, () => { if (!texto.value.trim()) { avisar(T.erros.falta_motivo); texto.focus(); return; } return pedirMudanca(alvo(texto.value.trim())); })));
  texto.focus();
}
/** Mostra o que será refeito e se custa, e só então pede. */
async function pedirMudanca(alvo) {
  let e;
  try { e = await chamar('mudanca/prever', { alvo }); } catch (erro) { avisar(textoErro(erro.message)); return; }
  const partes = [e.imagens ? T.imagens(e.imagens) : null, e.cenas ? T.cenas(e.cenas) : null, e.filme ? T.aMontagem : null].filter(Boolean);
  const lista = partes.length > 1 ? `${partes.slice(0, -1).join(', ')}${T.e}${partes.at(-1)}` : partes[0];
  abrirFolha(T.efeitoTitulo,
    e.decidir ? el('p', { class: 'efeito' }, T.decidir) : el('div', { class: 'efeito' }, lista ? el('p', {}, `${T.refaz} `, el('strong', {}, lista), '.') : el('p', {}, T.nadaRefaz), lista ? el('p', { class: 'nota' }, T.restoIgual) : null, el('p', { class: 'custo' }, e.custo === 'nenhum' ? T.custoNenhum : T.custoEstudio)),
    el('div', { class: 'acoes' }, botao(T.pedirIsto, async () => {
      const deu = await mandar('mudanca/pedir', { alvo, assinatura: e.assinatura });
      fecharFolha();
      if (deu) { avisar(T.pedido); if (alvo.tipo === 'imagem') local.escolhas = Object.fromEntries(Object.entries(local.escolhas).filter(([, v]) => v !== alvo.versao)); else vendo = null; }
      mostrar();
    }), botao(T.cancelar, () => { fecharFolha(); mostrar(); }, 'discreto')));
}

// ---------- 5. prévia ----------

function telaPrevia() {
  const cenas = s.previa.cenas.flatMap((c) => (c.cena ? [{ ...c, src: `${BASE}/cena/${c.cena}` }] : c.quadros.map((q) => ({ ...c, segundos: c.segundos / c.quadros.length, src: `${BASE}/arquivo/${q.versao}`, chave: q.chave }))));
  for (const c of cenas) { const i = new Image(); i.src = c.src; }
  const foto = el('img', { class: 'fundo-cheio', src: cenas[0].src, alt: '' }), titulo = el('h1', {}), texto = el('p', {}), acoes = el('div', { class: 'acoes' });
  const barras = cenas.map(() => el('i', {}, el('b', {}))), tocador = el('div', { class: 'barras-previa', 'aria-hidden': 'true' }, barras);
  const sobre = el('div', { class: 'sobre' }, titulo, texto, acoes), secao = el('section', { class: 'cheia imagem previa' }, foto, tocador, sobre);
  let i = -1, passou = 0, antes = 0, andando = false, quadro = 0;
  parar = () => { andando = false; cancelAnimationFrame(quadro); };
  const cena = (n) => {
    i = n; passou = 0;
    const c = cenas[i];
    foto.src = c.src; foto.alt = c.titulo; titulo.textContent = c.titulo; texto.textContent = c.texto;
    foto.classList.remove('anda'); void foto.offsetWidth; foto.classList.add('anda');
    foto.style.animationDuration = `${c.segundos + 1}s`;
    barras.forEach((b, k) => { b.firstChild.style.transform = `scaleX(${k < i ? 1 : 0})`; });
  };
  const controles = () => acoes.replaceChildren(el('div', { class: 'tocador' },
    el('button', { type: 'button', 'aria-label': T.anterior, onclick: () => cena(Math.max(0, i - 1)) }, '‹'),
    el('button', { type: 'button', 'aria-label': andando ? T.pausar : T.seguir, onclick: () => { if (andando) parar(); else comecar(); secao.classList.toggle('parada', !andando); controles(); } }, andando ? '❚❚' : '►'),
    el('button', { type: 'button', 'aria-label': T.proxima, onclick: () => { if (i + 1 < cenas.length) cena(i + 1); else fim(); } }, '›')));
  const passo = (t) => {
    if (!andando) return;
    passou += Math.min(0.1, (t - antes) / 1000); antes = t;
    barras[i].firstChild.style.transform = `scaleX(${Math.min(1, passou / cenas[i].segundos)})`;
    if (passou >= cenas[i].segundos) { if (i + 1 < cenas.length) cena(i + 1); else { fim(); return; } }
    quadro = requestAnimationFrame(passo);
  };
  const comecar = () => { andando = true; antes = performance.now(); quadro = requestAnimationFrame(passo); };
  const tocar = () => { secao.classList.remove('fim', 'parada'); cena(0); comecar(); controles(); };
  const fim = () => {
    parar(); secao.classList.add('fim');
    titulo.textContent = T.previaFim; texto.textContent = '';
    acoes.replaceChildren(s.previa.aprovada ? voltarAgora() ?? '' : botao(T.aprovarPrevia, async () => { if (await mandar('previa/aprovar', { base: s.previa.base })) { vendo = null; mostrar(); } }),
      botao(T.mudarCena, () => { vendo = 'storyboard'; local.junto = true; mostrar(); }, 'secundario'), botao(T.tocarDeNovo, tocar, 'discreto'));
  };
  titulo.textContent = T.previaTitulo; texto.textContent = T.previaAjuda;
  acoes.append(botao(T.tocar, tocar), ...(vendo ? [voltarAgora()] : []));
  return secao;
}

// ---------- 6. filme ----------

const videoDe = (versao) => el('video', { src: `${BASE}/arquivo/${versao}`, controls: true, playsinline: true, preload: 'metadata', class: 'filme' });
function telaFilme() {
  const novas = s.filme.opcoes.filter((o) => o.nova), versao = (novas.at(-1) ?? s.filme.opcoes.at(-1)).versao, video = videoDe(versao), emObra = atual()?.nome === 'filme' && atual().vez === 'estudio';
  return el('section', { class: 'miolo palco' }, video, cabeca(T.filmeTitulo, emObra ? T.filmeRefazendo : T.filmeAjuda), s.emAnalise ? el('p', { class: 'nota' }, T.emAnalise) : null,
    el('div', { class: 'acoes' }, novas.length && !emObra ? botao(T.aprovarFilme, () => perguntar(T.aprovarFilme, T.aprovarFilmeCerteza, T.aprovarFilme, async () => { const deu = await mandar('aprovar', { versoes: [versao] }); fecharFolha(); if (deu) { vendo = null; mostrar(); } })) : null,
      emObra ? null : botao(T.algoNoFilme, () => apontarNoFilme(video), 'secundario'), voltarAgora()));
}
function apontarNoFilme(video) {
  video.pause();
  let segundo = Math.floor(video.currentTime);
  const mostra = el('strong', {}, T.noSegundo(segundo)), mover = (n) => { segundo = Math.max(0, Math.min(Math.floor(video.duration || segundo), segundo + n)); video.currentTime = segundo; mostra.textContent = T.noSegundo(segundo); };
  const opcao = (valor, texto, marcada) => el('label', { class: 'marca' }, el('input', { type: 'radio', name: 'que', value: valor, checked: marcada }), el('span', {}, texto));
  const grupo = el('fieldset', {}, el('legend', {}, T.queParte), opcao('cena', T.naCena, true), opcao('resto', T.noResto, false));
  perguntarMotivo(T.algoNoFilme, (motivo) => ({ tipo: 'filme', segundo, que: grupo.querySelector(':checked').value, motivo }),
    el('div', {}, el('div', { class: 'segundo' }, el('button', { type: 'button', 'aria-label': '-1', onclick: () => mover(-1) }, '−'), mostra, el('button', { type: 'button', 'aria-label': '+1', onclick: () => mover(1) }, '+')), grupo));
}

// ---------- 7. entrega ----------

function telaEntrega() {
  return el('section', { class: 'miolo palco' }, videoDe(s.entregue), cabeca(T.entregaTitulo, T.entregaAjuda),
    el('div', { class: 'acoes' }, el('a', { class: 'principal', href: `${BASE}/baixar`, download: '' }, T.baixar), botao(T.privacidade, abrirPrivacidade, 'discreto')), el('p', { class: 'nota' }, T.ateDia(dia(s.apagaEm))));
}

// ---------- começo ----------

falar(idiomaSalvo() ?? 'pt');
await atualizar();
if (s && !idiomaSalvo()) { falar(s.idioma); mostrar(); }
/** Enquanto é a vez do estúdio, olha de vez em quando se algo chegou. */
const batida = setInterval(async () => {
  if (document.hidden || vendo || !folha.hidden || atual()?.vez !== 'estudio') return;
  const antes = JSON.stringify(s.etapas);
  try { s = await chamar('estado'); } catch { return; }
  if (JSON.stringify(s.etapas) !== antes) mostrar();
}, 10_000);
