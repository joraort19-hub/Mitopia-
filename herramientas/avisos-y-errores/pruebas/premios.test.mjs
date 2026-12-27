// Pruebas de unidad de los premios en el rincón, con Node:  node --test pruebas/*.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const FUENTE = readFileSync(new URL('../recursos/avisos.portal.js', import.meta.url), 'utf8');

/** Una página nueva de la misma visita: el portal vuelve a empezar, la memoria de la visita (`guardado`) sigue. */
function pagina(guardado, cuenta = 'luna') {
  const sessionStorage = {
    getItem: (llave) => guardado[llave] ?? null,
    setItem: (llave, valor) => { guardado[llave] = String(valor); },
    removeItem: (llave) => { delete guardado[llave]; },
  };
  return new Function('x', 'sessionStorage', 'window', FUENTE + '\nreturn { $porLeer: $porLeer(), $repartePremios, $tiempoDeLectura };')(cuenta, sessionStorage, {});
}

const premio = (titulo) => ({ ic: '', t: titulo, x: 'texto', r: '+100 MP' });
const noticia = (titulo) => ({ ...premio(titulo), sola: 1 });
const titulos = (lista) => lista.map((uno) => uno.t);

test('hasta tres premios salen completos en computadora; con más, dos y el resto en un renglón', () => {
  const { $repartePremios } = pagina({});
  const tres = $repartePremios(['a', 'b', 'c'].map(premio), 2);
  assert.deepEqual([titulos(tres.completas), titulos(tres.juntas)], [['a', 'b', 'c'], []]);
  const cinco = $repartePremios(['a', 'b', 'c', 'd', 'e'].map(premio), 2);
  assert.deepEqual([titulos(cinco.completas), titulos(cinco.juntas)], [['a', 'b'], ['c', 'd', 'e']]);
});

test('lo que solo se dice una vez nunca queda dentro de «premios más», y sale primero', () => {
  const reparto = pagina({}).$repartePremios([premio('a'), noticia('especie nueva'), premio('b'), premio('c'), noticia('encargo'), premio('d')], 1);
  assert.deepEqual(titulos(reparto.completas), ['especie nueva', 'encargo', 'a']);
  assert.deepEqual(titulos(reparto.juntas), ['b', 'c', 'd']);
});

test('lo que no se leyó sale en la página siguiente; lo leído, no', () => {
  const guardado = {};
  const primera = pagina(guardado);
  const [sello, mision] = primera.$porLeer.suma([premio('sello'), premio('misión')]);
  primera.$porLeer.leidos([sello]);

  const segunda = pagina(guardado);
  const pendientes = segunda.$porLeer.suma([premio('medalla')]);
  assert.deepEqual(titulos(pendientes), ['medalla', mision.t], 'primero lo de ahora');
  assert.deepEqual(segunda.$porLeer.suma([]), [], 'en la misma página no se repite');
  segunda.$porLeer.leidos(pendientes);
  assert.deepEqual(guardado, {});
  assert.deepEqual(pagina(guardado).$porLeer.suma([]), []);
});

test('lo pendiente de una cuenta no le sale a otra', () => {
  const guardado = {};
  pagina(guardado, 'luna').$porLeer.suma([premio('sello')]);
  assert.deepEqual(pagina(guardado, 'beto').$porLeer.suma([]), []);
});

test('sin memoria de la visita, cada aviso sale en su página', () => {
  const sinMemoria = new Proxy({}, { get: () => { throw new Error('bloqueada'); }, set: () => { throw new Error('bloqueada'); } });
  assert.deepEqual(titulos(pagina(sinMemoria).$porLeer.suma([premio('sello')])), ['sello']);
});

test('un aviso largo dura más, sin pasar de catorce segundos', () => {
  const { $tiempoDeLectura } = pagina({});
  assert.equal($tiempoDeLectura('Listo.'), 6500);
  assert.equal($tiempoDeLectura('a'.repeat(100)), 9500);
  assert.equal($tiempoDeLectura('a'.repeat(900)), 14000);
});
