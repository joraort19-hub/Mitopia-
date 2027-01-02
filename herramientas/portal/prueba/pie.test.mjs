/* El pie de cada página: la versión que corre y los años de los derechos, que avanzan solos. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { losAnos } from '../src/marco/pie.js';
import { VERSION } from '../src/version.js';
import { abreUnaPagina } from './navegador.mjs';

test('los años: uno solo el primero, y del primero al de hoy después', () => {
  assert.equal(losAnos(new Date('2026-12-31T12:00:00')), '2026');
  assert.equal(losAnos(new Date('2027-01-01T12:00:00')), '2026-2027');
  assert.equal(losAnos(new Date('2031-06-01T12:00:00')), '2026-2031');
});

test('el pie dice la versión y los años de hoy', async t => {
  const { ventana } = await abreUnaPagina(t, 'acerca.html');
  await new Promise(listo => setTimeout(listo, 50));
  const dice = ventana.document.querySelector('.copy').textContent;
  assert.ok(dice.includes(`© ${losAnos()} Mitopía · v${VERSION}`), dice);
});
