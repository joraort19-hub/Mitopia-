/* Tu día en cinco: qué cinco tocan, cuándo cuentan como hechas y quién lee cuántas faltan (Diarias y la campana). */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abreUnaPagina, ponLaPagina } from './navegador.mjs';

ponLaPagina();
const { esAdviento, sorpresaDe } = await import('../src/mundo/tu-dia.js');

const HOY = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());
const conPartida = (partida = {}) => ({
  partida: { pets: [], clasico: {}, ...partida },
  vieneDe: 'https://mitopia.test/index.html',
});
const lasCinco = ventana => [...ventana.document.querySelectorAll('.tu-dia > li')];
const hechas = ventana => lasCinco(ventana).filter(una => una.classList.contains('hecha'));
const queEs = una => una.querySelector('small').textContent;

test('del 1 al 24 de diciembre la sorpresa es la puerta de Adviento; el resto del año, nunca', () => {
  for (const dia of [1, 24]) assert.match(sorpresaDe(new Date(2026, 11, dia)).pagina, /adviento/);
  assert.equal(esAdviento(new Date(2026, 11, 25)), false);
  for (let dia = 0; dia < 300; dia++) {
    assert.doesNotMatch(sorpresaDe(new Date(2026, 0, 1 + dia)).pagina, /adviento/);
  }
});

test('las sorpresas se turnan: ninguna se repite dos días seguidos y en una semana salen todas', () => {
  const semana = Array.from({ length: 7 }, (_, dia) => sorpresaDe(new Date(2026, 5, 1 + dia)).texto);
  assert.ok(semana.every((texto, dia) => texto !== semana[dia - 1]));
  assert.ok(new Set(semana).size >= 2);
});

test('Diarias enseña cinco y ninguna más: un cuidado, una partida, un hallazgo, un encargo y una sorpresa', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'diarias.html', conPartida());
  assert.deepEqual(lasCinco(ventana).map(queEs), [
    'Un cuidado',
    'Una partida',
    'Un hallazgo',
    'Un encargo',
    'Una sorpresa',
  ]);
  assert.equal(hechas(ventana).length, 0);
  assert.deepEqual(errores, []);
});

test('un cabo recogido hoy cuenta como el hallazgo, y el de ayer no', async t => {
  const conCabos = (d, n) => conPartida({ clasico: { trenza: { cabos: { d, r: 'qd', n } } } });
  const { ventana: conUno } = await abreUnaPagina(t, 'diarias.html', conCabos(HOY, 1));
  assert.deepEqual(hechas(conUno).map(queEs), ['Un hallazgo']);
  const { ventana: deAyer } = await abreUnaPagina(t, 'diarias.html', conCabos('2026-01-01', 3));
  assert.deepEqual(hechas(deAyer), []);
});

test('lo demás del día va plegado, sin contarse como pendiente', async t => {
  const { ventana } = await abreUnaPagina(t, 'diarias.html', conPartida());
  const resto = ventana.document.querySelector('.lo-demas');
  assert.equal(resto.open, false);
  assert.ok(resto.querySelectorAll('li').length >= 5);
  assert.match(ventana.document.querySelector('#diarias-dyn').textContent, /Llevas 0 de 5/);
});
