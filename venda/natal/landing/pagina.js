/* Lógica comum às duas páginas. Os textos que dependem da língua estão em TXT;
   a língua vem do atributo lang do <html> (pt-PT ou pt-BR). */
(function () {
  const br = document.documentElement.lang === 'pt-BR';
  const L = br ? 'br' : 'pt';
  const TXT = {
    pt: {
      semvideo: t => 'Exemplo de "' + t + '" em preparação', exemplo: 'Exemplo: ',
      ola: a => 'Olá! Quero um vídeo de Natal: ' + a + '.', vim: 'vim de',
      resta1: 'Resta 1 vaga para este Natal', restam: n => 'Restam ' + n + ' vagas para este Natal',
      esgotado: 'Esgotado para este Natal', lista: 'Entrar na lista de janeiro', listaAssunto: 'lista de janeiro',
      faltaPrecos: 'preços por aprovar (ficha C2b)', faltaVideos: 'vídeos de exemplo', faltaForn: 'fornecedores de IA por conferir (ficha M2)', faltaModelo: 'vídeo-modelo completo por aprovar'
    },
    br: {
      semvideo: t => 'Exemplo de "' + t + '" em preparação', exemplo: 'Exemplo: ',
      ola: a => 'Oi! Quero um vídeo de Natal: ' + a + '.', vim: 'vim de',
      resta1: 'Resta 1 vaga para este Natal', restam: n => 'Restam ' + n + ' vagas para este Natal',
      esgotado: 'Esgotado para este Natal', lista: 'Entrar na lista de janeiro', listaAssunto: 'lista de janeiro',
      faltaPrecos: 'preços por aprovar (ficha C2b)', faltaVideos: 'vídeos de exemplo', faltaForn: 'fornecedores de IA por conferir (ficha M2)', faltaModelo: 'vídeo-modelo completo por aprovar'
    }
  }[L];

  const valor = k => { const v = CONFIG[k]; return v && typeof v === 'object' ? v[L] : v; };
  const eur = n => n.toFixed(2).replace('.', ',').replace(',00', '') + ' €';
  document.querySelectorAll('[data-preco]').forEach(e => { e.textContent = eur(CONFIG.precos[e.dataset.preco]); });
  document.querySelectorAll('[data-txt]').forEach(e => { const v = valor(e.dataset.txt); e.textContent = v == null ? '' : String(v); });
  document.querySelectorAll('[data-email]').forEach(e => { e.textContent = CONFIG.email; e.href = 'mailto:' + CONFIG.email; });
  document.querySelectorAll('[data-href]').forEach(e => { const u = CONFIG[e.dataset.href]; if (u && /^https:\/\//.test(u)) e.href = u; else e.remove(); });

  // Promessas que só aparecem depois de provadas (campo booleano em CONFIG).
  document.querySelectorAll('[data-se]').forEach(e => { if (!CONFIG[e.dataset.se]) e.remove(); });

  // Vídeos de exemplo: ficheiro local ou um cartaz enquanto não existe.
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
  const esgotado = !(CONFIG.vagas.total > 0);
  document.querySelectorAll('[data-vagas]').forEach(e => {
    const n = CONFIG.vagas[e.dataset.vagas];
    if (n > 0) e.textContent = n === 1 ? TXT.resta1 : TXT.restam(n);
    else { e.textContent = TXT.esgotado; e.classList.add('zero'); }
  });
  if (esgotado) document.querySelectorAll('#niveis [data-conversa]').forEach(e => { e.textContent = TXT.lista; e.classList.add('claro'); e.href = conversa(TXT.listaAssunto); });

  // Faixa de rascunho.
  const faltas = [];
  for (const k of ['empresa', 'nif', 'morada', 'registo', 'email', 'ral', 'fornecedores']) if (/^\[/.test(CONFIG[k])) faltas.push(k);
  if (CONFIG.precos_provisorios) faltas.push(TXT.faltaPrecos);
  if (!CONFIG.fornecedores_conferidos) faltas.push(TXT.faltaForn);
  if (!CONFIG.modelo_completo_aprovado) faltas.push(TXT.faltaModelo);
  if (!Object.values(CONFIG.videos).some(Boolean)) faltas.push(TXT.faltaVideos);
  if (faltas.length) { document.getElementById('faltas').textContent = faltas.join(', '); document.getElementById('rascunho').hidden = false; }
  else document.querySelector('meta[name=robots]').remove();
})();
