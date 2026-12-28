// Pruebas de la banda de la Orquesta, sin navegador:  node --test pruebas/*.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { PERCUSIONES, SILLAS, TIMBRES, cabe, partituraDeLaBanda, pulsoDe } from '../src/orquesta.js';
import { partitura } from '../src/partitura.js';
import { TEMAS } from '../src/temas.js';

const COMPLETA = { melodia: 'violin', acompana: 'piano', bajo: 'guitarron', ritmo: 'tambor', adornos: 'cajita' };
const VOLUMEN_TOPE_DE_UN_PASO = 0.45;                // el mismo que cuida la prueba de los temas
const BOCINA = { grave: 40, agudo: 9000 };
const sonidos = (escrita) => escrita.pasos.flat();

test('la banda completa toca el tema de cada tierra, con su compás y su paso', () => {
  for (const [tierra, tema] of Object.entries(TEMAS)) {
    const banda = partituraDeLaBanda(tierra, COMPLETA), original = partitura(tema);
    assert.equal(banda.pasos.length, original.pasos.length, tierra);
    assert.equal(banda.paso, original.paso, tierra);
    assert.ok(Math.abs(pulsoDe(tierra) - 60 / tema.pulso) < 1e-9);
  }
});

test('cada silla toca su parte y una silla vacía no suena', () => {
  for (const tierra of Object.keys(TEMAS)) {
    const todas = sonidos(partituraDeLaBanda(tierra, COMPLETA)).length;
    const porSilla = SILLAS.map((silla) => sonidos(partituraDeLaBanda(tierra, { [silla]: COMPLETA[silla] })).length);
    porSilla.forEach((cuantos, lugar) => assert.ok(cuantos > 0, `${tierra}: ${SILLAS[lugar]} no toca nada`));
    assert.equal(porSilla.reduce((suma, cuantos) => suma + cuantos, 0), todas, tierra);
    assert.equal(sonidos(partituraDeLaBanda(tierra, {})).length, 0);
  }
});

test('en el ritmo solo se sienta lo que se golpea, y en las demás sillas, lo que da notas', () => {
  for (const timbre of Object.keys(PERCUSIONES)) assert.deepEqual(SILLAS.filter((silla) => cabe(silla, timbre)), ['ritmo'], timbre);
  for (const timbre of Object.keys(TIMBRES)) assert.deepEqual(SILLAS.filter((silla) => cabe(silla, timbre)), SILLAS.filter((silla) => silla !== 'ritmo'), timbre);
  assert.equal(cabe('melodia', undefined), false);
  assert.equal(cabe('melodia', 'constructor'), false);
  assert.equal(sonidos(partituraDeLaBanda('isla', { melodia: 'tambor', ritmo: 'violin' })).length, 0);
});

test('cambiar un instrumento cambia cómo suena su silla', () => {
  const con = (timbre) => JSON.stringify(partituraDeLaBanda('aurora', { melodia: timbre }).pasos);
  const huellas = new Set(Object.keys(TIMBRES).map(con));
  assert.equal(huellas.size, Object.keys(TIMBRES).length);
  const golpes = new Set(Object.keys(PERCUSIONES).map((timbre) => JSON.stringify(partituraDeLaBanda('aurora', { ritmo: timbre }).pasos)));
  assert.equal(golpes.size, Object.keys(PERCUSIONES).length);
});

test('ningún momento satura la bocina ni pide notas que un celular no da', () => {
  for (const tierra of Object.keys(TEMAS)) {
    for (const timbre of Object.keys(TIMBRES)) {
      const banda = partituraDeLaBanda(tierra, { melodia: timbre, acompana: timbre, bajo: timbre, ritmo: 'tambor', adornos: timbre });
      for (const paso of banda.pasos) {
        const suma = paso.reduce((total, { volumen }) => total + volumen, 0);
        assert.ok(suma <= VOLUMEN_TOPE_DE_UN_PASO, `${tierra}, ${timbre}: ${suma.toFixed(3)}`);
        for (const { ruido, frecuencia } of paso) assert.ok(ruido || (frecuencia >= BOCINA.grave && frecuencia <= BOCINA.agudo), `${tierra}, ${timbre}: ${frecuencia}`);
      }
    }
  }
});
