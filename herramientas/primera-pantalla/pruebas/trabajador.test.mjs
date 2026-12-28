// Pruebas de unidad del trabajador que avisa con Mitopía cerrada (recursos/avisos.sw.js), con Node:
//   node --test pruebas/*.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const EL_TRABAJADOR = readFileSync(new URL('../recursos/avisos.sw.js', import.meta.url), 'utf8');
const HORA = 36e5, DIA = 24 * HORA, AHORA = Date.UTC(2026, 11, 27, 18, 0, 0);

const trabajador = new Function('self', EL_TRABAJADOR + '\nreturn { avisoDeLoListo };')({ addEventListener() {} });

test('el trabajador no avisa si nada está listo ni de lo que ya avisó', () => {
  const pendiente = { cuando: AHORA + HORA, titulo: 'Tu jardín dio fruto', texto: 'Hay una planta lista para cosechar.', pagina: 'jardin.html' };
  assert.equal(trabajador.avisoDeLoListo([pendiente], AHORA), null);
  assert.equal(trabajador.avisoDeLoListo([{ ...pendiente, cuando: AHORA - HORA, avisado: true }], AHORA), null);
});

test('una cosa lista se avisa con su texto y abre su página; varias se juntan en un aviso que abre la portada', () => {
  const fruto = { cuando: AHORA - HORA, titulo: 'Tu jardín dio fruto', texto: 'Hay una planta lista para cosechar.', pagina: 'jardin.html' };
  const viaje = { cuando: AHORA - 2 * HORA, titulo: '¡Grifito volvió de su expedición!', texto: 'Entra a ver qué trajo.', pagina: 'expediciones.html' };
  assert.deepEqual(trabajador.avisoDeLoListo([fruto], AHORA), { titulo: fruto.titulo, texto: fruto.texto, pagina: 'jardin.html', cuantos: 1 });
  const juntos = trabajador.avisoDeLoListo([fruto, viaje], AHORA);
  assert.equal(juntos.titulo, 'Hay 2 cosas listas en Mitopía');
  assert.equal(juntos.pagina, 'index.html');
  assert.equal(juntos.cuantos, 2);
});

/** El bloque del trabajador sin conexión con un aparato de mentira: lo guardado, las ventanas abiertas y lo que avisa. */
function montaElTrabajador({ pendientes, ventanas = [] }) {
  const guardado = { datos: pendientes ? { pendientes } : null };
  const avisos = [], abiertas = [], escuchas = {};
  const cache = {
    match: async () => guardado.datos && { json: async () => structuredClone(guardado.datos) },
    put: async (llave, respuesta) => { guardado.datos = await respuesta.json(); },
  };
  const self = {
    addEventListener: (cual, escucha) => { escuchas[cual] = escucha; },
    clients: { matchAll: async () => ventanas, openWindow: async (direccion) => { abiertas.push(direccion); } },
    registration: { scope: 'https://mitopia.test/', showNotification: async (titulo, opciones) => { avisos.push({ titulo, ...opciones }); } },
    navigator: {},
  };
  const modulo = new Function('self', 'caches', EL_TRABAJADOR + '\nreturn { avisaLoListo };')(self, { open: async () => cache });
  return { ...modulo, guardado, avisos, abiertas, escuchas };
}

const FRUTO_LISTO = { cuando: Date.now() - HORA, titulo: 'Tu jardín dio fruto', texto: 'Hay una planta lista para cosechar.', pagina: 'jardin.html' };
const VIAJE_EN_CAMINO = { cuando: Date.now() + DIA, titulo: '¡Grifito volvió de su expedición!', texto: 'Entra a ver qué trajo.', pagina: 'expediciones.html' };

test('con Mitopía cerrada, el trabajador avisa de lo listo una sola vez y deja anotado que ya avisó', async () => {
  const aparato = montaElTrabajador({ pendientes: [FRUTO_LISTO, VIAJE_EN_CAMINO] });
  await aparato.avisaLoListo();
  assert.deepEqual(aparato.avisos, [{ titulo: FRUTO_LISTO.titulo, body: FRUTO_LISTO.texto, tag: 'hoy-listo', icon: 'icon-192.png', data: { pagina: 'jardin.html' } }]);
  assert.deepEqual(aparato.guardado.datos.pendientes.map((uno) => !!uno.avisado), [true, false]);
  await aparato.avisaLoListo();
  assert.equal(aparato.avisos.length, 1);
});

test('con Mitopía a la vista no avisa (la portada ya lo dice) y lo deja pendiente', async () => {
  const aparato = montaElTrabajador({ pendientes: [FRUTO_LISTO], ventanas: [{ visibilityState: 'visible' }] });
  await aparato.avisaLoListo();
  assert.equal(aparato.avisos.length, 0);
  assert.equal(aparato.guardado.datos.pendientes[0].avisado, undefined);
});

test('sin nada guardado o sin nada listo, el trabajador no hace nada', async () => {
  for (const pendientes of [null, [], [VIAJE_EN_CAMINO]]) {
    const aparato = montaElTrabajador({ pendientes });
    await aparato.avisaLoListo();
    assert.equal(aparato.avisos.length, 0);
  }
});

test('la revisión periódica solo atiende su propia etiqueta', () => {
  const aparato = montaElTrabajador({ pendientes: [FRUTO_LISTO] });
  const esperadas = [];
  aparato.escuchas.periodicsync({ tag: 'otra-cosa', waitUntil: (promesa) => esperadas.push(promesa) });
  assert.equal(esperadas.length, 0);
  aparato.escuchas.periodicsync({ tag: 'avisos-de-hoy', waitUntil: (promesa) => esperadas.push(promesa) });
  assert.equal(esperadas.length, 1);
});

test('tocar el aviso abre su página; los avisos de otros módulos no se tocan', async () => {
  const aparato = montaElTrabajador({ pendientes: [] });
  const toque = (etiqueta) => {
    const evento = { cerrado: false, esperadas: [], notification: { tag: etiqueta, data: { pagina: 'jardin.html' }, close() { evento.cerrado = true; } }, waitUntil(promesa) { evento.esperadas.push(promesa); } };
    aparato.escuchas.notificationclick(evento);
    return evento;
  };
  const ajeno = toque('reporte-respondido');
  assert.equal(ajeno.cerrado, false);
  assert.equal(ajeno.esperadas.length, 0);
  const propio = toque('hoy-listo');
  await Promise.all(propio.esperadas);
  assert.equal(propio.cerrado, true);
  assert.deepEqual(aparato.abiertas, ['https://mitopia.test/jardin.html']);
});
