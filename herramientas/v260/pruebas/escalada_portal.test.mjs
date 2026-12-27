// Pruebas de unidad de la Escalada en el portal (v26.0), con Node:  node --test pruebas/*.test.mjs
//   · el módulo del portal (recursos/escalada.portal.js): cómo pinta la tabla del día en cada caso
//   · lo que la página y la noticia cuentan de las reglas, contra las reglas del juego
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MEJORAS, REGLAS } from '../../juegos3d/src/escalada/reglas.js';

const recurso = (nombre) => readFileSync(new URL('../recursos/' + nombre, import.meta.url), 'utf8');
const PISOS = JSON.parse(readFileSync(new URL('../../juegos3d/src/datos/escalada.json', import.meta.url), 'utf8')).pisos;

// ------------------------------------------------------------ el módulo del portal

const escapa = (texto) => String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const conComas = (numero) => Number(numero).toLocaleString('en-US');

/**
 * El módulo, armado como dentro de portal.js: recibe lo que ahí toma del portal (p, b, q, x) y `window`.
 * `nube` hace de MITOPIA_NUBE245: { conexion (o null si no hay), tablas: lo que contesta el servidor cada vez }.
 * MITOPIA_ESTADO (v27.4) es quien dibuja la tarjeta de «algo falló»: aquí solo escribe su texto y guarda cómo reintentar.
 */
function monta({ hayCuenta = true, conexion = { n: { on() {} } }, tablas = [] } = {}) {
  const caja = {
    innerHTML: '<p>de fábrica</p>',
    insertAdjacentHTML(donde, html) { this.innerHTML = html + this.innerHTML; },
  };
  const pedidas = [];
  const reintenta = [];
  const ventana = {
    MITOPIA_NUBE245: {
      nube: async () => conexion,
      rpc: async (laConexion, funcion, argumentos) => {
        pedidas.push([funcion, argumentos]);
        const tabla = tablas.shift();
        if (!tabla) throw new Error('sin respuesta');
        return tabla;
      },
    },
  };
  const tarjeta = (enCaja, opciones) => {
    enCaja.innerHTML = opciones.titulo + '. ' + opciones.texto;
    reintenta.push(opciones.alReintentar);
  };
  const estado = { sinMundo: tarjeta, fallo: (enCaja, error, opciones) => tarjeta(enCaja, opciones) };
  const busca = (selector) => (selector === '#escalada-dyn' ? caja : null);
  const modulo = new Function('p', 'b', 'q', 'x', 'window', 'MITOPIA_ESTADO', recurso('escalada.portal.js') + '\nreturn { $escalada, $juegosDelSalonCon };')(
    busca, escapa, conComas, hayCuenta ? 'cuenta-1' : '', ventana, estado);
  return { ...modulo, caja, pedidas, reintenta };
}

/** Deja correr las promesas pendientes (la conexión, la tabla). */
const unMomento = () => new Promise((listo) => setTimeout(listo, 0));

const fila = (lugar, nick, puntos, pisos, yo = false) => ({ lugar, nick, nivel: 3, puntos, pisos, yo });
const TABLA = { dia: '2026-12-26', jugadores: 3, yo: { lugar: 2, puntos: 870, pisos: 5 },
  tabla: [fila(1, 'Sol', 1160, 6), fila(2, 'Luna', 870, 5, true), fila(3, 'Mar <b>', 100, 1)] };

test('en la página de otro juego no toca nada', async () => {
  const { $escalada, caja, pedidas } = monta({ tablas: [TABLA] });
  $escalada().pagina('trineo');
  await unMomento();
  assert.equal(caja.innerHTML, '<p>de fábrica</p>');
  assert.deepEqual(pedidas, []);
});

test('de visita invita a entrar con cuenta y no le pide nada al servidor', async () => {
  const { $escalada, caja, pedidas } = monta({ hayCuenta: false, tablas: [TABLA] });
  $escalada().pagina('escalada');
  await unMomento();
  assert.match(caja.innerHTML, /Con tu cuenta, tu mejor escalada del día entra a esta tabla/);
  assert.deepEqual(pedidas, []);
});

test('con cuenta pinta la tabla del día: fecha, jugadores, medallas y la fila propia marcada', async () => {
  const { $escalada, caja, pedidas } = monta({ tablas: [TABLA] });
  $escalada().pagina('escalada');
  assert.match(caja.innerHTML, /Cargando la tabla de hoy/);
  await unMomento();
  assert.deepEqual(pedidas, [['escalada_tabla', {}]]);
  assert.match(caja.innerHTML, /<b>Hoy, 26 de diciembre<\/b> · 3 jugadores han subido/);
  assert.match(caja.innerHTML, /<tr><td class="c">🥇<\/td><td>Sol <small class="nota">nivel 3<\/small><\/td><td class="n">6<\/td><td class="n">1,160<\/td><\/tr>/);
  assert.match(caja.innerHTML, /<tr class="yo"><td class="c">🥈<\/td><td>Luna /);
  assert.equal(caja.innerHTML.match(/<tr/g).length, 4);                    // el encabezado y tres jugadores
  assert.doesNotMatch(caja.innerHTML, /Tú vas en el lugar|Todavía no subes hoy/);
});

test('el nombre de un jugador se escribe como texto, no como HTML', async () => {
  const { $escalada, caja } = monta({ tablas: [TABLA] });
  $escalada().pagina('escalada');
  await unMomento();
  assert.match(caja.innerHTML, /Mar &lt;b&gt; /);
  assert.doesNotMatch(caja.innerHTML, /Mar <b>/);
});

test('quien va más abajo de la tabla ve su lugar aparte', async () => {
  const lejos = { ...TABLA, jugadores: 40, yo: { lugar: 34, puntos: 100, pisos: 1 }, tabla: [fila(1, 'Sol', 1160, 6)] };
  const { $escalada, caja } = monta({ tablas: [lejos] });
  $escalada().pagina('escalada');
  await unMomento();
  assert.match(caja.innerHTML, /Tú vas en el lugar 34 con 100 puntos \(1 piso\)\./);
});

test('quien no ha subido hoy lo sabe, y una tabla vacía invita a estrenarla', async () => {
  const sinMi = { ...TABLA, yo: null, tabla: [fila(1, 'Sol', 1160, 6)], jugadores: 1 };
  const conGente = monta({ tablas: [sinMi] });
  conGente.$escalada().pagina('escalada');
  await unMomento();
  assert.match(conGente.caja.innerHTML, /1 jugador ha subido/);
  assert.match(conGente.caja.innerHTML, /Todavía no subes hoy/);

  const vacia = monta({ tablas: [{ dia: '2026-01-05', jugadores: 0, yo: null, tabla: [] }] });
  vacia.$escalada().pagina('escalada');
  await unMomento();
  assert.match(vacia.caja.innerHTML, /Hoy, 5 de enero/);
  assert.match(vacia.caja.innerHTML, /Nadie ha subido hoy todavía/);
  assert.doesNotMatch(vacia.caja.innerHTML, /<table/);
});

test('sin conexión con el Mundo en línea lo dice, sin tabla, y ofrece reintentar', async () => {
  const sinNube = monta({ conexion: null });
  sinNube.$escalada().pagina('escalada');
  await unMomento();
  assert.match(sinNube.caja.innerHTML, /No llegó la tabla de hoy/);

  const respuestas = [];
  const servidorCaido = monta({ tablas: respuestas });
  servidorCaido.$escalada().pagina('escalada');
  await unMomento();
  assert.match(servidorCaido.caja.innerHTML, /No llegó la tabla de hoy/);

  respuestas.push(TABLA);
  servidorCaido.reintenta[0]();
  await unMomento();
  assert.match(servidorCaido.caja.innerHTML, /3 jugadores han subido/);
});

test('cada escalada que el servidor anota vuelve a pintar la tabla; si no la valida, lo avisa', async () => {
  const oyentes = {};
  const conexion = { n: { on: (evento, oyente) => { oyentes[evento] = oyente; } } };
  const mejorada = { ...TABLA, yo: { lugar: 1, puntos: 1500, pisos: 8 }, tabla: [fila(1, 'Luna', 1500, 8, true), fila(2, 'Sol', 1160, 6)] };
  const { $escalada, caja, pedidas } = monta({ conexion, tablas: [TABLA, mejorada, mejorada] });
  $escalada().pagina('escalada');
  await unMomento();
  assert.equal(typeof oyentes.record, 'function');

  oyentes.record({ ok: true, puntos: 1500, pisos: 8 });
  await unMomento();
  assert.equal(pedidas.length, 2);
  assert.match(caja.innerHTML, /<tr class="yo"><td class="c">🥇<\/td><td>Luna /);
  assert.doesNotMatch(caja.innerHTML, /no entró a la tabla/);

  oyentes.record({ ok: false, motivo: 'imposible' });
  await unMomento();
  assert.match(caja.innerHTML, /no pudo validar tu última escalada, así que no entró a la tabla/);
  assert.match(caja.innerHTML, /<table/);                                  // la tabla sigue a la vista

  oyentes.record(null);                                                    // el servidor no contestó
  await unMomento();
  assert.match(caja.innerHTML, /no entró a la tabla/);
});

test('el Gran Tablero y la Escalada no cuentan como juegos del Salón con récord', () => {
  const { $juegosDelSalonCon } = monta();
  const marca = { p: 100, t: 1 };
  assert.equal($juegosDelSalonCon({ trineo: marca, nado: marca, tablero: marca, escalada: marca }), 2);
  assert.equal($juegosDelSalonCon({ escalada: marca }), 0);
  assert.equal($juegosDelSalonCon({}), 0);
  assert.equal($juegosDelSalonCon(undefined), 0);
});

// ------------------------------------------------------------ lo que el sitio cuenta de las reglas

const segundos = Object.values(PISOS).map((piso) => piso.segundos);
const LO_QUE_DICEN_LAS_REGLAS = {
  'cuánto dura un piso': `de ${Math.min(...segundos)} a ${Math.max(...segundos)} segundos`,
  'cada cuántos pisos hay mejora': `Cada ${REGLAS.pisosPorTramo} pisos el ritmo sube y eliges una mejora`,
  'cuándo termina': { 3: 'termina al tercer fallo' }[REGLAS.fallosParaTerminar],
  'cuántos juegos entran': `uno de los ${Object.keys(PISOS).length} juegos`,
};

test('la página dice las reglas con los números del juego', () => {
  const pagina = recurso('pagina.html');
  for (const [queEs, frase] of Object.entries(LO_QUE_DICEN_LAS_REGLAS)) assert.ok(frase && pagina.includes(frase), `${queEs}: «${frase}»`);
  for (const mejora of Object.values(MEJORAS)) assert.ok(pagina.includes(`<li><b>${mejora.nombre}</b> · ${mejora.di}</li>`), mejora.nombre);
  assert.ok(pagina.includes(`vale ${REGLAS.puntosPorPiso} puntos, más ${REGLAS.puntosPorSegundo} por cada segundo que te sobre`));
});

test('las metas que la página pone de ejemplo existen en la tabla de pisos', () => {
  const metas = Object.values(PISOS).map((piso) => piso.di.toLowerCase());
  const ejemplos = [...recurso('pagina.html').matchAll(/«([^»]+)»/g)].map((cita) => cita[1].toLowerCase());
  assert.equal(ejemplos.length, 3);
  for (const ejemplo of ejemplos) assert.ok(metas.includes(ejemplo), ejemplo);
});

test('la noticia y el recuadro del Salón no contradicen las reglas', () => {
  const noticia = recurso('noticia.html'), salon = recurso('salon.html');
  for (const queEs of ['cuánto dura un piso', 'cada cuántos pisos hay mejora', 'cuándo termina', 'cuántos juegos entran']) {
    assert.ok(noticia.includes(LO_QUE_DICEN_LAS_REGLAS[queEs]), 'noticia, ' + queEs);
  }
  for (const mejora of Object.values(MEJORAS)) assert.ok(noticia.includes(`<b>${mejora.nombre}</b>`), mejora.nombre);
  for (const queEs of ['cuándo termina', 'cuántos juegos entran']) assert.ok(salon.includes(LO_QUE_DICEN_LAS_REGLAS[queEs]), 'Salón, ' + queEs);
});
