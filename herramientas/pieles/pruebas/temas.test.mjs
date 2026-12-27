// Qué tema le toca a cada quien, según lo que eligió, lo que puso JROV y la fecha (recursos/temas.pref.js).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const CODIGO = readFileSync(new URL('../recursos/temas.pref.js', import.meta.url), 'utf8');
const EN_VERANO = '2026-07-15T12:00:00', MANANA = '2026-07-16T12:00:00Z', AYER = '2026-07-14T12:00:00Z';

/** Corre el bloque como al abrir una página y devuelve el tema pintado y las funciones que usan los demás. */
function abre({ eligio, paraTodos, fecha = EN_VERANO, guardado = {}, fondo } = {}) {
  const memoria = { mitopia_pref: JSON.stringify({ piel: eligio, pielFondo: fondo }), mitopia_tema_global: JSON.stringify({ t: 0, g: paraTodos || null }), ...guardado };
  const ahora = new Date(fecha).getTime();
  class Reloj extends Date {
    constructor(...partes) { super(...(partes.length ? partes : [ahora])); }
    static now() { return ahora; }
  }
  const raiz = { className: 'dia', atributos: {}, setAttribute(nombre, valor) { this.atributos[nombre] = valor; } };
  const contexto = { localStorage: { getItem: (clave) => memoria[clave] ?? null }, document: { documentElement: raiz }, Date: Reloj };
  contexto.window = contexto;
  vm.runInNewContext(CODIGO, contexto);
  return { pintado: raiz.atributos['data-piel'], clase: raiz.className, temas: contexto.MITOPIA_TEMAS };
}

test('quien no ha elegido ve el principal', () => {
  assert.equal(abre().pintado, 'bosque');
  assert.equal(abre({ guardado: { mitopia_pref: null, mitopia_tema_global: null } }).pintado, 'bosque');
});

test('quien tenía el tema retirado ve el principal y cuenta como quien no ha elegido', () => {
  const { pintado, temas } = abre({ eligio: 'principal' });
  assert.equal(pintado, 'bosque');
  assert.equal(temas.elegido(), '');
  assert.equal(temas.nombre(temas.puesto()), 'Bosque dorado');
});

test('quien eligió otro se queda con el suyo', () => {
  for (const [clave] of abre().temas.LISTA) assert.equal(abre({ eligio: clave }).pintado, clave);
});

test('por temporada: Navidad del 1 de diciembre al 6 de enero y el principal el resto del año', () => {
  const conFecha = (fecha) => abre({ eligio: 'auto', fecha }).pintado;
  assert.deepEqual(['2026-11-30T23:59:00', '2026-12-01T00:00:00', '2027-01-06T23:59:00', '2027-01-07T00:00:00'].map(conFecha), ['bosque', 'nevada', 'nevada', 'bosque']);
  assert.equal(abre({ eligio: 'auto' }).temas.nombre('auto'), 'Automático (Bosque dorado)');
});

test('un evento lo ven todos y, al terminar, cada quien vuelve al suyo', () => {
  const evento = { piel: 'nochebuena', modo: 'forzar', hasta: MANANA };
  assert.equal(abre({ eligio: 'real', paraTodos: evento }).pintado, 'nochebuena');
  assert.equal(abre({ eligio: 'real', paraTodos: evento }).temas.suyo(), 'real');
  assert.equal(abre({ eligio: 'principal', paraTodos: evento }).temas.suyo(), 'bosque');
  assert.equal(abre({ eligio: 'real', paraTodos: { ...evento, hasta: AYER } }).pintado, 'real');
  assert.equal(abre({ paraTodos: { ...evento, hasta: null } }).pintado, 'nochebuena');
});

test('sin forzar, solo lo ve quien no ha elegido (o tenía el retirado)', () => {
  const propuesto = { piel: 'aurora', modo: 'omision', hasta: null };
  assert.equal(abre({ paraTodos: propuesto }).pintado, 'aurora');
  assert.equal(abre({ eligio: 'principal', paraTodos: propuesto }).pintado, 'aurora');
  assert.equal(abre({ eligio: 'real', paraTodos: propuesto }).pintado, 'real');
});

test('si del servidor llega el tema retirado, se pinta el principal', () => {
  const { pintado, temas } = abre({ eligio: 'real', paraTodos: { piel: 'principal', modo: 'forzar', hasta: null } });
  assert.equal(pintado, 'bosque');
  assert.equal(temas.nombre(temas.puesto()), 'Bosque dorado');
});

test('con lo guardado ilegible la página abre con el principal', () => {
  assert.equal(abre({ guardado: { mitopia_pref: '{roto', mitopia_tema_global: 'null' } }).pintado, 'bosque');
});

test('el fondo con el color del tema se pone sin quitar las demás clases', () => {
  assert.equal(abre({ fondo: 'tema' }).clase, 'dia piel-fondo');
  assert.equal(abre().clase, 'dia');
});
