// O que entra em disco na Sala do Filme: fotos do cliente e resultados do estúdio. Tudo conferido pelos bytes, nunca
// pelo nome ou pelo tipo que o navegador declara.

export const FOTO_MAX_BYTES = 12_000_000;
export const FOTO_LADO_MIN = 400;
export const FOTO_LADO_MAX = 8000;
export type ErroFoto = 'foto_grande' | 'foto_tipo' | 'foto_pequena' | 'foto_dimensao';
export class FotoRecusada extends Error { codigo: ErroFoto; constructor(codigo: ErroFoto) { super(codigo); this.codigo = codigo; } }

/** O que pode ficar de cada bloco APP: só o que acerta a cor, reconhecido pelo conteúdo. A miniatura do JFIF sai. */
function corDoBloco(marca: number, bloco: Buffer): Buffer | undefined {
  const comeca = (s: string): boolean => bloco.subarray(4, 4 + s.length).toString('latin1') === s;
  if (marca === 0xe0 && comeca('JFIF\0') && bloco.length >= 18) {
    const b = Buffer.from(bloco.subarray(0, 18));
    b.writeUInt16BE(16, 2); b[16] = 0; b[17] = 0;
    return b;
  }
  if (marca === 0xe2 && comeca('ICC_PROFILE\0')) return bloco;
  if (marca === 0xee && comeca('Adobe') && bloco.length >= 16) { const b = Buffer.from(bloco.subarray(0, 16)); b.writeUInt16BE(14, 2); return b; }
  return undefined;
}

const SOF = new Set([0xc0, 0xc1, 0xc2]);

/**
 * Confere um JPEG e devolve uma cópia sem metadados: local, data, aparelho e miniatura não são guardados.
 * A página já manda JPEG, com a foto virada para o lado certo; por isso só este tipo é aceito.
 */
export function limparFoto(b: Buffer): Buffer {
  if (b.length > FOTO_MAX_BYTES) throw new FotoRecusada('foto_grande');
  if (b.length < 100 || b[0] !== 0xff || b[1] !== 0xd8) throw new FotoRecusada('foto_tipo');
  const partes: Buffer[] = [b.subarray(0, 2)];
  let i = 2, tamanho: [number, number] | undefined, pixels = false;
  for (;;) {
    if (i + 2 > b.length || b[i] !== 0xff) throw new FotoRecusada('foto_tipo');
    const marca = b[i + 1]!;
    if (marca === 0xff) { i++; continue; }
    // Fim da imagem: o que vier depois (outro arquivo escondido) fica de fora.
    if (marca === 0xd9) { partes.push(b.subarray(i, i + 2)); break; }
    if (marca < 0xc0 || (marca >= 0xd0 && marca <= 0xd8) || i + 4 > b.length) throw new FotoRecusada('foto_tipo');
    const n = b.readUInt16BE(i + 2);
    let fim = i + 2 + n;
    if (n < 2 || fim > b.length) throw new FotoRecusada('foto_tipo');
    if (SOF.has(marca)) {
      if (n < 8 || tamanho) throw new FotoRecusada('foto_tipo');
      tamanho = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    }
    if (marca === 0xda) {
      pixels = true;
      // Nos pixels, FF só aparece seguido de 00 ou de um reinício (D0 a D7); outra coisa é o bloco seguinte.
      while (fim + 1 < b.length && !(b[fim] === 0xff && b[fim + 1] !== 0 && !(b[fim + 1]! >= 0xd0 && b[fim + 1]! <= 0xd7))) fim++;
    }
    const app = marca >= 0xe0 && marca <= 0xef, fica = app ? corDoBloco(marca, b.subarray(i, fim)) : marca === 0xfe ? undefined : b.subarray(i, fim);
    if (fica) partes.push(fica);
    i = fim;
  }
  if (!tamanho || !pixels) throw new FotoRecusada('foto_tipo');
  const [l, a] = tamanho;
  if (Math.min(l, a) < FOTO_LADO_MIN) throw new FotoRecusada('foto_pequena');
  if (Math.max(l, a) > FOTO_LADO_MAX) throw new FotoRecusada('foto_dimensao');
  return Buffer.concat(partes);
}

export type Midia = 'jpg' | 'png' | 'mp4';
export const TIPO_HTTP: Record<Midia, string> = { jpg: 'image/jpeg', png: 'image/png', mp4: 'video/mp4' };
/** Tipo do arquivo pelos primeiros bytes, ou nada. */
export function tipoDe(b: Buffer): Midia | undefined {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.subarray(4, 8).toString('latin1') === 'ftyp') return 'mp4';
  return undefined;
}
