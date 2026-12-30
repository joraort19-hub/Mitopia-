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
  const clases = new Set(['dia']), hojas = [];
  const raiz = {
    atributos: {},
    setAttribute(nombre, valor) { this.atributos[nombre] = valor; },
    classList: { toggle: (clase, va) => (va ? clases.add(clase) : clases.delete(clase)) },
  };
  /* al abrir, la hoja de un tema de piezas se escribe en la página que se está leyendo; después, se agrega */
  const documento = {
    documentElement: raiz,
    readyState: 'loading',
    currentScript: {},
    write: (texto) => hojas.push(/href="([^"]+)"/.exec(texto)[1]),
    getElementById: () => null,
    createElement: () => ({}),
    head: { appendChild: (hoja) => hojas.push(hoja) },
  };
  const contexto = { localStorage: { getItem: (clave) => memoria[clave] ?? null }, document: documento, Date: Reloj };
  contexto.window = contexto;
  vm.runInNewContext(CODIGO, contexto);
  return {
    get pintado() { return raiz.atributos['data-piel']; },
    get clase() { return [...clases].join(' '); },
    elige(clave) { memoria.mitopia_pref = JSON.stringify({ piel: clave }); },
    temas: contexto.MITOPIA_TEMAS,
    documento,
    hojas,
  };
}

test('quien no ha elegido ve el principal', () => {
  assert.equal(abre().pintado, 'bosque');
  assert.equal(abre({ guardado: { mitopia_pref: null, mitopia_tema_global: null } }).pintado, 'bosque');
});

test('hay seis temas: el principal, los cuatro de JROV y uno de Navidad', () => {
  assert.deepEqual(Array.from(abre().temas.LISTA, ([clave]) => clave), ['bosque', 'retazos', 'cine', 'maquinitas', 'globos', 'nevada']);
});

test('quien tenía un tema retirado ve el principal y cuenta como quien no ha elegido', () => {
  for (const retirado of ['principal', 'aurora', 'real', 'clasico', 'nochebuena', 'jengibre']) {
    const { pintado, temas } = abre({ eligio: retirado });
    assert.equal(pintado, 'bosque');
    assert.equal(temas.elegido(), '');
    assert.equal(temas.nombre(temas.puesto()), 'Bosque dorado');
  }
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
  const evento = { piel: 'nevada', modo: 'forzar', hasta: MANANA };
  assert.equal(abre({ eligio: 'retazos', paraTodos: evento }).pintado, 'nevada');
  assert.equal(abre({ eligio: 'retazos', paraTodos: evento }).temas.suyo(), 'retazos');
  assert.equal(abre({ eligio: 'principal', paraTodos: evento }).temas.suyo(), 'bosque');
  assert.equal(abre({ eligio: 'retazos', paraTodos: { ...evento, hasta: AYER } }).pintado, 'retazos');
  assert.equal(abre({ paraTodos: { ...evento, hasta: null } }).pintado, 'nevada');
});

test('sin forzar, solo lo ve quien no ha elegido (o tenía uno retirado)', () => {
  const propuesto = { piel: 'globos', modo: 'omision', hasta: null };
  assert.equal(abre({ paraTodos: propuesto }).pintado, 'globos');
  assert.equal(abre({ eligio: 'principal', paraTodos: propuesto }).pintado, 'globos');
  assert.equal(abre({ eligio: 'retazos', paraTodos: propuesto }).pintado, 'retazos');
});

test('si del servidor llega un tema retirado, se pinta el principal', () => {
  const { pintado, temas } = abre({ eligio: 'retazos', paraTodos: { piel: 'principal', modo: 'forzar', hasta: null } });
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

test('un tema de piezas trae su propia hoja, y los demás no la piden', () => {
  const { clase, hojas } = abre({ eligio: 'cine' });
  assert.deepEqual(hojas, ['piel-cine.css']);
  assert.equal(clase, 'dia piezas');
  assert.deepEqual(abre({ eligio: 'nevada' }).hojas, []);
});

test('al cambiar a uno de piezas con la página abierta, se espera a que llegue su hoja', () => {
  const pagina = abre({ eligio: 'nevada' });
  pagina.documento.readyState = 'complete';
  pagina.elige('globos');
  let aviso;
  pagina.temas.viste((clave) => { aviso = clave; });
  assert.equal(pagina.pintado, 'nevada');
  assert.equal(pagina.hojas[0].href, 'piel-globos.css');
  pagina.hojas[0].onload();
  assert.equal(pagina.pintado, 'globos');
  assert.equal(aviso, 'globos');
});
