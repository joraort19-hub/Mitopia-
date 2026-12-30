/* La tarjeta de viajero: qué se comparte, de dónde sale la de un vecino y en qué nombres se abre. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abreUnaPagina } from './navegador.mjs';

const CLASICO = {
  avatar: 'r-azulin',
  marco: 'ramita',
  visTie: { dulce: 9, oasis: 2 },
  m240: { fama: { oasis: 200 } },
  m236: { log: { comidas0: 1, comidas1: 1, comidas2: 1, sabores0: 1, partidas0: 1, partidas1: 1 } },
};
/* Una cifra por logro. Uno nuevo va al final de LOGROS_POR_NIVEL: las tarjetas ya compartidas se leen por su lugar. */
const CUANTOS_LOGROS = 18;
const YO = { partida: { pets: [{ species: 'pompon', name: 'Copo', vin: 0 }], active: 0, level: 7, clasico: CLASICO } };
const toca = (ventana, donde) =>
  ventana.document
    .querySelector(donde)
    .dispatchEvent(new ventana.MouseEvent('click', { bubbles: true, cancelable: true }));

test('se comparten claves y cifras, nunca texto libre', async t => {
  const { ventana } = await abreUnaPagina(t, 'album.html?hoja=pasaporte', YO);
  const tarjeta = ventana.MITOPIA_CLASICA.tarjeta({ clasico: CLASICO });
  assert.equal(tarjeta.tierra, 'oasis', 'pesa más la fama que las visitas');
  assert.equal(tarjeta.fama, 2);
  assert.match(tarjeta.medallas, /^312?[0-3]*$/);
  assert.equal(tarjeta.medallas.length, CUANTOS_LOGROS);
  assert.deepEqual(Object.keys(tarjeta).sort(), ['avatar', 'fama', 'marco', 'medallas', 'tierra']);
  assert.equal(ventana.MITOPIA_CLASICA.tarjeta({}).medallas, '0'.repeat(CUANTOS_LOGROS));
});

test('tu nombre en la barra de arriba abre tu tarjeta', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'album.html?hoja=pasaporte', YO);
  toca(ventana, '.jugador .nombre-v');
  const tarjeta = ventana.document.querySelector('.viajero .tv');
  assert.match(tarjeta.textContent, /Prueba.*nivel 7.*Copo.*Oasis Espejismo.*Parte del barrio/s);
  assert.ok(tarjeta.querySelector('.con-marco [src="img/marcos/ramita.svg"]'));
  assert.ok(tarjeta.querySelectorAll('.med247').length >= 3);
  assert.deepEqual(errores, []);
});

test('sin conexión, un enlace a un perfil sigue siendo un enlace', async t => {
  const { ventana } = await abreUnaPagina(t, 'plaza.html?hoja=jugadores', YO);
  ventana.document.body.insertAdjacentHTML(
    'beforeend',
    '<a id="otra" href="plaza.html?hoja=jugadores&j=11111111-1111-4111-8111-111111111111">Luna</a>',
  );
  let seguia = null;
  ventana.document.querySelector('#otra').addEventListener('click', evento => {
    setTimeout(() => (seguia = !evento.defaultPrevented));
  });
  toca(ventana, '#otra');
  await new Promise(listo => setTimeout(listo, 5));
  assert.equal(seguia, true);
  assert.equal(ventana.document.querySelector('.viajero'), null);
  assert.equal(ventana.document.querySelectorAll('.tabla [data-vecino]').length, 1);
});
