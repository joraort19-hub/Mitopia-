// Pruebas del azar de las partidas (src/sorteo.js). Se corren con `npm run prueba`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { azarCon, creaSorteo, semillaDe } from '../src/sorteo.js';

const serie = (sorteo, cuantos = 40) => Array.from({ length: cuantos }, () => sorteo.azar(0, 1));

test('con la misma semilla sale siempre la misma serie; con otra, otra', () => {
  assert.deepEqual(serie(creaSorteo(7)), serie(creaSorteo(7)));
  assert.notDeepEqual(serie(creaSorteo(7)), serie(creaSorteo(8)));
  assert.notDeepEqual(serie(creaSorteo()), serie(creaSorteo()));   // sin semilla, el azar es de verdad
});

test('la semilla de un texto es un entero de 32 bits, distinto para cada nivel', () => {
  const semillas = ['aurora-1', 'aurora-2', 'aurora-10', 'dulce-1'].map(semillaDe);
  assert.equal(new Set(semillas).size, semillas.length);
  for (const semilla of semillas) assert.ok(Number.isInteger(semilla) && semilla >= 0 && semilla < 2 ** 32);
  assert.equal(semillaDe('aurora-1'), semillas[0]);
});

test('cada pregunta gasta un solo número de la serie y responde dentro de lo pedido', () => {
  const sorteo = creaSorteo(3), numeros = azarCon(3);
  assert.equal(sorteo.azar(10, 20), 10 + numeros() * 10);
  assert.equal(sorteo.entero(6), Math.floor(numeros() * 6));
  assert.equal(sorteo.elige(['a', 'b', 'c']), ['a', 'b', 'c'][Math.floor(numeros() * 3)]);
  assert.equal(sorteo.probable(0.5), numeros() < 0.5);
  for (let i = 0; i < 200; i++) assert.ok(sorteo.entero(4) >= 0 && sorteo.entero(4) <= 3);
});

test('lo que nunca y lo que siempre pasa, y las proporciones', () => {
  const sorteo = creaSorteo(11);
  for (let i = 0; i < 200; i++) { assert.equal(sorteo.probable(0), false); assert.equal(sorteo.probable(1), true); }
  const veces = Array.from({ length: 4000 }, () => sorteo.probable(0.25)).filter(Boolean).length / 4000;
  assert.ok(Math.abs(veces - 0.25) < 0.03, 'salió ' + veces);
});
