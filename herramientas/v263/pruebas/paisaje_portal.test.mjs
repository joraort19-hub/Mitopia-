// Pruebas de unidad del paisaje sonoro en el portal (v26.3), con Node:  node --test pruebas/*.test.mjs
//   · qué tema y cuántas capas le tocan a cada página ($paisajeDe, en recursos/paisaje.portal.js)
//   · que cada tierra que el portal puede pedir tenga su tema en herramientas/paisaje-sonoro
//   · que el bloque solo use del portal lo que desde su lugar se alcanza (pide `npm install` en ../juegos3d)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

import { PROFUNDIDAD } from '../../paisaje-sonoro/src/partitura.js';
import { TEMAS } from '../../paisaje-sonoro/src/temas.js';

const MODULO = readFileSync(new URL('../recursos/paisaje.portal.js', import.meta.url), 'utf8');
const PORTAL = readFileSync(new URL('../../../portal.js', import.meta.url), 'utf8');
const ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,';   // donde cambios/paisaje.py pone el bloque
const DEL_NAVEGADOR = ['window', 'sessionStorage', 'Promise', 'Object', 'String'];

// El analizador es el de ESLint, que ya está instalado para revisar los juegos.
const pide = createRequire(new URL('../../juegos3d/package.json', import.meta.url));
const espree = pide('espree'), alcances = pide('eslint-scope');
const analiza = (fuente) => alcances.analyze(espree.parse(fuente, { ecmaVersion: 2022, range: true }), { ecmaVersion: 2022 });

/** Los nombres que un trozo de código usa sin declararlos él mismo. */
function nombresQueVienenDeFuera(fuente) {
  return [...new Set(analiza(fuente).globalScope.through.map((uso) => uso.identifier.name))];
}

/** Los nombres que se alcanzan desde un lugar del código: los de la función que lo envuelve y los de las de más afuera. */
function nombresAlAlcance(fuente, lugar) {
  const envuelven = analiza(fuente).scopes.filter((alcance) => alcance.block.range[0] <= lugar && lugar < alcance.block.range[1]);
  return new Set(envuelven.flatMap((alcance) => alcance.variables.map((variable) => variable.name)));
}

// La regla no usa nada del portal: se arma sola.
const { $paisajeDe } = new Function(MODULO + '\nreturn { $paisajeDe };')();

const TIERRAS = Object.keys(TEMAS);
const de = (pagina, { mapaDe = '', lugar = null, recordada = '' } = {}) => $paisajeDe(pagina, mapaDe, lugar, TIERRAS, recordada);

test('en el mapa de una tierra suena la base de su tema', () => {
  assert.deepEqual(de('isla', { mapaDe: 'isla' }), { tierra: 'isla', sitio: 'mapa' });
  assert.deepEqual(de('ciudad', { mapaDe: 'coralina' }), { tierra: 'coralina', sitio: 'mapa' });
  assert.deepEqual(de('mapa', { mapaDe: 'central' }), { tierra: 'central', sitio: 'mapa' });
});

test('dentro de un lugar entra la melodía de la tierra del lugar, vengas de donde vengas', () => {
  assert.deepEqual(de('cocina', { lugar: 'aurora-chocolateria-alpina', recordada: 'isla' }), { tierra: 'aurora', sitio: 'lugar' });
  assert.deepEqual(de('rueda', { lugar: 'dulce' }), { tierra: 'dulce', sitio: 'lugar' });
});

test('una página sin tierra sigue con la última tierra por la que pasaste, con melodía', () => {
  assert.deepEqual(de('mochila', { recordada: 'draco' }), { tierra: 'draco', sitio: 'lugar' });
  assert.deepEqual(de('buscar', { lugar: 'todo', recordada: 'oasis' }), { tierra: 'oasis', sitio: 'lugar' }, '«?en=» también lo usa el buscador');
});

test('sin tierra recordada (o con una que no existe) suena el Centro de Mitopía, que es la casa', () => {
  assert.deepEqual(de('portada'), { tierra: 'isla', sitio: 'lugar' });
  assert.deepEqual(de('banco', { recordada: 'atlantida' }), { tierra: 'isla', sitio: 'lugar' });
});

test('en un juego y en una Aventura el portal calla: ahí la música la lleva el juego', () => {
  assert.equal(de('juego', { mapaDe: 'aurora', recordada: 'aurora' }), null);
  assert.equal(de('aventura', { recordada: 'isla' }), null);
});

test('todo lo que el portal puede pedir tiene tema y capas', () => {
  for (const tierra of TIERRAS) {
    for (const pedido of [de('ciudad', { mapaDe: tierra }), de('tienda', { lugar: tierra + '-x' }), de('mochila', { recordada: tierra })]) {
      assert.ok(TEMAS[pedido.tierra], pedido.tierra);
      assert.ok(PROFUNDIDAD[pedido.sitio] >= 1, pedido.sitio);
    }
  }
});

test('el bloque solo usa del portal lo que se alcanza desde donde va puesto', () => {
  const lugar = PORTAL.indexOf(ANCLA_EN_EL_PORTAL);
  assert.ok(lugar > 0, 'portal.js ya no trae la línea junto a la que va el bloque');
  const alAlcance = nombresAlAlcance(PORTAL, lugar);
  const faltan = nombresQueVienenDeFuera(MODULO).filter((nombre) => !DEL_NAVEGADOR.includes(nombre) && !alAlcance.has(nombre));
  assert.deepEqual(faltan, [], 'el bloque usa nombres que ahí no existen: ' + faltan.join(', '));
});
