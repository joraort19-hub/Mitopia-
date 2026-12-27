// Pruebas de unidad de la Aventura en el portal (v26.1), con Node:  node --test pruebas/*.test.mjs
//   · las reglas de lo que guarda el portal ($aventuraAvance, en recursos/aventura.portal.js): estrellas que no
//     bajan, niveles que se abren, premios por estrella nueva y por el guardián
//   · esas reglas con la tabla de niveles de verdad: que el camino se pueda recorrer y cuánto reparte
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ESTRELLAS_POR_NIVEL } from '../../juegos3d/src/aventura/reglas.js';

const MODULO = readFileSync(new URL('../recursos/aventura.portal.js', import.meta.url), 'utf8');
const AVENTURAS = JSON.parse(readFileSync(new URL('../../juegos3d/src/datos/aventuras.json', import.meta.url), 'utf8'));
const TIERRAS = Object.entries(AVENTURAS.tierras);

// Las reglas no usan nada del portal: se arman solas.
const { $aventuraAvance } = new Function(MODULO + '\nreturn { $aventuraAvance };')();

const PIDEN = [0, 0, 0, 4, 4, 4, 10, 10, 10, 18];
const PREMIOS = { porEstrella: 1000, porGuardian: 10000 };
const avance = $aventuraAvance(PIDEN.map((pide) => ({ pide })), PREMIOS);
const NADA = avance.ordena([]);
/** Las estrellas de los primeros niveles; los demás, sin jugar. */
const con = (...primeras) => avance.ordena(primeras);

// ------------------------------------------------------------ lo guardado

test('las estrellas por nivel son las del juego', () => {
  assert.equal(avance.porNivel, ESTRELLAS_POR_NIVEL);
  assert.equal(avance.todas, PIDEN.length * ESTRELLAS_POR_NIVEL);
});

test('lo guardado se lee como un número de 0 a 3 por nivel, venga como venga', () => {
  assert.deepEqual(NADA, [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.deepEqual(avance.ordena(undefined), NADA);
  assert.deepEqual(avance.ordena({ 0: 3 }), NADA);
  assert.deepEqual(avance.ordena([3, '2', 9, -1, 1.9, null, 'x', NaN]), [3, 2, 3, 0, 1, 0, 0, 0, 0, 0]);
  assert.equal(avance.ordena([1, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]).length, PIDEN.length);
});

test('las estrellas juntadas abren los niveles que las piden', () => {
  assert.equal(avance.abierto(1, NADA), true);
  assert.equal(avance.abierto(3, NADA), true);
  assert.equal(avance.abierto(4, con(1, 1, 1)), false);
  assert.equal(avance.abierto(4, con(2, 1, 1)), true);
  assert.equal(avance.abierto(7, con(3, 3, 3)), false);
  assert.equal(avance.abierto(7, con(3, 3, 3, 1)), true);
  assert.equal(avance.abierto(10, con(3, 3, 3, 3, 3, 2)), false);
  assert.equal(avance.abierto(10, con(3, 3, 3, 3, 3, 3)), true);
  assert.equal(avance.juntas(con(3, 0, 2)), 5);
});

// ------------------------------------------------------------ anotar una partida

test('las estrellas de un nivel nunca bajan y solo las nuevas dan premio', () => {
  const primera = avance.anota(2, con(3), 2);
  assert.deepEqual(primera.ganadas, con(3, 2));
  assert.deepEqual([primera.estrellas, primera.nuevas, primera.mitopuntos], [2, 2, 2000]);
  const peor = avance.anota(2, primera.ganadas, 1);
  assert.deepEqual([peor.estrellas, peor.ganadas[1], peor.nuevas, peor.mitopuntos], [1, 2, 0, 0]);
  const mejor = avance.anota(2, primera.ganadas, 3);
  assert.deepEqual([mejor.ganadas[1], mejor.nuevas, mejor.mitopuntos], [3, 1, 1000]);
  const fallida = avance.anota(2, primera.ganadas, 0);
  assert.deepEqual([fallida.estrellas, fallida.ganadas[1], fallida.nuevas, fallida.mitopuntos], [0, 2, 0, 0]);
});

test('anotar no cambia la lista que recibió', () => {
  const antes = con(1);
  avance.anota(1, antes, 3);
  assert.deepEqual(antes, con(1));
});

test('lo que diga el juego se toma como estrellas de 0 a 3', () => {
  assert.equal(avance.anota(1, NADA, 99).ganadas[0], ESTRELLAS_POR_NIVEL);
  assert.equal(avance.anota(1, NADA, 99).mitopuntos, ESTRELLAS_POR_NIVEL * PREMIOS.porEstrella);
  for (const rara of [-2, 'tres', undefined, null, NaN, {}]) assert.equal(avance.anota(1, NADA, rara).nuevas, 0, String(rara));
});

test('vencer al guardián da su premio una sola vez, la primera', () => {
  const primera = avance.anota(10, NADA, 1);
  assert.deepEqual([primera.vencioAlGuardian, primera.mitopuntos], [true, PREMIOS.porEstrella + PREMIOS.porGuardian]);
  assert.equal(avance.anota(10, NADA, 0).vencioAlGuardian, false);
  const mejor = avance.anota(10, primera.ganadas, 3);
  assert.deepEqual([mejor.vencioAlGuardian, mejor.mitopuntos], [false, 2 * PREMIOS.porEstrella]);
  assert.equal(avance.anota(9, NADA, 3).vencioAlGuardian, false);
});

test('una partida dice qué niveles abrió', () => {
  assert.deepEqual(avance.anota(3, con(2, 1), 1).seAbrieron, [4, 5, 6]);
  assert.deepEqual(avance.anota(3, con(2, 2), 1).seAbrieron, []);              // ya estaban abiertos
  assert.deepEqual(avance.anota(6, con(3, 3, 3, 3, 3), 3).seAbrieron, [10]);
  assert.deepEqual(avance.anota(1, NADA, 0).seAbrieron, []);
});

// ------------------------------------------------------------ el nivel que toca

test('toca el primer nivel abierto sin estrellas', () => {
  assert.equal(avance.elQueSigue(NADA), 1);
  assert.equal(avance.elQueSigue(con(1)), 2);
  assert.equal(avance.elQueSigue(con(1, 0, 2)), 2);
  assert.equal(avance.elQueSigue(con(2, 1, 1)), 4);
});

test('si los abiertos ya tienen estrellas, toca el primero al que le faltan', () => {
  assert.equal(avance.elQueSigue(con(1, 1, 1)), 1);          // el 4 pide 4 estrellas y solo hay 3
  assert.equal(avance.elQueSigue(con(3, 1, 1, 1, 1, 1)), 2);
});

test('con todas las estrellas toca el último, el del guardián', () => {
  assert.equal(avance.elQueSigue(avance.ordena(PIDEN.map(() => ESTRELLAS_POR_NIVEL))), PIDEN.length);
});

// ------------------------------------------------------------ con la tabla de niveles de verdad

/** Juega los niveles en orden sacando siempre esas estrellas, hasta toparse con uno cerrado. Devuelve cuántos jugó y qué ganó. */
function recorre(reglas, niveles, estrellas) {
  let ganadas = reglas.ordena([]), mitopuntos = 0, jugados = 0;
  for (let numero = 1; numero <= niveles; numero++) {
    if (!reglas.abierto(numero, ganadas)) break;
    const anotado = reglas.anota(numero, ganadas, estrellas);
    ganadas = anotado.ganadas;
    mitopuntos += anotado.mitopuntos;
    jugados++;
  }
  return { jugados, mitopuntos };
}

test('con todas las estrellas se llega al duelo y se cobra todo: un premio por estrella y el del guardián', () => {
  for (const [id, tierra] of TIERRAS) {
    const reglas = $aventuraAvance(tierra.niveles, AVENTURAS.premios), niveles = tierra.niveles.length;
    const perfecto = recorre(reglas, niveles, ESTRELLAS_POR_NIVEL);
    assert.equal(perfecto.jugados, niveles, id);
    assert.equal(perfecto.mitopuntos, niveles * ESTRELLAS_POR_NIVEL * AVENTURAS.premios.porEstrella + AVENTURAS.premios.porGuardian, id);
  }
});

test('con una estrella por nivel el camino se cierra antes del duelo: hay que volver por más', () => {
  for (const [id, tierra] of TIERRAS) {
    const reglas = $aventuraAvance(tierra.niveles, AVENTURAS.premios), niveles = tierra.niveles.length;
    const justo = recorre(reglas, niveles, 1);
    assert.ok(justo.jugados >= 3 && justo.jugados < niveles, id + ': con una estrella por nivel se juegan ' + justo.jugados);
  }
});

test('con dos estrellas por nivel se llega al duelo sin repetir', () => {
  for (const [id, tierra] of TIERRAS) {
    const reglas = $aventuraAvance(tierra.niveles, AVENTURAS.premios);
    assert.equal(recorre(reglas, tierra.niveles.length, 2).jugados, tierra.niveles.length, id);
  }
});
