import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deQuadros, ETIQUETAS_709 } from '../scripts/acabamento-a7a.ts';

test('quadros RGB viram vídeo em BT.709 limitado e etiquetado', () => {
  const args = deQuadros('pasta', 48, 'crop=1080:1920', 10, 'saida.mp4');
  assert.equal(args[args.indexOf('-vf') + 1], 'crop=1080:1920,scale=out_color_matrix=bt709:out_range=tv,format=yuv444p');
  assert.ok(args.join(' ').includes(ETIQUETAS_709.join(' ')));
  assert.equal(args.at(-1), 'saida.mp4');
});
