// Pruebas de unidad de cómo se dice un error a quien juega, con Node:  node --test pruebas/*.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const recurso = (nombre) => readFileSync(new URL('../recursos/' + nombre, import.meta.url), 'utf8');

/** Arma pref.js con lo mínimo de un navegador; `senal` dice si hay internet. */
function estados(senal = true) {
  const nada = () => {};
  const ventana = {};
  const documento = { documentElement: { classList: { add: nada, remove: nada } }, addEventListener: nada, querySelector: () => null, getElementById: () => null };
  new Function('window', 'document', 'location', 'navigator', 'localStorage', 'setTimeout', 'addEventListener', 'MITOPIA_HOJA', recurso('errores.pref.js'))(
    ventana, documento, { pathname: '/torneo.html' }, { onLine: senal }, { getItem: () => null }, nada, nada, { nombre: 'records-torneo' });
  return ventana.MITOPIA_ESTADO;
}

const NO_CONTESTO = 'El servidor no pudo contestar. Inténtalo otra vez en un momento.';
const SIN_RED = /^No se pudo conectar\. Revisa tu internet/;

test('si falló la conexión se habla de internet, lo diga como lo diga cada navegador', () => {
  for (const mensaje of ['Failed to fetch', 'TypeError: Failed to fetch', 'NetworkError when attempting to fetch resource.', 'Load failed', 'biblioteca']) {
    assert.match(estados().dicho(new Error(mensaje)), SIN_RED, mensaje);
  }
});

test('sin señal, cualquier error se explica por la señal', () => {
  assert.match(estados(false).dicho(new Error('El torneo está descansando.')), SIN_RED);
});

test('lo que el servidor escribió para quien juega se enseña tal cual', () => {
  const aviso = 'Ya giraste 3 vueltas hoy. Vuelve mañana.';
  assert.equal(estados().dicho(new Error(aviso)), aviso);
  assert.equal(estados().dicho(aviso), aviso);
});

test('las tripas del servidor no se enseñan', () => {
  for (const mensaje of ['permission denied for function torneo_semana', 'JWT expired', 'new row violates row-level security policy',
    'Could not find the function in the schema cache', 'canceling statement due to statement timeout', "Cannot read properties of undefined (reading 'id')"]) {
    assert.equal(estados().dicho(new Error(mensaje)), NO_CONTESTO, mensaje);
  }
});

test('un error sin mensaje también se explica', () => {
  for (const error of [new Error(''), {}, null, undefined, '']) assert.equal(estados().dicho(error), NO_CONTESTO);
});
