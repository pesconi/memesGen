/* Lógica comum às duas páginas. Os textos que dependem da língua estão em TXT;
   a língua vem do atributo lang do <html> (pt-BR ou en-US). */
(function () {
  const L = document.documentElement.lang === 'en-US' ? 'us' : 'br';
  const TXT = {
    br: {
      semvideo: t => 'Exemplo de "' + t + '" em preparação', exemplo: 'Exemplo: ',
      ola: a => 'Oi! Quero um vídeo: ' + a + '.', vim: 'vim de', adefinir: 'a definir',
      resta1: 'Resta 1 vaga agora', restam: n => 'Restam ' + n + ' vagas agora',
      esgotado: 'Vagas esgotadas por enquanto', lista: 'Entrar na lista de espera', listaAssunto: 'lista de espera',
      faltaPrecos: 'preços por aprovar (ficha BR1)', faltaVideos: 'vídeos de exemplo', faltaModelo: 'vídeo-modelo completo por aprovar',
      faltaGrupo: 'grupo de 2 ou 3 pessoas por aprovar', faltaRosto: 'rosto real por aprovar'
    },
    us: {
      semvideo: t => '"' + t + '" sample coming soon', exemplo: 'Sample: ',
      ola: a => 'Hi! I\'d like a video: ' + a + '.', vim: 'came from', adefinir: 'TBD',
      resta1: '1 spot left right now', restam: n => n + ' spots left right now',
      esgotado: 'Fully booked for now', lista: 'Join the waitlist', listaAssunto: 'waitlist',
      faltaPrecos: 'prices not approved yet (BR1)', faltaVideos: 'sample videos', faltaModelo: 'full sample video not approved yet',
      faltaGrupo: 'group of 2 or 3 not approved yet', faltaRosto: 'real face not approved yet'
    }
  }[L];

  // Abertura da época escolhida; as outras saem da página.
  document.querySelectorAll('[data-epoca]').forEach(e => { if (e.dataset.epoca !== CONFIG.epoca) e.remove(); });

  const valor = k => { const v = CONFIG[k]; return v && typeof v === 'object' ? v[L] : v; };
  const dinheiro = n => n == null ? TXT.adefinir : new Intl.NumberFormat(L === 'br' ? 'pt-BR' : 'en-US',
    { style: 'currency', currency: L === 'br' ? 'BRL' : 'USD', minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  const precos = CONFIG.precos[L];
  document.querySelectorAll('[data-preco]').forEach(e => { e.textContent = dinheiro(precos[e.dataset.preco]); });
  document.querySelectorAll('[data-txt]').forEach(e => { const v = valor(e.dataset.txt); e.textContent = v == null ? '' : String(v); });
  document.querySelectorAll('[data-email]').forEach(e => { e.textContent = CONFIG.email; e.href = 'mailto:' + CONFIG.email; });
  document.querySelectorAll('[data-href]').forEach(e => { const u = CONFIG[e.dataset.href]; if (u && /^https:\/\//.test(u)) e.href = u; else e.remove(); });

  // Promessas que só aparecem depois de provadas (campo booleano em CONFIG).
  document.querySelectorAll('[data-se]').forEach(e => { if (!CONFIG[e.dataset.se]) e.remove(); });

  // Só os vídeos que esta língua e esta época mostram contam para a faixa de rascunho.
  const semExemplo = [...document.querySelectorAll('#modelos [data-video]')].some(e => !CONFIG.videos[e.dataset.video])
    || !document.querySelector('#modelos [data-video]');

  // Vídeos de exemplo: arquivo local ou um cartaz enquanto não existe.
  document.querySelectorAll('[data-video]').forEach(e => {
    const src = CONFIG.videos[e.dataset.video];
    if (src) {
      const v = document.createElement('video');
      v.className = 'video'; v.src = src; v.controls = true; v.playsInline = true; v.preload = 'metadata';
      v.setAttribute('aria-label', TXT.exemplo + e.dataset.titulo);
      e.replaceWith(v);
    } else { e.className = 'semvideo'; e.textContent = TXT.semvideo(e.dataset.titulo); }
  });

  // De onde veio a visita (só as marcas utm_ do próprio endereço; nada de dados pessoais).
  const utm = [];
  for (const [k, v] of new URLSearchParams(location.search)) if (/^utm_(source|content)$/.test(k)) utm.push(v.replace(/[^\w-]/g, '').slice(0, 30));
  const origem = utm.length ? ' (' + TXT.vim + ': ' + utm.join(' ') + ')' : '';

  // Todos os botões abrem uma conversa: WhatsApp se houver número, senão e-mail.
  const conversa = assunto => {
    const texto = TXT.ola(assunto) + origem;
    return /^\d{9,15}$/.test(CONFIG.whatsapp)
      ? 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(texto)
      : 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent(CONFIG.marca + ': ' + assunto) + '&body=' + encodeURIComponent(texto);
  };
  document.querySelectorAll('[data-conversa]').forEach(e => { e.href = conversa(e.dataset.conversa); });

  // Vagas.
  const esgotado = !(CONFIG.vagas.livres > 0);
  document.querySelectorAll('[data-vagas]').forEach(e => {
    const n = CONFIG.vagas[e.dataset.vagas];
    if (n > 0) e.textContent = n === 1 ? TXT.resta1 : TXT.restam(n);
    else { e.textContent = TXT.esgotado; e.classList.add('zero'); }
  });
  if (esgotado) document.querySelectorAll('#niveis [data-conversa]').forEach(e => { e.textContent = TXT.lista; e.classList.add('claro'); e.href = conversa(TXT.listaAssunto); });

  // Faixa de rascunho: visível no HTML; só este ponto a esconde, quando nada falta.
  const faltas = [];
  const campos = ['empresa', 'nif', 'morada', 'registo', 'email', 'fornecedores', 'pagamento'];
  if (CONFIG.epoca === 'natal') campos.push('fecho_pedidos');
  for (const k of campos) if (/^\[|^$/.test(valor(k))) faltas.push(k);
  if (Object.values(precos).some(n => n == null)) faltas.push(TXT.faltaPrecos);
  if (!CONFIG.modelo_completo_aprovado) faltas.push(TXT.faltaModelo);
  if (!CONFIG.grupo_aprovado) faltas.push(TXT.faltaGrupo);
  if (!CONFIG.rosto_real_aprovado) faltas.push(TXT.faltaRosto);
  if (semExemplo) faltas.push(TXT.faltaVideos);
  if (faltas.length) document.getElementById('faltas').textContent = faltas.join(', ');
  else { document.getElementById('rascunho').hidden = true; document.querySelector('meta[name=robots]').remove(); }
})();
