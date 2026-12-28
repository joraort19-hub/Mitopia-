/* Los avisos del rincón: cuánto duran, cómo se reparten los premios y qué pasa con lo que no se alcanzó a leer. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ponLaPagina } from './navegador.mjs';

ponLaPagina();
const { porLeer, repartePremios, tiempoDeLectura } = await import('../src/nucleo/avisos.js');
const { cierraLaCuenta } = await import('../src/cuenta/sesion.js');

/** Una página nueva de la misma visita: el portal vuelve a empezar, la memoria de la visita (`guardado`) sigue. */
function pagina(guardado, cuenta = 'luna') {
  globalThis.sessionStorage = {
    getItem: llave => guardado[llave] ?? null,
    setItem: (llave, valor) => {
      guardado[llave] = String(valor);
    },
    removeItem: llave => {
      delete guardado[llave];
    },
  };
  cierraLaCuenta(cuenta);
  delete porLeer.unico;
  delete porLeer.retomado;
  return porLeer();
}

const premio = titulo => ({ ic: '', t: titulo, x: 'texto', r: '+100 MP' });
const noticia = titulo => ({ ...premio(titulo), sola: 1 });
const titulos = lista => lista.map(uno => uno.t);

test('hasta tres premios salen completos en computadora; con más, dos y el resto en un renglón', () => {
  const tres = repartePremios(['a', 'b', 'c'].map(premio), 2);
  assert.deepEqual([titulos(tres.completas), titulos(tres.juntas)], [['a', 'b', 'c'], []]);
  const cinco = repartePremios(['a', 'b', 'c', 'd', 'e'].map(premio), 2);
  assert.deepEqual(
    [titulos(cinco.completas), titulos(cinco.juntas)],
    [
      ['a', 'b'],
      ['c', 'd', 'e'],
    ],
  );
});

test('lo que solo se dice una vez nunca queda dentro de «premios más», y sale primero', () => {
  const reparto = repartePremios(
    [premio('a'), noticia('especie nueva'), premio('b'), premio('c'), noticia('encargo'), premio('d')],
    1,
  );
  assert.deepEqual(titulos(reparto.completas), ['especie nueva', 'encargo', 'a']);
  assert.deepEqual(titulos(reparto.juntas), ['b', 'c', 'd']);
});

test('lo que no se leyó sale en la página siguiente; lo leído, no', () => {
  const guardado = {};
  const primera = pagina(guardado);
  const [sello, mision] = primera.suma([premio('sello'), premio('misión')]);
  primera.leidos([sello]);

  const segunda = pagina(guardado);
  const pendientes = segunda.suma([premio('medalla')]);
  assert.deepEqual(titulos(pendientes), ['medalla', mision.t], 'primero lo de ahora');
  assert.deepEqual(segunda.suma([]), [], 'en la misma página no se repite');
  segunda.leidos(pendientes);
  assert.deepEqual(guardado, {});
  assert.deepEqual(pagina(guardado).suma([]), []);
});

test('lo pendiente de una cuenta no le sale a otra', () => {
  const guardado = {};
  pagina(guardado, 'luna').suma([premio('sello')]);
  assert.deepEqual(pagina(guardado, 'beto').suma([]), []);
});

test('sin memoria de la visita, cada aviso sale en su página', () => {
  const sinMemoria = new Proxy(
    {},
    {
      get: () => {
        throw new Error('bloqueada');
      },
      set: () => {
        throw new Error('bloqueada');
      },
    },
  );
  assert.deepEqual(titulos(pagina(sinMemoria).suma([premio('sello')])), ['sello']);
});

test('un aviso largo dura más, sin pasar de catorce segundos', () => {
  assert.equal(tiempoDeLectura('Listo.'), 6500);
  assert.equal(tiempoDeLectura('a'.repeat(100)), 9500);
  assert.equal(tiempoDeLectura('a'.repeat(900)), 14000);
});
