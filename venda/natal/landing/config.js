/* ============================================================
   UM SÓ LUGAR para preços, vagas, datas e dados da empresa,
   usado pelas duas páginas (index.html em pt-PT, br.html em pt-BR).
   O dono preenche numa cópia fora do projeto e publica a pasta com essa cópia.
   Enquanto houver [campos entre parênteses retos], nenhum vídeo de exemplo
   ou fornecedores por conferir, as páginas mostram a faixa "RASCUNHO".
   Preços aprovados pelo dono em 2026-12-18 (ficha C2b, opção A, docs/decisoes.md).
   Não há botão de compra: todos os botões abrem uma conversa, e o
   pagamento é pedido pelo dono depois da prévia aprovada (ficha C3).
   ============================================================ */
const CONFIG = {
  marca: 'Postal Vivo',                      // nome provisório (ficha C4)
  empresa: '[NOME DA EMPRESA, LDA.]',
  nif: '[NIF]',
  morada: '[MORADA DA SEDE]',
  registo: '[Conservatória e número de matrícula]',
  email: '[E-MAIL DE CONTACTO]',
  whatsapp: '',                              // só números, com 351; vazio = usa o e-mail
  livro: 'https://www.livroreclamacoes.pt/', // trocar pelo link da empresa depois do registo
  ral: '[ENTIDADE DE RESOLUÇÃO DE LITÍGIOS DE CONSUMO]',
  instagram: '',
  // Fornecedores de IA que recebem as fotos: nome e país de cada um (a lei pede; é o único
  // sítio da página onde aparecem nomes de fornecedores). Só passar a true depois da
  // conferência de venda/natal/combos/05-privacidade-fornecedores.md (ficha M2).
  fornecedores: '[LISTA DOS FORNECEDORES DE IA E PAÍSES]',
  fornecedores_conferidos: false,
  // true só depois de o dono aprovar um vídeo-modelo COMPLETO feito na rota nova, com as mesmas
  // pessoas em todas as cenas. Enquanto for false, a página esconde essa promessa e mantém a
  // faixa de rascunho.
  modelo_completo_aprovado: false,
  apagar_dias: 30,
  fecho_pedidos: { pt: 'quarta, 23 de dezembro', br: 'quarta, 23 de dezembro' }, // o dono decide entre 23 e 24
  precos_provisorios: false,                 // C2b respondida em 2026-12-18 (opção A)
  precos: { simples: 69, moderado: 99, freedom: 149, rosto_extra: 15 },
  vagas: { total: 5 },                       // pedidos que o dono ainda consegue acompanhar; 0 = "esgotado para este Natal" (ficha M1)
  videos: { pai_natal: '', papai_noel: '', danca: '', bastidores: '' } // ficheiros .mp4 ao lado destas páginas
};
