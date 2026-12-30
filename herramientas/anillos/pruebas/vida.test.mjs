// Pruebas de unidad de los Anillos, con Node: lo que pasa a cada hora, la escritura de ramas y los anillos del tronco.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { acomoda, anilloEn, ondula } from '../recursos/anillos/disco.js';
import { elAlfabeto, laRunica } from '../recursos/anillos/escritura.js';
import { masDias } from '../recursos/anillos/reglas.js';
import * as vida from '../recursos/anillos/vida.js';

const lee = (nombre) => JSON.parse(readFileSync(new URL(`../datos/${nombre}.json`, import.meta.url), 'utf8'));
const VIDA = lee('vida'), NUEVO = { v: '29.2', f: '2026-12-28', t: 'El Gran Árbol está diciendo algo' };
const UN_ANO = Array.from({ length: 365 }, (_, cual) => masDias('2026-12-28', cual));

test('todos ven lo mismo: el mismo día siempre sale igual', () => {
  assert.deepEqual(vida.loQuePasaEl('2027-02-14', VIDA, NUEVO), vida.loQuePasaEl('2027-02-14', VIDA, NUEVO));
  assert.notDeepEqual(vida.loQuePasaEl('2027-02-14', VIDA, NUEVO).map(({ texto }) => texto), vida.loQuePasaEl('2027-02-15', VIDA, NUEVO).map(({ texto }) => texto));
});

test('en un año ningún día queda callado, y todo cae dentro del día y en orden', () => {
  for (const dia of UN_ANO) {
    const pasa = vida.loQuePasaEl(dia, VIDA, NUEVO), minutos = pasa.map(({ minuto }) => minuto);
    assert.ok(pasa.length >= 20, `${dia}: solo pasan ${pasa.length} cosas`);
    assert.ok(minutos.every((minuto) => minuto >= 0 && minuto < 1440), dia);
    assert.deepEqual(minutos, [...minutos].sort((una, otra) => una - otra), dia);
    assert.ok(minutos.slice(1).every((minuto, cual) => minuto - minutos[cual] < 330), `${dia}: hay un hueco de más de cinco horas y media`);
    assert.equal(new Set(pasa.map(({ texto }) => texto)).size, pasa.length, `${dia}: algo pasa dos veces`);
  }
});

test('las historias se reparten sin repetir hasta que se acaban', () => {
  const enSeisDias = UN_ANO.slice(3, 9).flatMap((dia) => vida.loQuePasaEl(dia, VIDA, NUEVO).map(({ texto }) => texto));
  const empiezan = VIDA.historias.filter(({ pasos }) => enSeisDias.includes(pasos[0][1]));
  assert.equal(empiezan.length, VIDA.historias.length);
});

test('se habla de la versión nueva unos días, y luego ya no', () => {
  const laMienta = (dia) => vida.loQuePasaEl(dia, VIDA, NUEVO).some(({ texto }) => texto.includes(NUEVO.t));
  assert.equal(laMienta('2026-12-28'), true);
  assert.equal(laMienta('2027-01-02'), false);
  assert.equal(laMienta('2026-12-27'), false);
});

test('«ahora mismo» mira hacia atrás, aunque sea de madrugada, y sabe cuándo pasa lo que sigue', () => {
  for (const minuto of [0, 1, 400, 900, 1439]) {
    const cuando = { dia: '2027-01-15', minuto }, sucesos = vida.loUltimo(cuando, VIDA, NUEVO, 7), falta = vida.faltaParaLoQueSigue(cuando, VIDA, NUEVO);
    assert.equal(sucesos.length, 7);
    assert.ok(sucesos.every(({ hace }, cual) => hace >= 0 && (!cual || hace >= sucesos[cual - 1].hace)));
    assert.ok(falta > 0 && falta < 700, `faltan ${falta} minutos`);
  }
  assert.deepEqual([0, 2, 3, 59, 60, 185, 1439, 1440, 2880].map(vida.haceCuanto), ['ahorita', 'ahorita', 'hace 3 min', 'hace 59 min', 'hace 1 h', 'hace 3 h', 'hace 23 h', 'ayer', 'hace 2 días']);
});

test('de cada tierra siempre hay algo que contar, y no muy viejo', () => {
  const lugares = { ...lee('lugares') };
  for (const [, clave, tierra] of readFileSync(new URL('../../../secretos/tablas.js', import.meta.url), 'utf8').matchAll(/"([\w-]+)": \{\s*"tierra": "(\w+)"/g)) lugares[clave] = { tierra };
  let elMasViejo = 0;
  for (const dia of UN_ANO) {
    for (const tierra of new Set(lee('leyendas').map((leyenda) => leyenda.tierra).filter(Boolean))) {
      const suceso = vida.loUltimoAhi({ dia, minuto: 720 }, VIDA, NUEVO, (lugar) => lugares[lugar].tierra === tierra);
      assert.ok(suceso, `${dia}: no hay nada que contar de ${tierra}`);
      elMasViejo = Math.max(elMasViejo, suceso.hace);
    }
  }
  assert.ok(elMasViejo < 6 * 1440, `lo último de una tierra llegó a tener ${Math.round(elMasViejo / 1440)} días`);
});

test('las veintisiete letras son distintas, y las de una tierra comparten sus dos ramitas de arriba', () => {
  const alfabeto = elAlfabeto(lee('leyendas').filter(({ letras }) => letras).map(({ letras }) => letras));
  assert.equal(new Set(Object.values(alfabeto)).size, 27);
  const ramitas = (numero) => laRunica(numero).split('/>').slice(1).join();
  assert.equal(new Set(Object.values(alfabeto).map(ramitas)).size, 27);
  assert.deepEqual([...'SER'].map((letra) => Math.floor(alfabeto[letra] / 3)), [0, 0, 0]);
});

test('se toca el anillo que se ve, esté cerrado o abierto', () => {
  const gruesos = Array.from({ length: 95 }, (_, cual) => 1 + (cual % 5)), tabla = new Float32Array(gruesos.length * 4);
  for (const [elegido, abierto] of [[94, 0], [94, 1], [0, 1], [40, 0.5]]) {
    acomoda(tabla, gruesos, elegido, abierto);
    assert.ok(gruesos.every((_, cual) => !cual || tabla[cual * 4] > tabla[(cual - 1) * 4]), 'los anillos no se cruzan');
    for (const angulo of [0, 1.3, 2.9, -2]) {
      for (const cual of [0, 1, 40, 93, 94]) {
        const adentro = cual ? tabla[(cual - 1) * 4] : 0, r = (adentro + tabla[cual * 4]) / 2 * ondula(angulo);
        assert.equal(anilloEn(tabla, gruesos.length, r * Math.cos(angulo), r * Math.sin(angulo)), cual);
      }
    }
  }
  assert.equal(anilloEn(tabla, gruesos.length, 0.99, 0.99), -1);
});
