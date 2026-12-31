// Las direcciones de antes, con Node:  node --test pruebas/*.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const yo = {};
new Function('self', readFileSync(new URL('../../../direcciones.js', import.meta.url), 'utf8'))(yo);
const SITIO = 'https://ejemplo.invalid/mitopia-/';
const hoy = (antes, ...resto) => yo.MITOPIA_MUDADA(SITIO + antes, ...resto).replace(SITIO, '');

test('una página que ahora es una hoja se abre en ella, con lo que pedía', () => {
  assert.equal(hoy('sopa.html'), 'comedor.html?hoja=sopa');
  assert.equal(hoy('sopa.html?en=cempasuchil-comal'), 'comedor.html?hoja=sopa&en=cempasuchil-comal');
  assert.equal(hoy('secretos.html#tesoros'), 'cuaderno.html?hoja=secretos#tesoros');
  assert.equal(hoy('juego-dunas.html'), 'juego.html?hoja=dunas');
});

test('la que ya no está lleva a la que la reemplaza', () => {
  assert.equal(hoy('coleccion.html'), 'album.html');
  assert.equal(hoy('vecinos.html'), 'plaza.html?hoja=jugadores');
});

test('una dirección de hoy no se mueve', () => {
  for (const direccion of ['', 'index.html', 'comedor.html', 'comedor.html?hoja=sopa', 'no-existe.html', 'constructor']) assert.equal(hoy(direccion), '');
});

test('desde fuera pasa lo que dice qué ver, nunca una acción', () => {
  assert.equal(hoy('jugadores.html?ver=Ana&accion=regala', true), 'plaza.html?hoja=jugadores&ver=Ana');
});
