/* ============================================================
   UM SÓ LUGAR para preços, vagas, datas e dados da empresa,
   usado pelas duas páginas: index.html (pt-BR, a principal) e en.html (en-US).
   O dono preenche numa cópia fora do projeto e publica a pasta com essa cópia.
   Enquanto faltar preço, dado da empresa, vídeo de exemplo ou lista de
   fornecedores, as páginas mostram a faixa "RASCUNHO".
   Preços, vagas e dias de exclusão têm de ser iguais aos de ../parametros.json:
   "node venda/natal/gerar.ts --verificar" confere.
   Não há botão de compra: todos os botões abrem uma conversa, e o
   pagamento é feito ao confirmar o pedido, antes das fotos (decisão REV3).
   A versão de Portugal está em ../guardado-pt-PT/landing/ e não se publica.
   ============================================================ */
const CONFIG = {
  marca: 'Postal Vivo',                      // nome provisório (fichas C4 e V1)
  empresa: '[NOME DA EMPRESA, LDA.]',
  nif: '[NIF]',
  morada: '[ENDEREÇO DA SEDE]',
  registo: '[Conservatória e número de matrícula]',
  email: '[E-MAIL DE CONTATO]',
  whatsapp: '',                              // só números, com o código do país; vazio = usa o e-mail
  livro: 'https://www.livroreclamacoes.pt/', // trocar pelo link da empresa depois do registro
  instagram: '',
  // Serviços externos de IA que recebem as fotos: nome e país de cada um (é o único lugar da
  // página onde aparecem nomes de fornecedores).
  fornecedores: { br: '[LISTA DOS SERVIÇOS EXTERNOS DE IA E PAÍSES]', us: '[LIST OF OUTSIDE AI SERVICES AND COUNTRIES]' },
  // true só depois de o dono aprovar um vídeo-modelo COMPLETO, com as mesmas pessoas em todas as
  // cenas. Enquanto for false, a página esconde essa promessa e mantém a faixa de rascunho.
  modelo_completo_aprovado: false,
  // true só depois de um plano com 2 ou 3 pessoas reais aprovado pelo dono. Enquanto for false, a
  // página esconde a dança e os rostos extras e mantém a faixa.
  grupo_aprovado: false,
  // true só depois de um rosto real, com autorização, aprovado pelo dono num vídeo.
  rosto_real_aprovado: false,
  // Que abertura a página mostra: 'natal' ou 'geral' (o ano todo). O dono decide na ficha BR1.
  epoca: 'geral',
  apagar_dias: 30,
  fecho_pedidos: { br: '[DATA]', us: '[DATE]' },   // só aparece na abertura 'natal'
  // null = por aprovar (ficha BR1). Os valores em euro de Portugal NÃO valem aqui.
  precos: {
    br: { simples: null, moderado: null, freedom: null, rosto_extra: null },  // reais
    us: { simples: null, moderado: null, freedom: null, rosto_extra: null }   // dólares
  },
  pagamento: { br: '[FORMAS DE PAGAMENTO]', us: '[PAYMENT METHODS]' },       // ex.: "Pix ou cartão"; só o que estiver testado
  vagas: { livres: 5 },                      // quantas restam AGORA; baixar a cada pedido; 0 = "esgotado" (ficha M1)
  videos: { papai_noel: '', santa: '', danca: '', bastidores: '' } // arquivos .mp4 ao lado destas páginas
};
