// Pruebas de la partitura del paisaje sonoro, sin navegador:  node --test pruebas/*.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  ADORNOS, CAPA, COMPASES, CORCHEAS_POR_NEGRA, PROFUNDIDAD, VOCES,
  corcheasHasta, frecuenciaDe, leeMelodia, notasDelAcorde, partitura, partituraDe, pasoDelReloj,
} from '../src/partitura.js';
import { MODOS, TEMAS, TEMA_DE_PASO } from '../src/temas.js';

const TIERRAS = ['isla', 'aurora', 'caldera', 'coralina', 'cempasuchil', 'draco', 'dulce', 'heroes', 'oasis'];
const CAPAS = CAPA.adorno + ADORNOS;                 // base, melodía, ritmo y los adornos
const VOLUMEN_TOPE_DE_UN_PASO = 0.45;                // todo lo que arranca en una corchea, sumado
const BOCINA = { grave: 55, agudo: 4200 };           // hercios que una bocina chica todavía da con gusto

const cadaTema = (prueba) => Object.entries(TEMAS).forEach(([id, tema]) => prueba(tema, partitura(tema), id));
const deLaCapa = (escrita, capa) => escrita.pasos.flat().filter((sonido) => sonido.capa === capa);
const audibles = (escrita, profundidad) => escrita.pasos.flat().filter((sonido) => sonido.capa < profundidad).length;

test('hay un tema por tierra y el del mapa del mundo, cada uno con su nombre', () => {
  assert.deepEqual(Object.keys(TEMAS).sort(), [...TIERRAS, TEMA_DE_PASO].sort());
  const nombres = Object.values(TEMAS).map((tema) => tema.nombre);
  assert.equal(new Set(nombres).size, nombres.length);
});

test('ningún tema se confunde con otro: cambian la escala, el paso o la voz', () => {
  const huellas = Object.values(TEMAS).map((tema) => [tema.modo, tema.pulso, tema.compas, tema.voz].join(' '));
  assert.equal(new Set(huellas).size, huellas.length);
  const voces = new Set(Object.values(TEMAS).map((tema) => tema.voz));
  assert.ok(voces.size >= Object.keys(VOCES).length - 1, 'casi cada tierra tiene su instrumento');
});

test('cada tema se escribe entero: ocho compases de corcheas', () => {
  cadaTema((tema, escrita, id) => {
    assert.equal(escrita.pasos.length, COMPASES * tema.compas * CORCHEAS_POR_NEGRA, id);
    assert.equal(escrita.porCompas, tema.compas * CORCHEAS_POR_NEGRA, id);
    assert.ok(Math.abs(escrita.paso * CORCHEAS_POR_NEGRA * tema.pulso - 60) < 1e-9, `${id}: una negra dura lo que dice su pulso`);
  });
});

test('en los tiempos fuertes la melodía pisa una nota de su acorde', () => {
  cadaTema((tema, escrita, id) => {
    const fuertes = tema.compas === 4 ? [0, escrita.porCompas / 2] : [0];
    for (const nota of leeMelodia(tema)) {
      if (!fuertes.includes(nota.paso % escrita.porCompas)) continue;
      const compas = Math.floor(nota.paso / escrita.porCompas);
      assert.ok(notasDelAcorde(tema.acordes[compas]).includes(nota.grado), `${id}, compás ${compas + 1}: el grado ${nota.grado} no es del acorde ${tema.acordes[compas]}`);
    }
  });
});

test('la melodía canta en una octava y media, sin brincos de más de una octava', () => {
  cadaTema((tema, escrita, id) => {
    const alturas = leeMelodia(tema).map((nota) => Math.log2(frecuenciaDe(tema, nota.grado, nota.octava) / tema.tonica));
    assert.ok(Math.max(...alturas) - Math.min(...alturas) <= 1.75, `${id}: la melodía abarca demasiado`);
    alturas.slice(1).forEach((altura, i) => assert.ok(Math.abs(altura - alturas[i]) <= 1, `${id}: brinco de más de una octava en la nota ${i + 2}`));
  });
});

test('cada capa trae lo suyo: fondo y bajo, melodía, ritmo y tres adornos', () => {
  cadaTema((tema, escrita, id) => {
    for (let compas = 0; compas < COMPASES; compas++) {
      const alEmpezar = escrita.pasos[compas * escrita.porCompas].filter((sonido) => sonido.capa === CAPA.base);
      assert.ok(alEmpezar.length >= 4, `${id}, compás ${compas + 1}: la base pone su acorde y su bajo`);
    }
    assert.equal(deLaCapa(escrita, CAPA.melodia).length, leeMelodia(tema).length * VOCES[tema.voz].length, id);
    assert.ok(deLaCapa(escrita, CAPA.ritmo).length >= COMPASES, `${id}: el ritmo suena en cada compás`);
    for (let adorno = 0; adorno < ADORNOS; adorno++) assert.ok(deLaCapa(escrita, CAPA.adorno + adorno).length > 0, `${id}: falta el adorno ${adorno + 1}`);
    assert.ok(escrita.pasos.flat().every((sonido) => sonido.capa >= 0 && sonido.capa < CAPAS), id);
  });
});

test('mientras más adentro, más se oye: mapa, lugar, juego y cada adorno suman', () => {
  assert.deepEqual([PROFUNDIDAD.mapa, PROFUNDIDAD.lugar, PROFUNDIDAD.juego], [CAPA.base + 1, CAPA.melodia + 1, CAPA.ritmo + 1]);
  cadaTema((tema, escrita, id) => {
    for (let profundidad = PROFUNDIDAD.mapa; profundidad < CAPAS; profundidad++) {
      assert.ok(audibles(escrita, profundidad + 1) > audibles(escrita, profundidad), `${id}: la capa ${profundidad} no suma nada`);
    }
  });
});

test('ningún paso satura ni pide notas que una bocina chica no da', () => {
  cadaTema((tema, escrita, id) => {
    escrita.pasos.forEach((sonidos, paso) => {
      const volumen = sonidos.reduce((suma, sonido) => suma + sonido.volumen, 0);
      assert.ok(volumen <= VOLUMEN_TOPE_DE_UN_PASO, `${id}, paso ${paso}: suma ${volumen.toFixed(3)} de volumen`);
      for (const sonido of sonidos) {
        assert.ok(sonido.dura > 0 && sonido.volumen > 0, `${id}, paso ${paso}: un sonido sin duración o sin volumen`);
        if (!sonido.ruido) assert.ok(sonido.frecuencia >= BOCINA.grave && sonido.frecuencia <= BOCINA.agudo, `${id}, paso ${paso}: ${sonido.frecuencia.toFixed(0)} Hz`);
      }
    });
  });
});

test('los grados suben por la escala del tema y la octava los dobla', () => {
  const tema = TEMAS.oasis, escala = MODOS[tema.modo];
  assert.equal(frecuenciaDe(tema, 1), tema.tonica);
  assert.ok(Math.abs(frecuenciaDe(tema, 2) / tema.tonica - 2 ** (escala[1] / 12)) < 1e-12);
  assert.ok(Math.abs(frecuenciaDe(tema, 8) - 2 * tema.tonica) < 1e-9, 'el grado 8 es la tónica de arriba');
  assert.ok(Math.abs(frecuenciaDe(tema, 5, -1) - frecuenciaDe(tema, 5) / 2) < 1e-9);
  assert.deepEqual(notasDelAcorde(1), [1, 3, 5]);
  assert.deepEqual(notasDelAcorde(6), [6, 1, 3]);
});

test('la melodía se lee ficha por ficha: notas, octavas, notas largas y silencios', () => {
  const tema = { ...TEMAS.isla, melodia: ["1 - - . 5, 1' . .", ...TEMAS.isla.melodia.slice(1)] };
  assert.deepEqual(leeMelodia(tema).slice(0, 3), [
    { paso: 0, grado: 1, octava: 0, pasos: 3 },
    { paso: 4, grado: 5, octava: -1, pasos: 1 },
    { paso: 5, grado: 1, octava: 1, pasos: 1 },
  ]);
});

test('un tema mal escrito no se toca: el error dice cuál y en qué compás', () => {
  const con = (cambios) => () => partitura({ ...TEMAS.isla, ...cambios });
  const compases = (primero) => [primero, ...TEMAS.isla.melodia.slice(1)];
  assert.throws(con({ melodia: compases('1 2 3') }), /Isla del Gran Árbol», compás 1: trae 3 fichas y su compás pide 8/);
  assert.throws(con({ melodia: compases('1 2 3 9 1 2 3 4') }), /compás 1: no entiendo la ficha «9»/);
  assert.throws(con({ melodia: compases('. - 3 4 1 2 3 4') }), /compás 1: un «-» necesita una nota que alargar/);
  assert.throws(con({ modo: 'raro' }), /no conozco el modo «raro»/);
  assert.throws(con({ voz: 'kazoo' }), /no conozco la voz «kazoo»/);
  assert.throws(con({ acordes: [1, 4, 5] }), /lleva 8 compases/);
  assert.throws(con({ ritmo: { grave: 'x..' } }), /el ritmo «grave» lleva 8 fichas/);
  assert.throws(con({ ritmo: { bombo: 'x.......' } }), /no conozco el tambor «bombo»/);
});

test('la partitura de una tierra se escribe una sola vez, y una tierra sin tema toca el del mapa del mundo', () => {
  assert.equal(partituraDe('dulce'), partituraDe('dulce'));
  assert.notEqual(partituraDe('dulce'), partituraDe('draco'));
  assert.equal(partituraDe('atlantida'), partituraDe(TEMA_DE_PASO));
  assert.ok(Object.isFrozen(partituraDe('dulce').pasos[0][0]), 'nadie puede cambiar un sonido ya escrito');
});

test('el reloj del mundo dice en qué paso va cada tema, igual en todas las páginas', () => {
  const escrita = partituraDe('isla'), corchea = escrita.paso * 1000, vuelta = escrita.pasos.length * corchea;
  const ahora = (corcheasHasta(escrita, 1830000000000) + 0.5) * corchea;      // a media corchea, lejos de los bordes
  const paso = pasoDelReloj(escrita, ahora);
  assert.ok(paso >= 0 && paso < escrita.pasos.length);
  assert.equal(pasoDelReloj(escrita, ahora + corchea), (paso + 1) % escrita.pasos.length, 'una corchea después va en el paso que sigue');
  assert.equal(pasoDelReloj(escrita, ahora + 3 * vuelta), paso, 'tres vueltas después va en el mismo paso');
  assert.equal(corcheasHasta(escrita, ahora + vuelta) - corcheasHasta(escrita, ahora), escrita.pasos.length);
});
