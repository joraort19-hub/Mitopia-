// Pruebas de unidad de lo que el sitio cuenta de la Escalada (v26.0), con Node:  node --test pruebas/*.test.mjs
//   · lo que la página, la noticia y el recuadro del Salón dicen de las reglas, contra las reglas del juego
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MEJORAS, REGLAS } from '../../juegos3d/src/escalada/reglas.js';

const recurso = (nombre) => readFileSync(new URL('../recursos/' + nombre, import.meta.url), 'utf8');
const PISOS = JSON.parse(readFileSync(new URL('../../juegos3d/src/datos/escalada.json', import.meta.url), 'utf8')).pisos;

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
