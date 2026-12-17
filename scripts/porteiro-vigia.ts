/**
 * Vigia do porteiro: mostra, a cada 2 s, os dois sinais que o porteiro lê no banco do youtubeGen (travas de render
 * e linhas trabalhando/querendo), o mínimo de RAM e a janela noturna dele. Só leitura; não gera nada, não escreve em
 * banco nenhum e não mostra o endereço nem a senha do banco.
 *
 *   npm run porteiro:vigiar            (Ctrl+C para sair)
 *   npm run porteiro:vigiar -- --uma-vez
 */
import { ocupacaoYt } from '../src/porteiro.ts';
import { enderecoDoYoutubeGen, YoutubeGenPg, type Ocupacao } from '../src/youtubegen.ts';

const pasta = process.env.YOUTUBEGEN_DIR ?? 'C:\\Projects\\youtubeGen';
const yt = new YoutubeGenPg(() => enderecoDoYoutubeGen(pasta));
const umaVez = process.argv.includes('--uma-vez');
const lista = (os: Ocupacao[]) => os.map((o) => `${o.tipo} ${o.id} (${o.estado}, ${o.idadeS}s)`).join('; ') || '—';
let anterior = '';

async function passo(): Promise<void> {
  const agora = new Date();
  const hora = agora.toLocaleTimeString('pt-BR');
  try {
    const s = await yt.ler(agora);
    const linha = [
      `travas: ${s.travas}`,
      `trabalhando: ${lista(s.trabalhando)}`,
      `querendo: ${lista(s.querendo)}`,
      `esquecidas: ${lista(s.esquecidas)}`,
      `RAM mínima dele: ${s.minRamGB.toFixed(1)} GB`,
      `janela: ${s.janela.inicio}h–${s.janela.fim}h`,
    ].join(' | ');
    const veredito = ocupacaoYt(s) ?? 'youtubeGen livre';
    // Só imprime quando algo muda (mais um ponto a cada leitura igual), para o registro ficar legível.
    if (linha !== anterior) { process.stdout.write(`\n${hora}  ${veredito}\n          ${linha}\n`); anterior = linha; }
    else process.stdout.write('.');
  } catch (e) {
    const m = `banco do youtubeGen não responde: ${(e as Error).message.replace(/postgres(ql)?:\/\/\S+/gi, '<endereço>')}`;
    if (m !== anterior) { process.stdout.write(`\n${hora}  ${m}\n`); anterior = m; }
    else process.stdout.write('.');
  }
}

let parar = false;
process.on('SIGINT', () => { parar = true; });
do {
  await passo();
  if (umaVez) break;
  await new Promise((r) => setTimeout(r, 2000));
} while (!parar);
yt.fechar();
process.stdout.write('\n');
