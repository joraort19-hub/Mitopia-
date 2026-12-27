// Pruebas de por dónde cae la sombra de algo alto (src/motor/sombra.js): se corren con `npm run prueba`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daSombraEn, sombraEnElSuelo } from '../src/motor/sombra.js';

const SOL = { x: 8, y: 18, z: 10 };          // donde lo pone el ambiente si el juego no dice otra cosa
const CARTAS = { medioAncho: 3.42, medioFondo: 4.22 };
const PALMERA = { alto: 3.6, alcance: 2.6 };

test('la sombra cae del lado contrario al sol, más lejos mientras más alto', () => {
  const baja = sombraEnElSuelo(SOL, 0, 0, 1), alta = sombraEnElSuelo(SOL, 0, 0, 3);
  assert.ok(baja.x < 0 && baja.z < 0, 'el sol está a la derecha y al frente: la sombra va a la izquierda y al fondo');
  assert.ok(Math.abs(alta.x - 3 * baja.x) < 1e-9 && Math.abs(alta.z - 3 * baja.z) < 1e-9);
});

test('con el sol justo arriba la sombra queda al pie', () => {
  assert.deepEqual(sombraEnElSuelo({ x: 0, y: 10, z: 0 }, 4, -2, 5), { x: 4, z: -2 });
});

test('una palmera pegada a la mesa del lado del sol le hace sombra a las cartas', () => {
  assert.equal(daSombraEn(CARTAS, SOL, { x: 5.5, z: 0, ...PALMERA }), true);
});

test('la misma palmera del otro lado no: su sombra se aleja de la mesa', () => {
  assert.equal(daSombraEn(CARTAS, SOL, { x: -5.5, z: 0, ...PALMERA }), false);
});

test('del lado del sol, lejos de la mesa ya no la alcanza', () => {
  assert.equal(daSombraEn(CARTAS, SOL, { x: 9, z: 0, alto: 2.9, alcance: 2.1 }), false);
});

test('el tronco también cuenta: su sombra puede cruzar una esquina aunque la copa caiga fuera', () => {
  // Al frente y a la derecha de la mesa: la copa cae más allá de la orilla izquierda, pero el tronco cruza las cartas.
  const sol = { x: 18, y: 6, z: 0 };         // un sol bajo, a la derecha
  assert.equal(daSombraEn(CARTAS, sol, { x: 4, z: 0, alto: 4, alcance: 0.5 }), true);
});

test('sin sol no hay sombra que cuidar', () => {
  assert.equal(daSombraEn(CARTAS, null, { x: 0, z: 0, ...PALMERA }), false);
});
