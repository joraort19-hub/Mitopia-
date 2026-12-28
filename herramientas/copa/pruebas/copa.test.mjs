// La llave, el duelo en vivo y los datos de la Copa, sin navegador.
//   node --test herramientas/copa/pruebas/copa.test.mjs
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { BASE, cargaDeLaCopa, COPA, dato, PORTAL, PUBLICADO, TESOROS } from './copa_de_mentira.mjs';

cargaDeLaCopa('llave', 'transmision');
const datos = dato('copa'), portal = { ...PORTAL, copa: { datos, programa: dato('programa') } }, { DIEZ } = PUBLICADO.combatientes;
const llaves = TESOROS.llave(portal, BASE, PUBLICADO), transmision = TESOROS.transmision(portal, BASE, PUBLICADO);
const EN_EL_SITIO = new URL('../../', COPA), claves = DIEZ.map(({ clave }) => clave);

// ------------------------------------------------------------ la llave

test('la misma semilla da la misma llave, y otra semilla, otra', () => {
  const [torneo] = datos.torneos, sorteos = [5, 5, 6].map((semilla) => JSON.stringify(llaves.cuadro(torneo, { semilla, ronda: 2, porra: 0 })));
  assert.equal(sorteos[0], sorteos[1]);
  assert.notEqual(sorteos[0], sorteos[2]);
});

test('cada torneo se llena: ocho lugares, tres campos distintos y siempre hay contra quién', () => {
  for (const torneo of datos.torneos) {
    for (let semilla = 1; semilla <= 40; semilla++) {
      const rondas = [...llaves.cuadro(torneo, { semilla, ronda: 2, porra: 0 })];
      assert.deepEqual(rondas.map(({ partidos }) => partidos.length), [4, 2, 1]);
      assert.equal(new Set(rondas.map(({ campo }) => campo)).size, 3);
      assert.deepEqual([...rondas[0].partidos].flatMap(({ yo, el }) => [yo, el]).sort(), [llaves.YO, ...torneo.llave].sort());
      for (const { partidos } of rondas) partidos.forEach(({ yo, el }) => assert.ok(yo && el && yo !== el));
      const vencidos = [0, 1, 2].map((ronda) => llaves.tuPartido(torneo, { semilla, ronda, porra: 0 }).rival);
      assert.equal(new Set(vencidos).size, 3, 'nadie te toca dos veces');
    }
  }
});

test('lo que todavía no se juega no se adelanta', () => {
  const [, semifinal, final] = llaves.cuadro(datos.torneos[1], { semilla: 9, ronda: 0, porra: 0 });
  assert.deepEqual([...semifinal.partidos, ...final.partidos].flatMap(({ yo, el }) => [yo, el]), ['', '', '', '', '', '']);
});

test('la porra crece con los intentos, hasta su tope', () => {
  assert.deepEqual([0, 1, 2, 3, 9].map((intentos) => llaves.nueva(intentos).porra), [0, 1, 2, 3, 3]);
});

test('todos caben en el peso de cada copa en que juegan, y llegan más fuertes a la final', () => {
  const { cabe } = TESOROS.cartas.reglas, fuerza = (mazo) => mazo.reduce((suma, { nivel }) => suma + nivel, 0);
  for (const { llave, peso } of datos.torneos) {
    for (const clave of llave) {
      const [cuartos, , final] = llaves.RONDAS.map((ronda) => PUBLICADO.combatientes.mazo(clave, peso, ronda));
      assert.ok(cabe(final, peso), `${clave} a ${peso}`);
      assert.ok(fuerza(cuartos) <= fuerza(final), `${clave} a ${peso}`);
    }
  }
});

// ------------------------------------------------------------ el duelo en vivo

test('el duelo en vivo pasa por todo, en orden y a tiempo', () => {
  const pasos = [];
  for (let segundo = 0; segundo <= transmision.DURA; segundo++) {
    const { fase, ronda, abierta } = transmision.momento(segundo, 6), paso = `${fase} ${ronda} ${abierta}`;
    if (pasos.at(-1) !== paso) pasos.push(paso);
  }
  assert.deepEqual(pasos, ['previa -1 false', ...[0, 1, 2, 3, 4, 5].flatMap((ronda) => [`ronda ${ronda} false`, `ronda ${ronda} true`]), 'final 5 true']);
});

test('lo que se comenta no adelanta la ronda ni deja huecos por llenar', () => {
  const tabla = TESOROS.tabla(portal, BASE, PUBLICADO);
  portal.copa.programa.forEach((duelo, numero) => {
    const resultado = tabla.resultado(duelo), cual = { numero, ...tabla.completo(duelo) }, { rondas } = resultado;
    let antes = 0;
    for (let segundo = 0; segundo <= transmision.DURA; segundo += 5) {
      const momento = transmision.momento(segundo, rondas.length), dichas = transmision.comentarios(cual, resultado, momento);
      assert.ok(dichas.length >= antes, 'lo ya dicho no se borra');
      dichas.forEach(([quien, frase]) => assert.ok(quien && !/[{}]|undefined/.test(frase), frase));
      if (momento.fase === 'ronda' && !momento.abierta) assert.ok(!dichas.some(([, frase]) => frase.includes(`«${(rondas[momento.ronda].fallo.mia).nombre}» le gana`) && momento.ronda === 0));
      antes = dichas.length;
    }
  });
});

// ------------------------------------------------------------ los datos

test('las tres copas y la Corona tienen dibujo, y su carta cabe en el mazo de alguien', () => {
  const trofeos = [...datos.torneos.map(({ trofeo }) => trofeo), datos.corona.trofeo];
  assert.equal(new Set(trofeos.map(({ id }) => id)).size, 4);
  for (const { dibujo, nivel, tierra } of trofeos) {
    assert.ok(existsSync(new URL(dibujo, EN_EL_SITIO)), dibujo);
    assert.ok(nivel >= 1 && nivel <= 11 && tierra === 'isla');
  }
});

test('en cada llave juegan siete de Los Diez y nadie se queda sin copa', () => {
  datos.torneos.forEach(({ llave }) => {
    assert.equal(new Set(llave).size, 7);
    llave.forEach((clave) => assert.ok(claves.includes(clave), clave));
  });
  assert.deepEqual([...new Set(datos.torneos.flatMap(({ llave }) => llave))].sort(), [...claves].sort());
});

test('las fechas son las mismas en el servidor', () => {
  const reglas = readFileSync(new URL('supabase/v29.1-copa.sql', EN_EL_SITIO), 'utf8'), sinT = (fecha) => fecha.replace('T', ' ').replace('Z', '+00');
  assert.ok(reglas.includes(`timestamptz '${sinT(datos.abre)}'`));
  assert.ok(reglas.includes(`timestamptz '${sinT(datos.cierra).replace('06:00:00', '06:30:00')}'`));
  for (const titulo of Object.values(datos.titulos)) assert.ok(reglas.includes(`"${titulo}"`), titulo);
});
