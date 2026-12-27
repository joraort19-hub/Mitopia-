// MITOPIA_VOZ (recursos/voz.pref.js): fechas, horas y lugares dichos igual en todas las páginas.
//   node --test herramientas/voz/pruebas/voz.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const recurso = (nombre) => readFileSync(new URL(`../recursos/${nombre}`, import.meta.url), 'utf8');

/** Corre un guion de pref.js en una página de mentira, en ese momento. Devuelve su `window`. */
function enUnaPagina(guion, ahora = '2026-12-27T07:12:00') {
  const clases = new Set(), DeVerdad = Date;
  class Fecha extends DeVerdad {
    constructor(...partes) { if (partes.length) super(...partes); else super(ahora); }
  }
  const contexto = { window: {}, Date: Fecha, document: { documentElement: { classList: clases } } };
  vm.runInNewContext(guion, contexto);
  return { ...contexto.window, clases };
}
const { MITOPIA_VOZ: voz } = enUnaPagina(recurso('voz.pref.js'));
const suelta = (texto) => texto.replaceAll('\u00a0', ' ');

test('un día se dice con palabras, y con su año solo si no es el de hoy', () => {
  assert.equal(voz.dia('2026-12-27'), '27 de diciembre');
  assert.equal(voz.dia('2025-01-01'), '1 de enero de 2025');
  assert.equal(voz.diaCorto('2026-09-05'), '5 sep');
  assert.equal(voz.diaCorto('2025-09-05'), '5 sep 2025');
});

test('la hora va de 12 en 12 y no se parte entre renglones', () => {
  for (const [momento, dicha] of [['00:05', '12:05 a. m.'], ['07:12', '7:12 a. m.'], ['12:00', '12:00 p. m.'], ['19:30', '7:30 p. m.']]) {
    assert.equal(suelta(voz.hora(`2026-12-27T${momento}`)), dicha);
  }
  assert.equal(voz.hora('2026-12-27T07:12').split('\u00a0').length, 3);
  assert.equal(suelta(voz.diaYHora('2026-12-27 14:55')), '27 de diciembre, 2:55 p. m.');
  assert.equal(suelta(voz.enTabla('2026-12-27 14:55')), '27 dic, 2:55 p. m.');
});

test('entiende milisegundos, fechas y textos; lo que no es una fecha sale vacío', () => {
  const momento = new Date(2026, 11, 27, 7, 12);
  assert.equal(voz.diaYHora(momento), voz.diaYHora(momento.getTime()));
  for (const nada of [null, undefined, '', 'ayer']) assert.equal(voz.dia(nada) + voz.hora(nada) + voz.diaYHora(nada) + voz.enTabla(nada) + voz.diaCorto(nada), '');
});

test('cada lugar lleva el artículo que le toca', () => {
  assert.equal(voz.lugar('de', 'Centro de Mitopía'), 'del Centro de Mitopía');
  assert.equal(voz.lugar('a', 'Oasis Espejismo'), 'al Oasis Espejismo');
  assert.equal(voz.lugar('en', 'Caldera de Engranes'), 'en la Caldera de Engranes');
  assert.equal(voz.lugar('en', 'Aldea Aurora'), 'en Aldea Aurora');
  assert.equal(voz.lugar('', 'Ciudad de los Héroes'), 'la Ciudad de los Héroes');
  assert.equal(voz.lugar('Volver a', 'Centro de Mitopía'), 'Volver al Centro de Mitopía');
  assert.equal(voz.lugar('Volver a', 'Mapa del mundo'), 'Volver al mapa del mundo');
});

test('en una frase ya escrita se corrige una sola vez, y lo que estaba bien se queda igual', () => {
  const titulo = 'Leyenda de Centro de Mitopía', corregido = 'Leyenda del Centro de Mitopía';
  assert.equal(voz.conArticulos(titulo), corregido);
  assert.equal(voz.conArticulos(corregido), corregido);
  assert.equal(voz.conArticulos('Leyenda de Villa Dulce'), 'Leyenda de Villa Dulce');
});

test('el Calendario de adviento se anuncia del 1 al 24 de diciembre', () => {
  const esAdviento = (dia) => enUnaPagina(recurso('temporada.pref.js'), `${dia}T10:00:00`).clases.has('es-adviento');
  assert.deepEqual(['2026-11-30', '2026-12-01', '2026-12-24', '2026-12-25', '2027-01-05'].map(esAdviento), [false, true, true, false, false]);
});
