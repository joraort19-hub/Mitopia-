// Pruebas de las reglas de la Escalada del Gran Árbol (src/escalada/reglas.js): se corren con `npm run prueba`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  MEJORAS, REGLAS, anotaPiso, diaDeMitopia, eligeMejora, escaladaDelDia, nuevaEscalada, puntosDelPiso, repiteEscalada,
  ritmoDelPiso, segundosDelPiso, tocaMejora,
} from '../src/escalada/reglas.js';
import { creaReto } from '../src/reto.js';

const SEGUNDOS_MINIMOS_DE_UN_PISO = 10; // el servidor cuenta con este mínimo para saber si una escalada cupo en su tiempo

const LOGRADO = { logrado: true, sobra: 0 }, FALLADO = { logrado: false };
const JUEGOS = ['trineo', 'lava', 'coro', 'torre', 'nado', 'ritmo', 'saltos'];

/** Juega pisos seguidos; antes de cada uno elige `mejora` si toca. */
function juega(escalada, resultados, mejora = 'escudo') {
  for (const resultado of resultados) {
    if (tocaMejora(escalada)) eligeMejora(escalada, mejora);
    anotaPiso(escalada, resultado);
  }
  return escalada;
}

test('la escalada termina al tercer fallo y no admite más pisos', () => {
  const escalada = juega(nuevaEscalada(), [LOGRADO, FALLADO, FALLADO]);
  assert.deepEqual([escalada.terminada, escalada.fallos, escalada.logrados, escalada.piso], [false, 2, 1, 4]);
  eligeMejora(escalada, 'doble');
  anotaPiso(escalada, FALLADO);
  assert.equal(escalada.terminada, true);
  assert.throws(() => anotaPiso(escalada, LOGRADO), /ya terminó/);
});

test('un piso logrado vale 100 puntos más 10 por cada segundo que sobra, hasta 15 segundos', () => {
  assert.equal(puntosDelPiso(0, false), 100);
  assert.equal(puntosDelPiso(7, false), 170);
  assert.equal(puntosDelPiso(7, true), 340);
  const escalada = nuevaEscalada();
  assert.equal(anotaPiso(escalada, { logrado: true, sobra: 6.9 }).puntos, 160);     // los segundos se cuentan enteros
  assert.equal(anotaPiso(escalada, { logrado: true, sobra: 40 }).puntos, 250);      // con tope
  assert.equal(anotaPiso(escalada, { logrado: false, sobra: 9 }).puntos, 0);
  assert.equal(escalada.puntos, 410);
  assert.deepEqual(escalada.registro.pisos, [[1, 6], [1, 15], [0, 0]]);
});

test('cada 3 pisos toca elegir una mejora, una sola vez', () => {
  const escalada = nuevaEscalada();
  assert.equal(tocaMejora(escalada), false);
  juega(escalada, [LOGRADO, LOGRADO]);
  assert.equal(tocaMejora(escalada), false);
  anotaPiso(escalada, LOGRADO);
  assert.equal(tocaMejora(escalada), true);
  eligeMejora(escalada, 'escudo');
  assert.equal(tocaMejora(escalada), false);
  assert.throws(() => eligeMejora(escalada, 'doble'), /no toca/);
  assert.deepEqual(Object.keys(MEJORAS), ['escudo', 'tiempo', 'doble']);
});

test('el escudo para un fallo y se gasta; se guardan dos como mucho', () => {
  const escalada = juega(nuevaEscalada(), [LOGRADO, LOGRADO, LOGRADO]);
  eligeMejora(escalada, 'escudo');
  assert.deepEqual(anotaPiso(escalada, FALLADO), { puntos: 0, conEscudo: true });
  assert.deepEqual([escalada.fallos, escalada.escudos], [0, 0]);
  assert.deepEqual(anotaPiso(escalada, FALLADO), { puntos: 0, conEscudo: false });
  assert.equal(escalada.fallos, 1);

  const precavida = juega(nuevaEscalada(), Array(12).fill(LOGRADO), 'escudo');
  assert.equal(precavida.escudos, REGLAS.escudosMaximos);
});

test('el doble premio dura 3 pisos', () => {
  const escalada = juega(nuevaEscalada(), [LOGRADO, LOGRADO, LOGRADO]);
  eligeMejora(escalada, 'doble');
  const puntos = [LOGRADO, LOGRADO, LOGRADO].map((piso) => anotaPiso(escalada, piso).puntos);
  eligeMejora(escalada, 'escudo');
  puntos.push(anotaPiso(escalada, LOGRADO).puntos);
  assert.deepEqual(puntos, [200, 200, 200, 100]);
});

test('el tiempo extra alarga 3 pisos, menos los de aguantar sin chocar', () => {
  const escalada = juega(nuevaEscalada(), [LOGRADO, LOGRADO, LOGRADO]);
  const deJuntar = { tipo: 'aciertos', cuanto: 5, segundos: 12 }, deAguantar = { tipo: 'sinChocar', segundos: 10 };
  assert.equal(segundosDelPiso(escalada, deJuntar), 12);
  eligeMejora(escalada, 'tiempo');
  assert.equal(segundosDelPiso(escalada, deJuntar), 12 + REGLAS.segundosDeTiempoExtra);
  assert.equal(segundosDelPiso(escalada, deAguantar), 10);
  juega(escalada, [LOGRADO, LOGRADO, LOGRADO]);
  assert.equal(escalada.pisosConTiempoExtra, 0);
});

test('el ritmo sube con cada tramo hasta su tope', () => {
  assert.deepEqual([1, 3, 4, 6, 7].map(ritmoDelPiso), [1, 1, 1.08, 1.08, 1.16]);
  assert.equal(ritmoDelPiso(REGLAS.pisosMaximos), REGLAS.ritmoMaximo);
});

test('repetir el registro da la misma escalada, que es lo que hace el servidor', () => {
  const jugada = juega(nuevaEscalada(), [LOGRADO, { logrado: true, sobra: 8 }, FALLADO, LOGRADO, FALLADO, { logrado: true, sobra: 3 }], 'doble');
  juega(jugada, [FALLADO, FALLADO], 'escudo');      // el escudo para el primero; el segundo es el tercer fallo
  assert.deepEqual([jugada.terminada, jugada.piso, jugada.puntos], [true, 9, 100 + 180 + 200 + 260]);
  assert.deepEqual(jugada.registro.mejoras, ['doble', 'escudo']);
  const repetida = repiteEscalada(JSON.parse(JSON.stringify(jugada.registro)));
  assert.deepEqual(repetida, jugada);
});

test('un registro que no sale de una escalada de verdad se rechaza', () => {
  const tresPisos = [[1, 0], [1, 0], [1, 0]];
  assert.throws(() => repiteEscalada({ pisos: [...tresPisos, [1, 0]], mejoras: [] }), /Falta una mejora/);
  assert.throws(() => repiteEscalada({ pisos: tresPisos, mejoras: ['doble'] }), /Sobran mejoras/);
  assert.throws(() => repiteEscalada({ pisos: [...tresPisos, [1, 0]], mejoras: ['volar'] }), /Mejora desconocida/);
  assert.throws(() => repiteEscalada({ pisos: [[0, 0], [0, 0], [0, 0], [1, 0]], mejoras: [] }), /ya terminó/);
});

test('la escalada del día es la misma para todos y cambia de un día a otro', () => {
  const hoy = escaladaDelDia('2026-12-26', JUEGOS), otraVez = escaladaDelDia('2026-12-26', JUEGOS), manana = escaladaDelDia('2026-12-27', JUEGOS);
  const pisos = Array.from({ length: 40 }, (_, i) => i + 1);
  assert.deepEqual(pisos.map(hoy), pisos.map(otraVez));
  assert.notDeepEqual(pisos.map(hoy), pisos.map(manana));
});

test('pasan todos los juegos antes de repetir y ninguno sale dos pisos seguidos', () => {
  for (const dia of ['2026-12-26', '2026-12-27', '2027-01-01', '2027-03-15']) {
    const deEseDia = escaladaDelDia(dia, JUEGOS);
    const pisos = Array.from({ length: JUEGOS.length * 6 }, (_, i) => deEseDia(i + 1));
    for (let vuelta = 0; vuelta < 6; vuelta++) {
      assert.deepEqual(pisos.slice(vuelta * JUEGOS.length, (vuelta + 1) * JUEGOS.length).sort(), [...JUEGOS].sort(), dia);
    }
    pisos.forEach((juego, i) => assert.notEqual(juego, pisos[i + 1], dia + ', piso ' + (i + 1)));
  }
});

// ------------------------------------------------------------ el día de Mitopía y la tabla de pisos

test('el día de Mitopía cambia a la medianoche del centro de México, no a la de quien juega', () => {
  assert.equal(diaDeMitopia(new Date('2026-12-27T05:59:00Z')), '2026-12-26'); // 23:59 en México
  assert.equal(diaDeMitopia(new Date('2026-12-27T06:00:00Z')), '2026-12-27'); // medianoche en México
  assert.match(diaDeMitopia(), /^\d{4}-\d{2}-\d{2}$/);
});

test('cada juego con talento tiene su piso, y cada piso pide una meta que existe', () => {
  const aqui = import.meta.url;
  const pisos = JSON.parse(readFileSync(new URL('../src/datos/escalada.json', aqui), 'utf8')).pisos;
  const juegos = Object.keys(JSON.parse(readFileSync(new URL('../src/datos/talentos.json', aqui), 'utf8')).juegos);
  assert.deepEqual(Object.keys(pisos).sort(), juegos.sort(), 'los pisos son los mismos 27 juegos del Salón');
  for (const [juego, piso] of Object.entries(pisos)) {
    assert.ok(piso.di && piso.di.length <= 42, juego + ': la meta se dice en una frase corta');
    assert.doesNotThrow(() => creaReto(piso), juego);
    assert.ok(piso.segundos >= SEGUNDOS_MINIMOS_DE_UN_PISO && piso.segundos <= 16, juego + ': dura entre 10 y 16 segundos');
    assert.equal(piso.tipo === 'sinChocar', piso.cuanto === undefined, juego + ': solo «sin chocar» va sin cantidad');
  }
});
