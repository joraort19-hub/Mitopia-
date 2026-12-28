/* Los tres viajeros del día: que en todo un año ninguno caiga encima del personaje de su mapa, del agua de la tierra ni del corrillo. */
import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import AGUAS from '../src/datos/aguas.json' with { type: 'json' };
import { ponLaPagina } from './navegador.mjs';

const DIA = 86400000;

ponLaPagina();
const { enUnLugarLibre, viajerosDeHoy } = await import('../src/mundo/vivo.js');
const { corrillos } = (await import('../src/tablas/anillos.js')).default;
const { personajeDeHoy } = await import('../src/viajeros/personajes.js');

const lejos = (uno, otro) => Math.abs(uno.x - otro.x) >= 13 || Math.abs(uno.y - otro.y) >= 24;

test('un viajero se corre lo justo y nunca se sale del mapa', t => {
  t.after(() => mock.timers.reset());
  mock.timers.enable({ apis: ['Date'], now: new Date(2026, 11, 28, 12) });
  for (let dia = 0; dia < 365; dia++, mock.timers.tick(DIA)) {
    viajerosDeHoy().forEach(viajero => {
      const lugar = enUnLugarLibre(viajero.k, viajero);
      const ocupados = [personajeDeHoy(viajero.k), AGUAS[viajero.k], corrillos[viajero.k]].filter(Boolean);
      assert.ok(lugar.x >= 8 && lugar.x <= 92, `${viajero.k}: ${lugar.x}`);
      ocupados.forEach(suyo => assert.ok(lejos(lugar, suyo), `${viajero.k}, día ${dia}`));
      if (ocupados.every(suyo => lejos(viajero, suyo))) assert.equal(lugar.x, viajero.x);
    });
  }
});
