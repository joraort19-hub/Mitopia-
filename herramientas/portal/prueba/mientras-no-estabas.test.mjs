/* Lo que pasa mientras nadie mira: necesidades, amuleto y ayudante de cuerda (src/partida/mientras-no-estabas.js). */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { pasaElTiempo, trabajaElAyudante } from '../src/partida/mientras-no-estabas.js';

const MINUTO = 60000;
const HORA = 60 * MINUTO;
const AHORA = Date.parse('2026-12-28T12:00:00Z');
const COMIDAS = {
  manzana: ['Manzana', 20, 0, 2, 0, 900],
  sopa: ['Sopa', 30, 5, 5, 0, 1500],
  banquete: ['Banquete de gala', 90, 50, 50, 0, 100],
  pz_pan: ['Pedazo de pan', 10, 0, 0, 0, 0],
};
const ESPECIALES = { banquete: 1 };

const mitpet = (name, h = 80, resto = {}) => ({ name, needs: { h, e: 80, f: 80, l: 80 }, ...resto });
const partidaCon = resto => ({ last: AHORA - HORA, owned: [], inv: {}, pets: [mitpet('Luna')], clasico: {}, ...resto });
const conAyudante = (tarea, resto = {}, delAyudante = {}) =>
  partidaCon({
    owned: ['roby'],
    ...resto,
    clasico: {
      tesoros: {
        ayudante: { id: 'roby', nombre: 'Roby', tarea, desde: AHORA - 4 * HORA, hasta: AHORA + HORA, ...delAyudante },
      },
      ...(resto.clasico || {}),
    },
  });

test('las necesidades bajan medio punto por minuto, hasta 40 por ausencia y nunca de 10', () => {
  const suya = partidaCon({ pets: [mitpet('Luna'), mitpet('Sol', 12)] });
  pasaElTiempo(suya, AHORA);
  assert.deepEqual(suya.pets[0].needs, { h: 50, e: 50, f: 50, l: 50 });
  assert.equal(suya.pets[1].needs.h, 10);

  const lejana = partidaCon({ last: AHORA - 100 * HORA });
  pasaElTiempo(lejana, AHORA);
  assert.equal(lejana.pets[0].needs.h, 40);
});

test('con un reloj atrasado o sin fecha de guardado, nada baja', () => {
  for (const last of [AHORA + HORA, undefined]) {
    const suya = partidaCon({ last });
    pasaElTiempo(suya, AHORA);
    assert.deepEqual(suya.pets[0].needs, { h: 80, e: 80, f: 80, l: 80 });
  }
});

test('el amuleto cuida lo suyo mientras dura la semana, y nada más', () => {
  const amuleto = { id: 'anillo', cuida: ['e'], desde: AHORA - 2 * HORA, hasta: AHORA + HORA };
  const suya = partidaCon({ owned: ['anillo'], pets: [mitpet('Luna', 80, { amuleto })] });
  pasaElTiempo(suya, AHORA);
  assert.deepEqual(suya.pets[0].needs, { h: 50, e: 80, f: 50, l: 50 });

  /* se acabó a la mitad de la ausencia: la otra mitad sí baja */
  const aMedias = partidaCon({
    owned: ['anillo'],
    pets: [mitpet('Luna', 80, { amuleto: { ...amuleto, hasta: AHORA - 30 * MINUTO } })],
  });
  pasaElTiempo(aMedias, AHORA);
  assert.equal(aMedias.pets[0].needs.e, 65);

  /* si la joya ya no está en la mochila, no cuida */
  const sinJoya = partidaCon({ pets: [mitpet('Luna', 80, { amuleto })] });
  pasaElTiempo(sinJoya, AHORA);
  assert.equal(sinJoya.pets[0].needs.e, 50);
});

test('el ayudante que riega adelanta las plantas medio minuto por minuto, una sola vez', () => {
  const planta = { t: AHORA - 10 * HORA };
  const suya = conAyudante('riego', { clasico: { jardin: [planta, null, { t: AHORA - HORA }] } });
  suya.clasico.tesoros = conAyudante('riego').clasico.tesoros;
  trabajaElAyudante(suya, AHORA, COMIDAS, ESPECIALES);
  assert.equal(suya.clasico.jardin[0].t, AHORA - 12 * HORA);
  assert.equal(suya.clasico.jardin[2].t, AHORA - 1.5 * HORA, 'la recién sembrada solo gana por lo que lleva sembrada');
  assert.equal(suya.clasico.tesoros.ayudante.hizo.riego, 120);

  trabajaElAyudante(suya, AHORA, COMIDAS, ESPECIALES);
  assert.equal(suya.clasico.jardin[0].t, AHORA - 12 * HORA);
});

test('de poquito en poquito se riega lo mismo que de un jalón', () => {
  const suya = conAyudante('riego', {}, { visto: AHORA });
  suya.clasico.jardin = [{ t: AHORA - 10 * HORA }];
  for (let segundos = 5; segundos <= 600; segundos += 5)
    trabajaElAyudante(suya, AHORA + segundos * 1000, COMIDAS, ESPECIALES);
  assert.equal(suya.clasico.jardin[0].t, AHORA - 10 * HORA - 5 * MINUTO);
  assert.ok(Math.abs(suya.clasico.tesoros.ayudante.hizo.riego - 5) < 0.001);
});

test('cuando se le acaba la cuerda, deja de trabajar', () => {
  const suya = conAyudante('riego', {}, { hasta: AHORA - 3 * HORA });
  suya.clasico.jardin = [{ t: AHORA - 10 * HORA }];
  trabajaElAyudante(suya, AHORA, COMIDAS, ESPECIALES);
  assert.equal(suya.clasico.jardin[0].t, AHORA - 10.5 * HORA);
});

test('el que da de comer usa lo más barato y no toca lo especial ni los pedazos gigantes', () => {
  const suya = conAyudante('comida', {
    inv: { manzana: 2, sopa: 3, banquete: 1, pz_pan: 4 },
    pets: [mitpet('Luna', 20), mitpet('Sol', 75)],
  });
  trabajaElAyudante(suya, AHORA, COMIDAS, ESPECIALES);
  assert.deepEqual(suya.inv, { sopa: 2, banquete: 1, pz_pan: 4 });
  assert.equal(suya.pets[0].needs.h, 90);
  assert.equal(suya.pets[1].needs.h, 75, 'quien no tiene hambre no come');
  assert.deepEqual(suya.clasico.tesoros.ayudante.hizo.comieron, { Luna: 3 });
});

test('no le da de comer a quien anda de expedición, ni trabaja si ya no está en la mochila', () => {
  const deViaje = conAyudante('comida', {
    inv: { manzana: 2 },
    pets: [mitpet('Luna', 20, { exp: { fin: AHORA + HORA } })],
  });
  trabajaElAyudante(deViaje, AHORA, COMIDAS, ESPECIALES);
  assert.deepEqual(deViaje.inv, { manzana: 2 });

  const vendido = conAyudante('comida', { owned: [], inv: { manzana: 2 }, pets: [mitpet('Luna', 20)] });
  trabajaElAyudante(vendido, AHORA, COMIDAS, ESPECIALES);
  assert.deepEqual(vendido.inv, { manzana: 2 });
});

test('sin ayudante no pasa nada', () => {
  const suya = partidaCon({});
  const antes = structuredClone(suya);
  trabajaElAyudante(suya, AHORA, COMIDAS, ESPECIALES);
  assert.deepEqual(suya, antes);
});

test('un remedio cuida su barra, y su piso, mientras hace efecto', () => {
  const remedio = (p, hasta = AHORA + HORA) => ({ pocion: { remedio: { p, desde: AHORA - 2 * HORA, hasta } } });
  const quedan = (resto, partida = {}) => {
    const suya = partidaCon({ pets: [mitpet('Luna', 80, resto)], ...partida });
    pasaElTiempo(suya, AHORA);
    return suya.pets[0].needs;
  };
  assert.deepEqual(quedan(remedio('copa')), { h: 80, e: 50, f: 50, l: 50 });
  assert.deepEqual(quedan(remedio('arena')), { h: 80, e: 80, f: 80, l: 80 });
  assert.deepEqual(quedan(remedio('copa', AHORA - 30 * MINUTO)), { h: 65, e: 50, f: 50, l: 50 });
  assert.deepEqual(quedan(remedio('escama'), { last: AHORA - 100 * MINUTO }), { h: 50, e: 50, f: 50, l: 50 });
  const reloj = {
    clasico: { pociones: { activas: { elixir: { p: 'reloj', desde: AHORA - 2 * HORA, hasta: AHORA + HORA } } } },
  };
  assert.deepEqual(quedan({}, reloj), { h: 70, e: 70, f: 70, l: 70 });
});
