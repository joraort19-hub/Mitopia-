// Pruebas de unidad del medidor del día en el portal (v26.8), con Node:  node --test pruebas/*.test.mjs
//   · las cuentas ($medidorCuentas, en recursos/medidor.portal.js): lo que entra al medidor, lo que se recorta, la
//     experiencia y el cambio de día
//   · esas cuentas junto al juego (juegos3d/src/medidor.js): la tarjeta final anuncia lo mismo que el portal paga
//   · las reglas de verdad (datos/medidor.json) frente a lo que paga una partida
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { creaMedidor } from '../../juegos3d/src/medidor.js';

const MODULO = readFileSync(new URL('../recursos/medidor.portal.js', import.meta.url), 'utf8');
const REGLAS = JSON.parse(readFileSync(new URL('../datos/medidor.json', import.meta.url), 'utf8'));
// Lo más que paga una partida. partida.js no se puede cargar desde Node (trae tablas que arma el compilador): se lee.
const MEJOR_PARTIDA = Number(/const TOPE_DE_PREMIO = (\d+);/.exec(readFileSync(new URL('../../juegos3d/src/partida.js', import.meta.url), 'utf8'))[1]);

// Las cuentas no usan nada del portal: se arman solas.
const { $medidorCuentas } = new Function(MODULO + '\nreturn { $medidorCuentas };')();

const HOY = '2026-12-27', AYER = '2026-12-26';
const DE_PRUEBA = { tope: 100000, experienciaPorPartida: 6, partidasConExperiencia: 3 };
const cuentas = $medidorCuentas(DE_PRUEBA);
const VACIO = cuentas.delDia(undefined, HOY);
/** Lo guardado de hoy con `pagados` Mitopuntos ya en el medidor. */
const con = (pagados, partidas = 0, porJuego = {}) => cuentas.delDia({ d: HOY, n: pagados, p: partidas, j: porJuego }, HOY);

// ------------------------------------------------------------ lo guardado

test('sin nada guardado el medidor empieza vacío', () => {
  assert.deepEqual(VACIO, { d: HOY, n: 0, p: 0, j: {} });
  assert.equal(cuentas.queda(VACIO), 100000);
  assert.equal(cuentas.tope, 100000);
});

test('lo guardado otro día no cuenta: el medidor empieza de cero cada día', () => {
  const deAyer = { d: AYER, n: 100000, p: 3, j: { trineo: 100000 } };
  assert.deepEqual(cuentas.delDia(deAyer, HOY), VACIO);
  assert.deepEqual(cuentas.delDia(deAyer, AYER), deAyer);
});

test('lo guardado se lee como números enteros, venga como venga', () => {
  for (const roto of [null, 7, 'x', [], { d: HOY }, { d: HOY, n: 'x', p: null, j: 5 }]) assert.deepEqual(cuentas.delDia(roto, HOY), VACIO);
  assert.deepEqual(cuentas.delDia({ d: HOY, n: '1250.9', p: 2.7, j: { trineo: '900', lava: -5, nado: 'x', coro: 350.5 } }, HOY),
    { d: HOY, n: 1250, p: 2, j: { trineo: 900, coro: 350 } });
});

test('lo guardado nunca pasa del tope', () => {
  assert.equal(con(999999).n, 100000);
  assert.equal(cuentas.queda(con(999999)), 0);
  assert.equal(con(-50).n, 0);
});

// ------------------------------------------------------------ cobrar una partida

test('con lugar de sobra la partida cobra su premio entero', () => {
  const cuenta = cuentas.cobra(VACIO, 'trineo', 12400);
  assert.deepEqual(cuenta, {
    hoy: { d: HOY, n: 12400, p: 1, j: { trineo: 12400 } },
    premio: 12400, pagado: 12400, experiencia: 6, yaEstabaLleno: false, seLleno: false,
  });
  assert.equal(cuentas.queda(cuenta.hoy), 87600);
});

test('el premio que no cabe entero cobra lo que cabe y llena el medidor', () => {
  const cuenta = cuentas.cobra(con(92500), 'lava', 30000);
  assert.deepEqual([cuenta.premio, cuenta.pagado, cuenta.seLleno, cuenta.yaEstabaLleno], [30000, 7500, true, false]);
  assert.equal(cuentas.queda(cuenta.hoy), 0);
});

test('un premio que cabe justo también llena el medidor', () => {
  const cuenta = cuentas.cobra(con(80000), 'lava', 20000);
  assert.deepEqual([cuenta.pagado, cuenta.seLleno, cuenta.hoy.n], [20000, true, 100000]);
});

test('con el medidor lleno la partida no cobra ni da experiencia', () => {
  const lleno = con(100000, 1, { lava: 100000 });
  const cuenta = cuentas.cobra(lleno, 'trineo', 30000);
  assert.deepEqual(cuenta, {
    hoy: lleno, premio: 30000, pagado: 0, experiencia: 0, yaEstabaLleno: true, seLleno: false,
  });
});

test('una partida sin premio no mueve el medidor ni da experiencia', () => {
  for (const premio of [0, -200, 'x', null, undefined, NaN]) {
    const cuenta = cuentas.cobra(con(500), 'trineo', premio);
    assert.deepEqual([cuenta.premio, cuenta.pagado, cuenta.experiencia, cuenta.seLleno, cuenta.yaEstabaLleno], [0, 0, 0, false, false]);
    assert.deepEqual(cuenta.hoy, con(500));
  }
});

test('cada juego lleva la cuenta de lo que pagó hoy', () => {
  let hoy = VACIO;
  for (const [juego, premio] of [['trineo', 5000], ['lava', 800], ['trineo', 2500]]) hoy = cuentas.cobra(hoy, juego, premio).hoy;
  assert.deepEqual(hoy.j, { trineo: 7500, lava: 800 });
  assert.equal(hoy.n, 8300);
});

test('cobrar no cambia lo que se le dio: devuelve lo guardado nuevo', () => {
  const antes = con(1000, 1, { lava: 1000 }), copia = structuredClone(antes);
  cuentas.cobra(antes, 'lava', 4000);
  assert.deepEqual(antes, copia);
});

// ------------------------------------------------------------ la experiencia

test('solo dan experiencia las primeras partidas con premio del día', () => {
  let hoy = VACIO;
  const experiencias = [];
  for (let partida = 0; partida < 5; partida++) {
    const cuenta = cuentas.cobra(hoy, 'trineo', 50);
    experiencias.push(cuenta.experiencia);
    hoy = cuenta.hoy;
  }
  assert.deepEqual(experiencias, [6, 6, 6, 0, 0]);
  assert.equal(hoy.p, 3);
});

test('una partida sin premio no gasta las partidas con experiencia', () => {
  const cuenta = cuentas.cobra(con(0, 2), 'trineo', 0);
  assert.equal(cuenta.hoy.p, 2);
  assert.equal(cuentas.cobra(cuenta.hoy, 'trineo', 50).experiencia, 6);
});

// ------------------------------------------------------------ el juego y el portal dicen lo mismo

test('la tarjeta final del juego anuncia lo que el portal paga, partida tras partida', () => {
  // Un día de partidas de todos los tamaños, sin azar: el medidor se llena a media lista.
  const premios = [0, 50, 12400, 30000, 0, 29950, 30000, 150, 30000, 9000, 30000, 50, 0];
  let hoy = VACIO;
  const enElJuego = creaMedidor({ queda: cuentas.queda(hoy) });
  for (const premio of premios) {
    const anunciado = enElJuego.anuncia(premio), cuenta = cuentas.cobra(hoy, 'trineo', premio);
    assert.equal(anunciado.mitopuntos, cuenta.pagado, 'premio de ' + premio + ' con ' + cuentas.queda(hoy) + ' de lugar');
    assert.equal(anunciado.hasta, false);
    hoy = cuenta.hoy;
    enElJuego.ponAlDia({ tipo: 'medidor', queda: cuentas.queda(hoy) });
  }
  assert.equal(cuentas.queda(hoy), 0);
});

test('con el premio doble la tarjeta y el portal también dicen lo mismo', () => {
  // El portal le da a `cobra` el premio ya doblado; el juego lo dobla por su cuenta con el `por` que le mandan.
  const enElJuego = creaMedidor({ queda: 100000, por: 2 });
  let hoy = VACIO;
  for (const premio of [12400, 0, 30000, 30000]) {
    const cuenta = cuentas.cobra(hoy, 'trineo', premio * 2);
    assert.equal(enElJuego.anuncia(premio).mitopuntos, cuenta.pagado);
    hoy = cuenta.hoy;
    enElJuego.ponAlDia({ tipo: 'medidor', queda: cuentas.queda(hoy), por: 2 });
  }
  assert.equal(cuentas.queda(hoy), 0);
});

test('$topeDelDia: el de las reglas, el de la palanca de JROV y el doble', () => {
  const tope = (palanca, por) => new Function('$palanca', '$porDoble', MODULO.replace('/*REGLAS_DEL_MEDIDOR*/null', JSON.stringify(REGLAS)) + '\nreturn $topeDelDia();')(
    (cual, fabrica) => palanca ?? fabrica, () => por);
  assert.equal(tope(null, 1), REGLAS.tope);
  assert.equal(tope(80000, 1), 80000);
  assert.equal(tope(80000, 2), 160000);
});

// ------------------------------------------------------------ las reglas de verdad

test('el tope del día es un número redondo de premios y deja cobrar entera la mejor partida', () => {
  assert.equal(REGLAS.tope % 50, 0, 'los premios van de 50 en 50');
  assert.ok(REGLAS.tope >= 2 * MEJOR_PARTIDA, 'con el medidor vacío, ni la mejor partida lo llena de un golpe');
});

test('el tope queda muy por debajo de lo que pagaba la regla anterior', () => {
  const JUEGOS_CON_PREMIO = 28, PARTIDAS_CON_PREMIO = 3;      // la regla anterior: 27 juegos y la Escalada, 3 partidas cada uno
  const antes = JUEGOS_CON_PREMIO * PARTIDAS_CON_PREMIO * MEJOR_PARTIDA;
  assert.ok(REGLAS.tope * 10 <= antes, 'el tope es, cuando mucho, la décima parte');
});

test('la experiencia del día por jugar tiene límite', () => {
  const reales = $medidorCuentas(REGLAS);
  let hoy = reales.delDia(null, HOY), experiencia = 0;
  for (let partida = 0; partida < 500; partida++) {
    const cuenta = reales.cobra(hoy, 'trineo', 50);
    experiencia += cuenta.experiencia;
    hoy = cuenta.hoy;
  }
  assert.equal(experiencia, REGLAS.experienciaPorPartida * REGLAS.partidasConExperiencia);
});
