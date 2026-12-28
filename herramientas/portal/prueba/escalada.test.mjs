/* La Escalada en su página: cómo se pinta la tabla del día en cada caso. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ponLaPagina, unMomento } from './navegador.mjs';

ponLaPagina();
const { escalada } = await import('../src/juegos/escalada.js');
const { juegosDelSalonCon } = await import('../src/juegos/puente.js');
const { cierraLaCuenta } = await import('../src/cuenta/sesion.js');

/** La página de la Escalada. `conexion` es la de la nube (null si no hay) y `tablas`, lo que contesta el servidor cada vez. */
function monta({ hayCuenta = true, conexion = { on() {} }, tablas = [] } = {}) {
  document.body.innerHTML = '<div id="escalada-dyn"><p>de fábrica</p></div>';
  const caja = document.querySelector('#escalada-dyn');
  const pedidas = [];
  const reintenta = [];
  const cliente = {
    async rpc(funcion, argumentos) {
      pedidas.push([funcion, argumentos]);
      const data = tablas.shift();
      return data ? { data } : { error: { message: 'sin respuesta' } };
    },
  };
  window.MitopiaNube = conexion
    ? { ...conexion, activo: true, listo: async () => {}, yo: () => 'yo', cliente: () => cliente }
    : { activo: false };
  const tarjeta = (enCaja, { titulo, texto, alReintentar }) => {
    enCaja.innerHTML = `${titulo}. ${texto}`;
    reintenta.push(alReintentar);
  };
  window.MITOPIA_ESTADO = { sinMundo: tarjeta, fallo: (enCaja, error, opciones) => tarjeta(enCaja, opciones) };
  cierraLaCuenta(hayCuenta ? 'cuenta-1' : null);
  return { caja, pedidas, reintenta };
}

const fila = (lugar, nick, puntos, pisos, yo = false) => ({ lugar, nick, nivel: 3, puntos, pisos, yo });
const TABLA = {
  dia: '2026-12-26',
  jugadores: 3,
  yo: { lugar: 2, puntos: 870, pisos: 5 },
  tabla: [fila(1, 'Sol', 1160, 6), fila(2, 'Luna', 870, 5, true), fila(3, 'Mar <b>', 100, 1)],
};

/* Cada nombre es un botón que abre la tarjeta de viajero de esa persona. */
const suNombre = nick =>
  `<button type="button" class="nombre-v" data-viajero="${nick}" aria-label="Tarjeta de viajero de ${nick}">${nick}</button> `;

test('en la página de otro juego no toca nada', async () => {
  const { caja, pedidas } = monta({ tablas: [TABLA] });
  escalada().pagina('trineo');
  await unMomento();
  assert.equal(caja.innerHTML, '<p>de fábrica</p>');
  assert.deepEqual(pedidas, []);
});

test('de visita invita a entrar con cuenta y no le pide nada al servidor', async () => {
  const { caja, pedidas } = monta({ hayCuenta: false, tablas: [TABLA] });
  escalada().pagina('escalada');
  await unMomento();
  assert.match(caja.innerHTML, /Con tu cuenta, tu mejor escalada del día entra a esta tabla/);
  assert.deepEqual(pedidas, []);
});

test('con cuenta pinta la tabla del día: fecha, jugadores, medallas y la fila propia marcada', async () => {
  const { caja, pedidas } = monta({ tablas: [TABLA] });
  escalada().pagina('escalada');
  assert.match(caja.innerHTML, /Cargando la tabla de hoy/);
  await unMomento();
  assert.deepEqual(pedidas, [['escalada_tabla', {}]]);
  assert.match(caja.innerHTML, /<b>Hoy, 26 de diciembre<\/b> · 3 jugadores han subido/);
  assert.ok(
    caja.innerHTML.includes(
      `<tr><td class="c">🥇</td><td>${suNombre('Sol')}<small class="nota">nivel 3</small></td><td class="n">6</td><td class="n">1,160</td></tr>`,
    ),
  );
  assert.ok(caja.innerHTML.includes(`<tr class="yo"><td class="c">🥈</td><td>${suNombre('Luna')}`));
  assert.equal(caja.innerHTML.match(/<tr/g).length, 4); // el encabezado y tres jugadores
  assert.doesNotMatch(caja.innerHTML, /Tú vas en el lugar|Todavía no subes hoy/);
});

test('el nombre de un jugador se escribe como texto, no como HTML', async () => {
  const { caja } = monta({ tablas: [TABLA] });
  escalada().pagina('escalada');
  await unMomento();
  assert.ok(caja.innerHTML.includes(suNombre('Mar &lt;b&gt;')));
  assert.doesNotMatch(caja.innerHTML, /Mar <b>/);
});

test('quien va más abajo de la tabla ve su lugar aparte', async () => {
  const lejos = { ...TABLA, jugadores: 40, yo: { lugar: 34, puntos: 100, pisos: 1 }, tabla: [fila(1, 'Sol', 1160, 6)] };
  const { caja } = monta({ tablas: [lejos] });
  escalada().pagina('escalada');
  await unMomento();
  assert.match(caja.innerHTML, /Tú vas en el lugar 34 con 100 puntos \(1 piso\)\./);
});

test('quien no ha subido hoy lo sabe, y una tabla vacía invita a estrenarla', async () => {
  const sinMi = { ...TABLA, yo: null, tabla: [fila(1, 'Sol', 1160, 6)], jugadores: 1 };
  const conGente = monta({ tablas: [sinMi] });
  escalada().pagina('escalada');
  await unMomento();
  assert.match(conGente.caja.innerHTML, /1 jugador ha subido/);
  assert.match(conGente.caja.innerHTML, /Todavía no subes hoy/);

  const vacia = monta({ tablas: [{ dia: '2026-01-05', jugadores: 0, yo: null, tabla: [] }] });
  escalada().pagina('escalada');
  await unMomento();
  assert.match(vacia.caja.innerHTML, /Hoy, 5 de enero/);
  assert.match(vacia.caja.innerHTML, /Nadie ha subido hoy todavía/);
  assert.doesNotMatch(vacia.caja.innerHTML, /<table/);
});

test('sin conexión con el Mundo en línea lo dice, sin tabla, y ofrece reintentar', async () => {
  const sinNube = monta({ conexion: null });
  escalada().pagina('escalada');
  await unMomento();
  assert.match(sinNube.caja.innerHTML, /No llegó la tabla de hoy/);

  const respuestas = [];
  const servidorCaido = monta({ tablas: respuestas });
  escalada().pagina('escalada');
  await unMomento();
  assert.match(servidorCaido.caja.innerHTML, /No llegó la tabla de hoy/);

  respuestas.push(TABLA);
  servidorCaido.reintenta[0]();
  await unMomento();
  assert.match(servidorCaido.caja.innerHTML, /3 jugadores han subido/);
});

test('cada escalada que el servidor anota vuelve a pintar la tabla; si no la valida, lo avisa', async () => {
  const oyentes = {};
  const conexion = {
    on: (evento, oyente) => {
      oyentes[evento] = oyente;
    },
  };
  const mejorada = {
    ...TABLA,
    yo: { lugar: 1, puntos: 1500, pisos: 8 },
    tabla: [fila(1, 'Luna', 1500, 8, true), fila(2, 'Sol', 1160, 6)],
  };
  const { caja, pedidas } = monta({ conexion, tablas: [TABLA, mejorada, mejorada] });
  escalada().pagina('escalada');
  await unMomento();
  assert.equal(typeof oyentes.record, 'function');

  oyentes.record({ ok: true, puntos: 1500, pisos: 8 });
  await unMomento();
  assert.equal(pedidas.length, 2);
  assert.ok(caja.innerHTML.includes(`<tr class="yo"><td class="c">🥇</td><td>${suNombre('Luna')}`));
  assert.doesNotMatch(caja.innerHTML, /no entró a la tabla/);

  oyentes.record({ ok: false, motivo: 'imposible' });
  await unMomento();
  assert.match(caja.innerHTML, /no pudo validar tu última escalada, así que no entró a la tabla/);
  assert.match(caja.innerHTML, /<table/); // la tabla sigue a la vista

  oyentes.record(null); // el servidor no contestó
  await unMomento();
  assert.match(caja.innerHTML, /no entró a la tabla/);
});

test('el Gran Tablero y la Escalada no cuentan como juegos del Salón con récord', () => {
  const marca = { p: 100, t: 1 };
  assert.equal(juegosDelSalonCon({ trineo: marca, nado: marca, tablero: marca, escalada: marca }), 2);
  assert.equal(juegosDelSalonCon({ escalada: marca }), 0);
  assert.equal(juegosDelSalonCon({}), 0);
  assert.equal(juegosDelSalonCon(undefined), 0);
});
