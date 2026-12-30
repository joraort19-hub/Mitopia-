/* Los tres viajeros del día: tres distintos en tres mapas distintos, todos los días del año. */
import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { ponLaPagina } from './navegador.mjs';

const DIA = 86400000;

ponLaPagina();
const { viajerosDeHoy } = await import('../src/mundo/vivo.js');

test('cada día pasan tres viajeros distintos por tres mapas distintos', t => {
  t.after(() => mock.timers.reset());
  mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 28, 12) });
  for (let dia = 0; dia < 365; dia++, mock.timers.tick(DIA)) {
    const deHoy = viajerosDeHoy();
    assert.equal(new Set(deHoy.map(({ k }) => k)).size, 3, `día ${dia}`);
    assert.equal(new Set(deHoy.map(({ v: [clave] }) => clave)).size, 3, `día ${dia}`);
  }
});
