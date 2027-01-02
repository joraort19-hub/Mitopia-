/* Las tres ruedas de la suerte: cada una en su lugar, con sus vueltas, sus premios y sus enlaces. De visita, sin servidor. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { URLSearchParams } from 'node:url';
import { abreUnaPagina, ponLaPagina } from './navegador.mjs';

ponLaPagina();
const { conSuLugar, RUEDAS, ruedaDe } = await import('../src/economia/rueda.js');
const { claveDelDia } = await import('../src/nucleo/tiempo.js');

const TORRE_DONA = '?en=dulce-torre-dona';
const CARRITO = '?en=aurora-carrito-de-la-suerte';
const abre = (t, consulta = '', vueltas = {}, dia = claveDelDia()) =>
  abreUnaPagina(t, `rueda.html${consulta}`, {
    partida: { pets: [], clasico: { ruedas: { d: dia, n: vueltas } } },
    vieneDe: 'https://mitopia.test/mapa.html',
  });
const abajo = ventana => ventana.document.querySelector('#rueda-dyn');
const enlaces = ventana => [...abajo(ventana).querySelectorAll('a')].map(uno => uno.getAttribute('href'));
const vueltasGuardadas = ventana => {
  const guardada = ventana.localStorage.getItem(`mitopia_v1:${ventana.localStorage.getItem('mitopia_sesion')}`);
  return JSON.parse(guardada).clasico.ruedas.n;
};

test('los pesos de cada rueda suman cien', () => {
  for (const [rueda, { pesos }] of Object.entries(RUEDAS)) {
    assert.equal(pesos.length, 8, rueda);
    assert.equal(
      pesos.reduce((suma, peso) => suma + peso, 0),
      100,
      rueda,
    );
  }
});

test('cada dirección abre su rueda: por lugar, por tierra como antes y, sin nada conocido, la del Gran Árbol', () => {
  const cual = consulta => ruedaDe(new URLSearchParams(consulta));
  assert.equal(cual(''), 'arbol');
  assert.equal(cual(TORRE_DONA), 'dulce');
  assert.equal(cual(CARRITO), 'aurora');
  assert.equal(cual('?en=dulce'), 'dulce');
  for (const rara of ['?en=toString', '?en=oasis-cofre', '?en=', '?en=__proto__']) assert.equal(cual(rara), 'arbol');
  for (const rueda of Object.keys(RUEDAS)) assert.equal(ruedaDe(new URLSearchParams(conSuLugar(rueda))), rueda);
});

test('cada rueda tiene su dibujo, su lista de premios, sus tres vueltas y el camino a las otras dos', async t => {
  const casos = [
    ['', 'fantasia', 'Rueda del Gran Árbol', [TORRE_DONA, CARRITO]],
    [TORRE_DONA, 'dulce', 'Rueda de la Torre Dona', ['', CARRITO]],
    [CARRITO, 'neon', 'Rueda del Carrito de la suerte', ['', TORRE_DONA]],
  ];
  for (const [consulta, dibujo, nombre, otras] of casos) {
    const { ventana, errores } = await abre(t, consulta);
    assert.equal(ventana.document.querySelector('#rueda .r22, #rueda.r22').dataset.r, dibujo);
    assert.match(ventana.document.querySelector('.premios240 summary').textContent, new RegExp(nombre));
    assert.match(abajo(ventana).textContent, /Te quedan 3 de 3 vueltas/);
    for (const otra of otras) assert.ok(enlaces(ventana).includes(`rueda.html${otra}`), `${nombre} no lleva a ${otra}`);
    assert.deepEqual(errores, []);
  }
});

test('el vendedor del carrito sigue a un toque de su rueda, y solo de la suya', async t => {
  const SU_PUESTO = 'tiendas.html?hoja=ambulante';
  assert.ok(enlaces((await abre(t, CARRITO)).ventana).includes(SU_PUESTO));
  assert.ok(!enlaces((await abre(t)).ventana).includes(SU_PUESTO));
});

test('girar una rueda no gasta las vueltas de las otras', async t => {
  const { ventana, errores } = await abre(t, TORRE_DONA, { arbol: 2, aurora: 1 });
  abajo(ventana).querySelector('[data-girar]').click();
  assert.deepEqual(vueltasGuardadas(ventana), { arbol: 2, dulce: 1, aurora: 1 });
  assert.deepEqual(errores, []);
});

test('a la cuarta ya no gira: ni con el botón, que se va, ni con la dirección', async t => {
  const { ventana } = await abre(t, `${TORRE_DONA}&accion=rueda`, { dulce: 3 });
  assert.equal(abajo(ventana).querySelector('[data-girar]'), null);
  assert.match(abajo(ventana).textContent, /Ya diste tus 3 vueltas de hoy en esta rueda/);
  assert.deepEqual(vueltasGuardadas(ventana), { dulce: 3 });
});

test('una rueda sin vueltas ya no se ofrece desde las otras, y mañana vuelven las tres', async t => {
  const gastadas = { arbol: 3, dulce: 3, aurora: 3 };
  assert.deepEqual(enlaces((await abre(t, '', gastadas)).ventana), []);
  const { ventana } = await abre(t, '', gastadas, '2026-01-01');
  assert.match(abajo(ventana).textContent, /Te quedan 3 de 3 vueltas/);
  assert.ok(enlaces(ventana).includes(`rueda.html${TORRE_DONA}`));
});
