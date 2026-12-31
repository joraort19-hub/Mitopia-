/* A quién le toca hablar: el primer día solo a la guía, y después a uno por visita. */
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { ponLaPagina } from './navegador.mjs';

ponLaPagina();
const laPartida = await import('../src/partida/partida.js');
const { anotaElPrimerDia, esElPrimerDia, pideLaPalabra } = await import('../src/nucleo/turnos.js');

beforeEach(() => {
  window.sessionStorage.clear();
  laPartida.cambiaLaPartida(laPartida.ponAlDia(laPartida.partidaNueva()));
});

test('el primer día nadie más habla', () => {
  anotaElPrimerDia();
  assert.ok(esElPrimerDia());
  assert.equal(pideLaPalabra(), false);
});

test('quien ya había venido no tiene primer día', () => {
  laPartida.partida.clasico.visitas = 4;
  anotaElPrimerDia();
  assert.equal(esElPrimerDia(), false);
});

test('después habla uno por visita, y el que sigue espera a la próxima', () => {
  Object.assign(laPartida.partida.clasico, { visitas: 4, primerDia: '2020-01-01' });
  assert.equal(pideLaPalabra(), true);
  assert.equal(pideLaPalabra(), false);
  window.sessionStorage.clear();
  assert.equal(pideLaPalabra(), true);
});
