// Pruebas del reproductor del portal con un contexto de audio de mentira:  node --test pruebas/*.test.mjs
//
// El contexto anota qué se programó y para cuándo; el reloj lo mueve la prueba. Así se ve que cada corchea suena una
// vez, en su instante y con las capas que tocan, sin navegador y sin esperar.
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CAPA, PROFUNDIDAD, corcheasHasta, partituraDe } from '../src/partitura.js';
import { Reproductor } from '../src/reproductor.js';
import { contextoDeMentira } from './contexto-de-mentira.mjs';

const UN_INSTANTE = 1830000000123;      // un momento cualquiera del reloj del mundo, en milisegundos
const REPASO = 120;                     // cada cuánto repasa su agenda el reproductor

/** Deja correr el reloj: el del mundo y el del audio avanzan juntos, repaso a repaso. */
function pasan(reloj, contexto, milisegundos) {
  for (let quedan = milisegundos; quedan > 0; quedan -= REPASO) {
    const tramo = Math.min(REPASO, quedan);
    contexto.currentTime += tramo / 1000;
    reloj.tick(tramo);
  }
}

function conReloj(t) {
  t.mock.timers.enable({ apis: ['setInterval', 'Date'], now: UN_INSTANTE });
  return t.mock.timers;
}

/** Cuántos sonidos de esa profundidad trae una corchea, contada desde el inicio del reloj. */
const sonidosDe = (escrita, corchea, profundidad) => escrita.pasos[corchea % escrita.pasos.length].filter((sonido) => sonido.capa < profundidad).length;

test('programa cada corchea una sola vez, en su instante del reloj del mundo', (t) => {
  const reloj = conReloj(t), contexto = contextoDeMentira(), escrita = partituraDe('isla');
  const reproductor = new Reproductor(contexto);
  reproductor.toca(escrita, PROFUNDIDAD.lugar);
  pasan(reloj, contexto, 6000);
  const primera = corcheasHasta(escrita, UN_INSTANTE) + 1, ultima = reproductor.siguiente - 1;
  assert.ok(ultima >= corcheasHasta(escrita, UN_INSTANTE + 6000), 'la agenda va por delante del reloj');
  const programados = [...contexto.programados];
  for (let corchea = primera; corchea <= ultima; corchea++) {
    const debido = (corchea * escrita.paso * 1000 - UN_INSTANTE) / 1000;             // segundos desde que empezó la prueba
    const suyos = programados.splice(0, sonidosDe(escrita, corchea, PROFUNDIDAD.lugar));
    assert.equal(suyos.length, sonidosDe(escrita, corchea, PROFUNDIDAD.lugar), `a la corchea ${corchea - primera} le faltan sonidos`);
    for (const sonido of suyos) assert.ok(Math.abs(sonido.cuando - debido) < 1e-6, `la corchea ${corchea - primera} suena a los ${sonido.cuando} s y le tocaba a los ${debido}`);
  }
  assert.equal(programados.length, 0, 'ni una nota de más');
  reproductor.calla();
});

test('en el mapa suena solo la base; al entrar a un lugar se suma la melodía desde la corchea que sigue', (t) => {
  const reloj = conReloj(t), contexto = contextoDeMentira(), escrita = partituraDe('aurora');
  const reproductor = new Reproductor(contexto);
  const deLaMelodia = new Set(escrita.pasos.flat().filter((sonido) => sonido.capa === CAPA.melodia).map((sonido) => sonido.frecuencia));
  const deLaBase = new Set(escrita.pasos.flat().filter((sonido) => sonido.capa === CAPA.base).map((sonido) => sonido.frecuencia));
  const soloDeLaMelodia = (sonido) => !sonido.ruido && deLaMelodia.has(sonido.frecuencia) && !deLaBase.has(sonido.frecuencia);

  reproductor.toca(escrita, PROFUNDIDAD.mapa);
  pasan(reloj, contexto, 8000);
  assert.ok(contexto.programados.length > 0, 'la base suena');
  assert.equal(contexto.programados.filter(soloDeLaMelodia).length, 0, 'en el mapa no entra la melodía');
  assert.ok(contexto.programados.every((sonido) => !sonido.ruido), 'ni el ritmo');

  reproductor.toca(escrita, PROFUNDIDAD.lugar);
  pasan(reloj, contexto, 8000);
  assert.ok(contexto.programados.filter(soloDeLaMelodia).length > 0, 'en un lugar entra la melodía');
  reproductor.calla();
});

test('al callar deja de programar, y al volver retoma en la corchea que toca', (t) => {
  const reloj = conReloj(t), contexto = contextoDeMentira(), escrita = partituraDe('dulce');
  const reproductor = new Reproductor(contexto);
  reproductor.toca(escrita, PROFUNDIDAD.lugar);
  pasan(reloj, contexto, 2000);
  reproductor.calla();
  assert.equal(reproductor.sonando, false);
  const alCallar = contexto.programados.length;
  pasan(reloj, contexto, 5000);
  assert.equal(contexto.programados.length, alCallar, 'callado no programa nada');

  reproductor.toca(escrita, PROFUNDIDAD.lugar);
  const ahora = UN_INSTANTE + 7000, retomadas = contexto.programados.slice(alCallar);
  assert.ok(retomadas.length > 0, 'vuelve a sonar');
  assert.ok(retomadas.every((sonido) => sonido.cuando >= contexto.currentTime), 'nada de lo atrasado');
  assert.equal(reproductor.siguiente - 1, corcheasHasta(escrita, ahora + 350), 'retoma donde va el reloj, no donde se quedó');
  reproductor.calla();
});

test('una página dormida no se pone al corriente a golpes: se salta lo que ya pasó', (t) => {
  const reloj = conReloj(t), contexto = contextoDeMentira(), escrita = partituraDe('heroes');
  const reproductor = new Reproductor(contexto);
  reproductor.toca(escrita, PROFUNDIDAD.lugar);
  pasan(reloj, contexto, 1000);
  const antes = contexto.programados.length, enUnSegundo = antes;
  contexto.currentTime += 30;
  reloj.setTime(UN_INSTANTE + 31000);          // medio minuto sin que corra ningún repaso
  const alDespertar = contexto.currentTime;
  pasan(reloj, contexto, 1000);
  const nuevas = contexto.programados.slice(antes);
  assert.ok(nuevas.length > 0 && nuevas.length <= enUnSegundo * 2, `al despertar programa solo lo que viene (${nuevas.length} sonidos; en el primer segundo fueron ${enUnSegundo})`);
  assert.ok(nuevas.every((sonido) => sonido.cuando >= alDespertar), 'nada de lo que pasó mientras dormía');
  reproductor.calla();
});

test('con el audio en pausa (antes del primer toque) no programa nada, y empieza en cuanto corre', (t) => {
  const reloj = conReloj(t), contexto = contextoDeMentira(), escrita = partituraDe('oasis');
  const reproductor = new Reproductor(contexto);
  contexto.state = 'suspended';
  reproductor.toca(escrita, PROFUNDIDAD.lugar);
  reloj.tick(3000);
  assert.equal(contexto.programados.length, 0);
  contexto.state = 'running';
  reloj.tick(REPASO);
  assert.ok(contexto.programados.length > 0);
  reproductor.calla();
});
