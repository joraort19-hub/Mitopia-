// Pruebas de unidad de los secretos, con Node:  node --test herramientas/secretos/pruebas/*.test.mjs
//   · las reglas (recursos/secretos/reglas.js) sobre las historias de verdad
//   · lo que el bloque del portal (recursos/arranque.portal.js) dice de los títulos ganados
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

import * as reglas from '../recursos/secretos/reglas.js';

const DATOS = new URL('../datos/', import.meta.url);
const lee = (nombre) => JSON.parse(readFileSync(new URL(nombre, DATOS), 'utf8'));
const TIERRAS = lee('tierras.json');
const HISTORIAS = {}, LUGARES = {};
for (const archivo of readdirSync(new URL('historias/', DATOS))) {
  const tierra = archivo.replace('.json', '');
  for (const [clave, historia] of Object.entries(lee(`historias/${archivo}`))) {
    HISTORIAS[clave] = historia;
    LUGARES[clave] = { tierra, enFrase: historia.lugar };
  }
}
const COMPUTADORA = 928, CELULAR = 610;      // lo que mide la escena de ancho en cada pantalla

/** Un portal de mentira que apunta lo que le piden. */
function portalCon(secretos) {
  const partida = { clasico: secretos ? { secretos } : {} }, hecho = { mitopuntos: 0, experiencia: 0, comidas: [], diario: [], guardados: 0 };
  return {
    hecho,
    partida: () => partida,
    hoy: () => '2026-12-27',
    guarda: () => { hecho.guardados++; },
    paga: (mitopuntos) => { hecho.mitopuntos += mitopuntos; },
    experiencia: (puntos) => { hecho.experiencia += puntos; return []; },
    diario: (renglon) => hecho.diario.push(renglon),
    daComida: (id) => hecho.comidas.push(id),
  };
}

test('tocar el secreto, en cualquier pantalla, siempre lo encuentra', () => {
  for (const [clave, historia] of Object.entries(HISTORIAS)) {
    for (const ancho of [COMPUTADORA, CELULAR]) {
      assert.deepEqual(reglas.queHayEn(historia, historia.secreto, ancho), { tipo: 'secreto' }, clave);
      historia.curiosidades.forEach((zona, cual) => assert.deepEqual(reglas.queHayEn(historia, zona, ancho), { tipo: 'curiosidad', cual }, `${clave}, curiosidad ${cual}`));
    }
  }
});

test('el gemelo de un detalle repetido también vale: el Banco tiene dos relojes', () => {
  const { banco } = HISTORIAS;
  assert.equal(banco.secreto.gemelos.length, 1);
  assert.deepEqual(reglas.queHayEn(banco, banco.secreto.gemelos[0], COMPUTADORA), { tipo: 'secreto' });
});

test('donde no hay nada se dice qué tan cerca se anda', () => {
  const historia = { secreto: { x: 50, y: 50, r: 3 }, curiosidades: [] };
  const cerca = (x, y) => reglas.queHayEn(historia, { x, y }, COMPUTADORA).cerca;
  assert.deepEqual([cerca(57, 50), cerca(66, 50), cerca(5, 5)], ['caliente', 'tibio', 'frio']);
});

test('en una pantalla chica un detalle chico se puede tocar con el dedo', () => {
  const historia = { secreto: { x: 50, y: 50, r: 2 }, curiosidades: [] };
  assert.equal(reglas.queHayEn(historia, { x: 53, y: 50 }, 600).tipo, 'secreto', '18 px a la derecha');
  assert.equal(reglas.queHayEn(historia, { x: 53, y: 50 }, 1600).tipo, 'nada', '48 px a la derecha');
});

test('encontrar un secreto da el recuerdo, la comida y los Mitopuntos, una sola vez', () => {
  const portal = portalCon({ pistas: { banco: 2 } });
  const halla = () => reglas.hallaElSecreto(portal, reglas.guardadoDe(portal.partida()), 'banco', HISTORIAS.banco, LUGARES);
  const primera = halla();
  assert.deepEqual(primera, { nuevo: true, tierraCompleta: false, todo: false, avisos: [] });
  assert.equal(halla().nuevo, false);
  assert.deepEqual(portal.hecho, { mitopuntos: 1000, experiencia: 2, comidas: ['mango'], diario: ['Encontramos el secreto del Banco.'], guardados: 1 });
  const mio = reglas.guardadoDe(portal.partida());
  assert.deepEqual([mio.hallados, mio.pistas], [{ banco: '2026-12-27' }, {}]);
});

test('el último de una tierra trae su tesoro, y el último de todos, el final', () => {
  const portal = portalCon();
  const claves = Object.keys(LUGARES);
  const resultados = claves.map((clave) => [clave, reglas.hallaElSecreto(portal, reglas.guardadoDe(portal.partida()), clave, HISTORIAS[clave], LUGARES)]);
  assert.equal(resultados.filter(([, ganado]) => ganado.tierraCompleta).length, 9);
  assert.deepEqual(resultados.filter(([, ganado]) => ganado.todo).map(([clave]) => clave), [claves.at(-1)]);
  const mio = reglas.guardadoDe(portal.partida());
  assert.deepEqual(Object.keys(mio.tesoros).sort(), Object.keys(TIERRAS).sort());
  assert.equal(mio.fin, '2026-12-27');
  assert.equal(portal.hecho.mitopuntos, 89 * 1000 + 9 * 5000 + 25000);
});

test('leer lo guardado no le cambia nada a la partida: mirar no es avance para la nube', () => {
  const nueva = { clasico: {} };
  assert.deepEqual(reglas.guardadoDe(nueva).hallados, {});
  assert.deepEqual(nueva, { clasico: {} });
});

test('lo que se encontró en la Farmacia antes de que cambiara de clave sigue ahí', () => {
  const guardado = { hallados: { curiosidades: '2026-12-27', banco: '2026-12-27' }, vistas: { curiosidades: 3 }, pistas: { curiosidades: 1 }, pared: ['curiosidades', 'banco'] };
  const partida = { clasico: { secretos: guardado } }, comoEstaba = structuredClone(partida), mio = reglas.guardadoDe(partida);
  assert.deepEqual(mio.hallados, { farmacia: '2026-12-27', banco: '2026-12-27' });
  assert.deepEqual([mio.vistas, mio.pistas, mio.pared], [{ farmacia: 3 }, { farmacia: 1 }, ['farmacia', 'banco']]);
  assert.deepEqual(partida, comoEstaba, 'leer sigue sin cambiarle nada a la partida');
  assert.ok(HISTORIAS.farmacia && !HISTORIAS.curiosidades);
});

test('las curiosidades se cuentan una vez cada una', () => {
  const mio = reglas.guardadoDe({ clasico: {} });
  assert.deepEqual([reglas.anotaLaCuriosidad(mio, 'banco', 1), reglas.anotaLaCuriosidad(mio, 'banco', 1), reglas.anotaLaCuriosidad(mio, 'banco', 0)], [1, 1, 2]);
  assert.equal(reglas.curiosidadesVistas(mio, 'plaza'), 0);
});

test('en la pared caben los recuerdos que caben, y se pueden descolgar', () => {
  const mio = reglas.guardadoDe({ clasico: {} }), claves = Object.keys(LUGARES).slice(0, reglas.RECUERDOS_EN_LA_PARED + 1);
  assert.deepEqual(claves.map((clave) => reglas.cuelga(mio, clave)), [...Array(reglas.RECUERDOS_EN_LA_PARED).fill('colgado'), 'sin-lugar']);
  assert.equal(reglas.cuelga(mio, claves[0]), 'descolgado');
  assert.equal(reglas.cuelga(mio, claves.at(-1)), 'colgado');
});

test('una partida con datos rotos no detiene nada', () => {
  for (const roto of [null, 'x', [], { hallados: [], pared: {} }]) {
    const mio = reglas.guardadoDe({ clasico: { secretos: roto } });
    assert.deepEqual([mio.hallados, mio.pared], [{}, []]);
  }
});

test('el nombre de un lugar se une bien a la frase', () => {
  assert.deepEqual(['el Banco', 'la Plaza', 'los Raspados del Polo', 'El Heraldo', 'Aldea Aurora'].map(reglas.conDe),
    ['del Banco', 'de la Plaza', 'de los Raspados del Polo', 'de El Heraldo', 'de Aldea Aurora']);
});

test('el portal suma los títulos de las tierras completas y el de las nueve', () => {
  const bloque = readFileSync(new URL('../recursos/arranque.portal.js', import.meta.url), 'utf8')
    .replace(/var \$SECRETOS_TITULOS = \{\};/, 'var $SECRETOS_TITULOS = {"aurora":"Amistad de la Aurora","fin":"Cronista de Mitopía"};');
  const titulos = (secretos) => {
    const pagina = vm.createContext({ c: { clasico: { secretos } }, x: null, z: { readyState: 'complete', documentElement: { getAttribute: () => null } }, _: 'mundo', console });
    pagina.window = pagina;
    vm.runInContext(bloque, pagina);
    return [...vm.runInContext('$titulosDeSecretos()', pagina)];
  };
  assert.deepEqual(titulos(undefined), []);
  assert.deepEqual(titulos({ tesoros: { aurora: '2026-12-27' } }), ['Amistad de la Aurora']);
  assert.deepEqual(titulos({ tesoros: { aurora: '2026-12-27' }, fin: '2026-12-27' }), ['Amistad de la Aurora', 'Cronista de Mitopía']);
});
