// Painel do estúdio. Mostra o que espera cada lado e abre as portas, uma por vez. Nenhum botão gera ou paga nada:
// "Registrar tarefa" reserva o valor e deixa o trabalho anotado para o estúdio fazer fora daqui.
const $ = (id) => document.getElementById(id);
const ETAPAS = { historia: 'História', pessoas: 'Pessoas', heroi: 'Herói', storyboard: 'Storyboard', previa: 'Prévia', pagamento: 'Pagamento (desligado)', filme: 'Filme', entrega: 'Entrega', pronto: 'Entregue' };
const ESTADOS = { na_fila: 'por fazer', gerando: 'tarefa registrada', conferencia: 'em conferência', esperando_cliente: 'com o cliente', aprovada: 'aprovada', vencida: 'vencida' };
const ACOES = { registrar: 'produzir', refazer: 'refazer', anexar: 'anexar o arquivo', conferir: 'conferir e liberar', liberar: 'liberar para o cliente' };
let lista, pedido = null, linkNovo = null;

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
const usd = (v) => `US$ ${v.toFixed(2).replace('.', ',')}`;
const quando = (iso) => new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
const botao = (texto, fazer, classe) => el('button', { type: 'button', class: classe, onclick: async (e) => { e.target.disabled = true; try { await fazer(); } finally { e.target.disabled = false; } } }, texto);
let relogio;
function avisar(t) { $('aviso').textContent = t; $('aviso').hidden = false; clearTimeout(relogio); relogio = setTimeout(() => { $('aviso').hidden = true; }, 7000); }

async function chamar(rota, corpo) {
  const r = await fetch(`/pedidos${rota}`, corpo ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ quem: $('quem').value.trim(), ...corpo }) } : {});
  const d = await r.json();
  if (!r.ok) throw new Error(d.mensagem ?? d.erro);
  return d;
}
async function agir(acao, corpo) {
  try {
    const d = await chamar(`/${pedido.id}/${acao}`, corpo);
    pedido = d.apagado ? null : d.pedido;
    if (d.apagado) avisar('Pedido apagado.');
    if (d.link) linkNovo = d;
    if (d.laudo) avisar(`Laudo ligado a ${d.laudo.ligadas} imagem(ns): ${d.laudo.resumo}.`);
  } catch (e) { avisar(e.message); }
  await atualizar();
}
function desenhar() { desenharLista(); desenharPedido(); }
async function atualizar() { lista = await chamar(''); desenhar(); }
async function abrir(id) { linkNovo = null; try { pedido = await chamar(`/${id}`); } catch (e) { pedido = null; avisar(e.message); } await atualizar(); }

// ---------- lista e pedido novo ----------

const vez = (p) => (p.vez ? el('span', { class: `vez ${p.vez}` }, p.vez === 'cliente' ? 'espera o cliente' : 'espera o estúdio') : null);
const item = (p) => el('button', { type: 'button', class: 'item', 'aria-current': pedido?.id === p.id ? 'true' : null, onclick: () => abrir(p.id) },
  el('strong', {}, p.titulo), el('small', {}, `${ETAPAS[p.etapa]} · gasto ${usd(p.saldo.cobrado + p.saldo.reservado)} de ${usd(p.saldo.teto)}`),
  el('small', {}, vez(p), p.vez === 'cliente' && p.tarefas ? ` · ${p.tarefas} tarefa(s) do estúdio` : '', p.decidir ? ` · ${p.decidir} pedido(s) para responder` : ''));
function formularioNovo() {
  const campo = (nome, rotulo, x) => el('label', {}, rotulo, el('input', { name: nome, ...x }));
  const escolha = (nome, rotulo, opcoes) => el('label', {}, rotulo, el('select', { name: nome }, opcoes.map(([v, t]) => el('option', { value: v }, t))));
  const form = el('form', { onsubmit: async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    try { const d = await chamar('', { ...f, tetoUsd: Number(f.tetoUsd), dias: Number(f.dias) }); await abrir(d.id); linkNovo = d; await atualizar(); } catch (erro) { avisar(erro.message); }
  } }, campo('titulo', 'Título', { required: true, maxlength: '80' }), escolha('modelo', 'Filme', lista.modelos.map((m) => [m.id, m.titulo])),
  escolha('idioma', 'Idioma', [['pt', 'português'], ['en', 'inglês']]), escolha('uso', 'Uso autorizado', [['privado', 'privado'], ['publicar', 'pode publicar'], ['comercial', 'comercial']]),
  campo('tetoUsd', 'Teto de gasto, em US$', { type: 'number', min: '0', step: '0.01', value: '15', required: true }),
  campo('dias', 'O link vale por quantos dias', { type: 'number', min: '1', max: '90', value: '30', required: true }), el('button', { class: 'forte' }, 'Abrir pedido'));
  return form;
}
function desenharLista() {
  // Um pedido pode esperar os dois: o cliente escolhe umas cenas enquanto o estúdio refaz outra.
  const doEstudio = (p) => p.vez === 'estudio' || p.tarefas > 0 || p.decidir > 0;
  const grupos = [['Esperando o estúdio', doEstudio], ['Esperando o cliente', (p) => p.vez === 'cliente' && !doEstudio(p)], ['Entregues', (p) => !p.vez && !doEstudio(p)]];
  $('lista').replaceChildren(el('details', { open: lista.pedidos.length === 0 }, el('summary', {}, 'Novo pedido'), formularioNovo()),
    ...grupos.flatMap(([titulo, qual]) => {
      const ps = lista.pedidos.filter(qual);
      return ps.length ? [el('h2', { class: 'grupo' }, `${titulo} (${ps.length})`), ...ps.map(item)] : [];
    }));
}

// ---------- tarefas ----------

function cartaoVersao(v) {
  const src = `/pedidos/${pedido.id}/arquivo/${v.id}`;
  return el('div', { class: 'versao' },
    v.arquivo ? (v.video ? el('video', { src, controls: true, preload: 'metadata' }) : el('img', { src, alt: `versão ${v.numero}` })) : null,
    ...Object.entries(v.textos ?? {}).map(([k, x]) => el('p', {}, el('small', {}, `${k}: `), x)),
    el('small', {}, `versão ${v.numero}`),
    v.arquivo ? el('p', { class: v.laudo?.ok ? 'laudo-ok' : 'laudo-falta' }, v.laudo ? `${v.laudo.ok ? 'Laudo aprovado' : 'Laudo reprovado'}: ${v.laudo.resumo} (${v.laudo.quem})` : 'Sem laudo') : null,
    botao('Reprovar', () => agir('reprovar', { versao: v.id }), 'perigo'));
}
function anexar(v) {
  const arquivo = el('input', { type: 'text', size: '44', placeholder: 'nome do arquivo na pasta de trabalho', 'aria-label': `arquivo da versão ${v.numero}` });
  const custo = el('input', { type: 'number', min: '0', step: '0.01', placeholder: 'cobrado, US$', 'aria-label': 'valor cobrado em US$' });
  const valor = () => (custo.value === '' ? {} : { usd: Number(custo.value) });
  return el('div', { class: 'linha' }, el('small', {}, `versão ${v.numero}`), arquivo, custo, botao('Anexar', () => agir('anexar', { versao: v.id, arquivo: arquivo.value, ...valor() }), 'forte'), botao('Falhou', () => agir('falhou', { versao: v.id, ...valor() })));
}
function conferir(p) {
  const vs = p.versoes.filter((v) => v.estado === 'conferencia'), semLaudo = p.tipo === 'historia' ? [] : vs.filter((v) => !v.laudo?.ok), partes = [el('div', { class: 'versoes' }, vs.map(cartaoVersao))];
  if (pedido.conferencia[p.tipo]) for (const v of semLaudo) {
    const itens = pedido.conferencia[p.tipo].map((texto) => ({ texto, c: el('input', { type: 'checkbox' }) }));
    partes.push(el('fieldset', {}, el('legend', {}, `Conferência da versão ${v.numero}`), itens.map((i) => el('label', {}, i.c, ' ', i.texto)), botao('Assinar a conferência', () => agir('conferir', { versao: v.id, itens: itens.filter((i) => i.c.checked).map((i) => i.texto) }))));
  } else if (semLaudo.length) {
    const arquivo = el('input', { type: 'text', size: '44', placeholder: 'nome do laudo na pasta de trabalho', 'aria-label': 'laudo do auditor' });
    partes.push(el('div', { class: 'linha' }, arquivo, botao('Ligar laudo', () => agir('laudo', { arquivo: arquivo.value }))));
  }
  partes.push(el('div', { class: 'linha' }, semLaudo.length ? el('small', {}, 'Só libera com o laudo aprovado.') : botao(p.tipo === 'tomada' ? 'Aprovar o clipe' : 'Liberar para o cliente', () => agir('liberar', { chave: p.chave }), 'forte')));
  return partes;
}
/** O motivo e, quando a pessoa tocou na imagem, a imagem inteira com o ponto marcado. */
function pedidoDoCliente(m) {
  const foto = m.versao === null ? null : el('div', { class: 'tocada' }, el('img', { src: `/pedidos/${pedido.id}/arquivo/${m.versao}`, alt: 'imagem que o cliente apontou' }));
  if (foto && m.x !== null) { const i = el('i'); i.style.left = `${m.x * 100}%`; i.style.top = `${m.y * 100}%`; foto.append(i); }
  return el('div', {}, el('p', {}, `O cliente pediu: “${m.motivo}”${m.segundo === null ? '' : ` (segundo ${m.segundo})`}`), foto);
}
function tarefa(t) {
  const p = pedido.pecas.find((x) => x.chave === t.chave), pedidos = pedido.mudancas.filter((m) => m.chave === t.chave && m.estado === 'aberta');
  const corpo = {
    registrar: () => el('div', { class: 'linha' }, botao('Registrar tarefa', () => agir('registrar', { chave: t.chave }), 'forte'), el('small', {}, 'Reserva o valor. Não gera nada.')),
    anexar: () => p.versoes.filter((v) => v.estado === 'gerando').map(anexar),
    conferir: () => conferir(p),
    liberar: () => el('div', { class: 'linha' }, botao('Liberar para o cliente', () => agir('liberar', { chave: t.chave }), 'forte')),
  };
  corpo.refazer = corpo.registrar;
  return el('div', { class: 'tarefa' }, el('strong', {}, `${t.chave}: ${ACOES[t.acao]}`), t.custoUsd ? ` · previsto ${usd(t.custoUsd)}` : '', p?.mostra ? el('p', {}, el('small', {}, p.mostra)) : null,
    pedidos.map(pedidoDoCliente), corpo[t.acao]());
}

// ---------- o pedido aberto ----------

const onde = (m) => `${m.chave}${m.x === null ? '' : `, ponto ${Math.round(m.x * 100)} % da esquerda e ${Math.round(m.y * 100)} % do alto`}${m.segundo === null ? '' : `, segundo ${m.segundo}`}`;
function gasto({ teto, cobrado, reservado, livre }) {
  const entrada = el('input', { type: 'number', min: '0', step: '0.01', value: String(teto), 'aria-label': 'teto em US$' });
  const barra = (v, classe) => { const i = el('i', { class: classe }); i.style.width = teto ? `${Math.min(100, (v / teto) * 100)}%` : '0'; return i; };
  return [el('div', { class: 'gasto' }, barra(cobrado, 'cobrado'), barra(reservado, 'reservado')), el('p', {}, `${usd(cobrado)} cobrado, ${usd(reservado)} reservado, ${usd(livre)} livre de ${usd(teto)}`),
    el('div', { class: 'linha' }, entrada, botao('Mudar o teto', () => agir('teto', { tetoUsd: Number(entrada.value) })))];
}
function links(ls) {
  const dias = el('input', { type: 'number', min: '1', max: '90', value: '30', 'aria-label': 'dias de validade' });
  return [...ls.map((l) => el('div', { class: 'linha' }, `${l.estado}, vale até ${quando(l.expiraEm)}`, l.estado === 'ativo' ? botao('Cancelar', () => agir('cancelar-link', { linkId: l.id }), 'perigo') : null)),
    el('div', { class: 'linha' }, dias, 'dias', botao('Criar link novo', () => agir('link', { dias: Number(dias.value) })))];
}
function pecas(ps) {
  return el('div', { class: 'rolagem' }, el('table', {}, el('tr', {}, ['Peça', 'Estado', 'Versões', 'Laudo da última'].map((t) => el('th', {}, t))), ps.map((p) => {
    const { laudo } = p.versoes.at(-1);
    return el('tr', {}, [p.chave, ESTADOS[p.estado], String(p.versoes.length), laudo ? `${laudo.ok ? 'aprovado' : 'reprovado'}, ${laudo.quem}` : ''].map((t) => el('td', {}, t)));
  })));
}
function desenharPedido() {
  const p = pedido;
  if (!p) { $('pedido').replaceChildren(el('p', { class: 'apagado' }, lista.pedidos.length ? 'Escolha um pedido na lista.' : 'Nenhum pedido ainda. Abra o primeiro em “Novo pedido”.')); return; }
  const decidir = p.mudancas.filter((m) => m.estado === 'decidir');
  const bloco = (titulo, ...conteudo) => [el('h3', {}, titulo), ...conteudo.flat()];
  $('pedido').replaceChildren(
    el('h2', {}, p.titulo), el('p', {}, vez(p), `${p.vez ? ' · ' : ''}${ETAPAS[p.etapa]} · filme ${p.modelo} · ${p.idioma} · uso ${p.uso}`),
    el('ul', { class: 'etapas' }, p.etapas.map((e) => el('li', { class: e.estado }, `${e.estado === 'feita' ? '✓ ' : ''}${ETAPAS[e.nome]}`))),
    ...(linkNovo ? [el('div', { class: 'link' }, el('strong', {}, 'Link do cliente (aparece só agora): '), linkNovo.link, ' ', botao('Copiar', async () => { await navigator.clipboard.writeText(linkNovo.link); avisar('Link copiado.'); }))] : []),
    ...(lista.encenacao ? [el('p', { class: 'linha encenar' }, botao('Encenar a parte do estúdio', () => agir('encenar', {})), el('small', {}, 'Só na demonstração: usa cartelas de teste, sem custo, e passa por todas as portas.'))] : []),
    ...(decidir.length ? bloco('Para responder ao cliente', decidir.map((m) => el('div', { class: 'tarefa' }, pedidoDoCliente(m), el('div', { class: 'linha' }, el('small', {}, `${onde(m)} · ${quando(m.quando)}`), botao('Respondido', () => agir('resolver', { mudanca: m.id })))))) : []),
    ...bloco('Espera o estúdio', el('p', {}, el('small', {}, `Pasta de trabalho: ${p.trabalho}. Produza aqui: ao apagar o pedido, ela some junto.`)), p.pendencias.length ? p.pendencias.map(tarefa) : el('p', { class: 'apagado' }, p.vez === 'cliente' ? 'Nada. É a vez do cliente.' : 'Nada.')),
    ...bloco('Gasto', gasto(p.saldo)),
    ...bloco('Textos e pessoas', Object.entries(p.textos).map(([k, v]) => el('p', {}, el('small', {}, `${k}: `), v)), p.pessoas.map((x) => el('p', {}, el('small', {}, `${x.papel}: `), x.autorizada ? `autorização registrada, ${x.fotos} foto(s)` : 'falta a autorização'))),
    ...(p.pecas.length ? bloco('Peças', pecas(p.pecas)) : []),
    ...(p.mudancas.length ? bloco('Pedidos do cliente', p.mudancas.map((m) => el('p', {}, el('small', {}, `${quando(m.quando)} · ${onde(m)} · ${m.estado} `), m.motivo))) : []),
    ...bloco('Link do cliente', links(p.links)),
    ...bloco('Apagar', el('p', {}, `Apagamento automático em ${quando(p.apagaEm)}: fotos, imagens, filme, nomes e textos.`), botao('Apagar agora', () => (confirm('Apagar as fotos, as imagens, o filme e os textos deste pedido? Não há como desfazer.') ? agir('apagar', { confirmo: true }) : undefined), 'perigo')),
  );
}

try { $('quem').value = localStorage.getItem('quem') ?? ''; } catch { /* sem memória: escreve de novo */ }
$('quem').addEventListener('change', () => { try { localStorage.setItem('quem', $('quem').value); } catch { /* sem memória */ } });
await atualizar();
