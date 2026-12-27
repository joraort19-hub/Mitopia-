// Pruebas de unidad de lo que decide el portal (portal/*.portal.js), con Node:  node --test pruebas/*.test.mjs
//   · qué tema, cuántas capas y qué ambiente le tocan a cada página ($paisajeDe);
//   · que sus tablas nombren solo ambientes, páginas y lugares que existen;
//   · qué juegos dan cada disco ($discosDe);
//   · que los bloques solo usen del portal lo que desde su lugar se alcanza (pide `npm install` en ../juegos3d).
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';

import { AMBIENTES } from '../src/ambientes.js';
import { PROFUNDIDAD } from '../src/partitura.js';
import { TEMAS } from '../src/temas.js';

const SITIO = new URL('../../../', import.meta.url);
const delSitio = (archivo) => readFileSync(new URL(archivo, SITIO), 'utf8');
const bloque = (archivo) => readFileSync(new URL('../portal/' + archivo, import.meta.url), 'utf8');
const PAISAJE = bloque('paisaje.portal.js'), DISCOS = bloque('discos.portal.js'), PORTAL = delSitio('portal.js');
const ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,';   // donde herramientas/v265 pone los bloques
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

/** La tabla JSON que un archivo del sitio trae después de esa marca. */
function tabla(fuente, marca) {
  const desde = fuente.indexOf(marca) + marca.length;
  assert.ok(desde >= marca.length, `no está «${marca}»`);
  let hondo = 0, enTexto = false;
  for (let i = desde; ; i++) {
    const letra = fuente[i];
    if (enTexto) { if (letra === '\\') i++; else if (letra === '"') enTexto = false; continue; }
    if (letra === '"') enTexto = true;
    else if ('{['.includes(letra)) hondo++;
    else if (']}'.includes(letra) && --hondo === 0) return JSON.parse(fuente.slice(desde, i + 1));
  }
}

// Las reglas no usan nada del portal: se arman solas.
const { $paisajeDe, $AMBIENTE_DEL_MAPA, $AMBIENTE_DE_LA_PAGINA, $AMBIENTE_DEL_LUGAR } = new Function(PAISAJE + '\nreturn { $paisajeDe, $AMBIENTE_DEL_MAPA, $AMBIENTE_DE_LA_PAGINA, $AMBIENTE_DEL_LUGAR };')();
const { $discosDe, $DISCOS } = new Function(DISCOS + '\nreturn { $discosDe, $DISCOS };')();

const JUEGOS = tabla(delSitio(readdirSync(SITIO).find((archivo) => /^datos\.\w+\.js$/.test(archivo))), '"juegos":');
const LUGARES = tabla(delSitio('lugares.js'), 'var LUGARES = ');
const TIERRAS = Object.keys(TEMAS);
const de = (pagina, { muestra = '', mapaDe = '', lugar = null, recordada = '' } = {}) => $paisajeDe(pagina, muestra, mapaDe, lugar, TIERRAS, recordada);

test('en el mapa de una tierra suena la base de su tema y su propio ambiente', () => {
  assert.deepEqual(de('isla', { mapaDe: 'isla' }), { tierra: 'isla', sitio: 'mapa', ambiente: 'bosque' });
  assert.deepEqual(de('ciudad', { mapaDe: 'coralina' }), { tierra: 'coralina', sitio: 'mapa', ambiente: 'submarino' });
  assert.deepEqual(de('mapa', { mapaDe: 'central' }), { tierra: 'central', sitio: 'mapa', ambiente: 'mar' });
});

test('dentro de un lugar entra la melodía de su tierra, vengas de donde vengas, y suena como su página', () => {
  assert.deepEqual(de('cocina', { lugar: 'aurora-chocolateria-alpina', recordada: 'isla' }), { tierra: 'aurora', sitio: 'lugar', ambiente: 'cocina' });
  assert.deepEqual(de('platillo', { muestra: 'pan', lugar: 'cempasuchil-panaderia-calabaza' }), { tierra: 'cempasuchil', sitio: 'lugar', ambiente: 'horno' });
  assert.deepEqual(de('rueda', { lugar: 'dulce' }), { tierra: 'dulce', sitio: 'lugar', ambiente: 'feria' });
});

test('un lugar que no se parece a su página tiene su propio ambiente, aunque la página sea un mapa', () => {
  assert.deepEqual(de('juegos', { lugar: 'aurora-grutas-de-hielo' }), { tierra: 'aurora', sitio: 'lugar', ambiente: 'cueva' });
  assert.deepEqual(de('mapa', { mapaDe: 'central', lugar: 'caldera-estacion-de-vapor' }), { tierra: 'caldera', sitio: 'lugar', ambiente: 'maquinas' });
  assert.deepEqual(de('isla', { mapaDe: 'isla', lugar: 'isla-rio' }), { tierra: 'isla', sitio: 'lugar', ambiente: 'agua' });
});

test('las tiendas que comparten página suenan cada una como lo que vende', () => {
  assert.equal(de('puesto', { lugar: 'aurora-ropa-de-invierno' }).ambiente, 'costura');
  assert.equal(de('puesto', { lugar: 'coralina-taller-submarino' }).ambiente, 'pintura');
  assert.equal(de('puesto', { lugar: 'heroes-puerto-viejo' }).ambiente, 'mar');
  assert.equal(de('puesto', { lugar: 'aurora-neveria-copo-dulce' }).ambiente, 'mercado');
  assert.equal(de('curiosidades', { lugar: 'coralina-baul-de-las-mareas' }).ambiente, 'submarino');
  assert.equal(de('farmacia').ambiente, 'biblioteca');
});

test('un edificio sin «?en=» suena como lo que es, con lo de la última tierra por la que pasaste', () => {
  assert.deepEqual(de('banco', { recordada: 'heroes' }), { tierra: 'heroes', sitio: 'lugar', ambiente: 'monedas' });
  assert.deepEqual(de('pastel'), { tierra: 'isla', sitio: 'lugar', ambiente: 'horno' });
});

test('una página que no es un lugar sigue con el tema de la última tierra y no tiene ambiente', () => {
  assert.deepEqual(de('mochila', { recordada: 'draco' }), { tierra: 'draco', sitio: 'lugar', ambiente: '' });
  assert.deepEqual(de('buscar', { lugar: 'todo', recordada: 'oasis' }), { tierra: 'oasis', sitio: 'lugar', ambiente: '' }, '«?en=» también lo usa el buscador');
  assert.deepEqual(de('portada'), { tierra: 'isla', sitio: 'lugar', ambiente: '' }, 'sin tierra recordada suena el Centro de Mitopía, que es la casa');
  assert.equal(de('ajustes', { recordada: 'atlantida' }).tierra, 'isla', 'una tierra que no existe tampoco cuenta');
});

test('en un juego y en una Aventura el portal calla: ahí el sonido lo lleva el juego', () => {
  assert.equal(de('juego', { muestra: 'trineo', recordada: 'aurora' }), null);
  assert.equal(de('aventura', { muestra: 'isla', recordada: 'isla' }), null);
});

test('todo ambiente que el portal pide existe, y ninguno de los que existen se queda sin sonar', () => {
  const pedidos = new Set([...Object.values($AMBIENTE_DEL_MAPA), ...Object.keys($AMBIENTE_DE_LA_PAGINA), ...Object.keys($AMBIENTE_DEL_LUGAR)]);
  assert.deepEqual([...pedidos].sort(), Object.keys(AMBIENTES).sort());
  assert.deepEqual(Object.keys($AMBIENTE_DEL_MAPA).sort(), [...TIERRAS].sort());
});

test('las tablas nombran páginas y lugares que están en el sitio, cada uno una sola vez', () => {
  const paginas = new Set(readdirSync(SITIO).filter((archivo) => archivo.endsWith('.html')).flatMap((archivo) => {
    const cuerpo = /<body[^>]*data-pagina="([^"]+)"[^>]*>/.exec(delSitio(archivo));
    if (!cuerpo) return [];
    const muestra = /data-id="([^"]+)"/.exec(cuerpo[0]);
    return muestra ? [cuerpo[1], `${cuerpo[1]}:${muestra[1]}`] : [cuerpo[1]];
  }));
  for (const [donde, nombradas] of [[paginas, $AMBIENTE_DE_LA_PAGINA], [new Set(Object.keys(LUGARES)), $AMBIENTE_DEL_LUGAR]]) {
    const todas = Object.values(nombradas).flatMap((juntas) => juntas.split(' '));
    assert.equal(new Set(todas).size, todas.length, 'una está repetida');
    assert.deepEqual(todas.filter((cual) => !donde.has(cual)), [], 'estas no existen');
  }
});

test('los 69 lugares de las tierras tienen ambiente', () => {
  for (const [clave, [archivo]] of Object.entries(LUGARES)) {
    const cuerpo = /<body[^>]*>/.exec(delSitio(archivo))[0], dato = (nombre) => (new RegExp(`${nombre}="([^"]*)"`).exec(cuerpo) || ['', ''])[1];
    const pagina = dato('data-pagina');
    const suena = de(pagina, { muestra: dato('data-id'), mapaDe: { isla: 'isla', mapa: 'central' }[pagina] || '', lugar: clave });
    assert.ok(AMBIENTES[suena.ambiente], `${clave} (${archivo}) no tiene ambiente`);
    assert.equal(suena.tierra, clave.split('-')[0]);
    assert.ok(PROFUNDIDAD[suena.sitio] >= 1);
  }
});

test('cada disco se gana con los juegos donde suena su tema', () => {
  const discos = $discosDe(JUEGOS, {});
  assert.deepEqual(Object.keys($DISCOS).sort(), [...TIERRAS].sort(), 'hay un disco por tema');
  for (const { tierra, juegos, faltan } of discos) {
    assert.equal(juegos.length, tierra === 'central' ? 1 : 3, `${tierra}: ${juegos}`);
    assert.deepEqual(faltan, juegos, 'sin récords faltan todos');
  }
  assert.deepEqual(discos.find((disco) => disco.tierra === 'central').juegos, ['tablero']);
  assert.ok(!discos.some((disco) => disco.juegos.includes('escalada')));
});

test('un disco es del jugador cuando ya jugó todos sus juegos', () => {
  const cual = (marcas, tierra) => $discosDe(JUEGOS, marcas).find((disco) => disco.tierra === tierra);
  const deAurora = cual({}, 'aurora').juegos, [falta, ...jugados] = deAurora;
  assert.deepEqual(cual(Object.fromEntries(jugados.map((juego) => [juego, { p: 10 }])), 'aurora').faltan, [falta]);
  assert.deepEqual(cual(Object.fromEntries(deAurora.map((juego) => [juego, { p: 10 }])), 'aurora').faltan, []);
});

test('los bloques solo usan del portal lo que se alcanza desde donde van puestos', () => {
  const lugar = PORTAL.indexOf(ANCLA_EN_EL_PORTAL);
  assert.ok(lugar > 0, 'portal.js ya no trae la línea junto a la que van los bloques');
  const alAlcance = nombresAlAlcance(PORTAL, lugar);
  for (const fuente of [PAISAJE, DISCOS]) {
    const faltan = nombresQueVienenDeFuera(fuente).filter((nombre) => !DEL_NAVEGADOR.includes(nombre) && !alAlcance.has(nombre));
    assert.deepEqual(faltan, [], 'un bloque usa nombres que ahí no existen: ' + faltan.join(', '));
  }
});
