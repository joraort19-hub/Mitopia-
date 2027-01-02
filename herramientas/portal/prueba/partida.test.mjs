/* La partida: cómo se guarda, cómo se nota si alguien la editó y qué pasa con lo que ya no existe en Mitopía. */
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import CURIOSIDADES_RETIRADAS from '../src/datos/curiosidades-retiradas.json' with { type: 'json' };
import OBJETOS_RETIRADOS from '../src/datos/objetos-retirados.json' with { type: 'json' };
import { delSitio, ponLaPagina } from './navegador.mjs';

ponLaPagina();
new Function(delSitio('portal-retirados.js'))(); // la tabla de lo retirado, que el portal pide al encontrar algo así
globalThis.MITOPIA_MUNDO = { lee: () => undefined };
const { almacen } = await import('../src/nucleo/almacen.js');
const { cierraLaCuenta } = await import('../src/cuenta/sesion.js');
const { comprime, descomprime } = await import('../src/partida/compresion.js');
const { escribePartidaDe, leePartidaDe } = await import('../src/partida/almacen.js');
const { cambiaObjetosRetirados, especieDeHoy } = await import('../src/partida/retirados.js');
const laPartida = await import('../src/partida/partida.js');

const LLAVE = 'mitopia_v1:luna';
const { MDAT } = window;

beforeEach(() => {
  localStorage.clear();
  cierraLaCuenta('luna');
});

/** Una partida nueva con unos cambios, ya cargada como la de quien juega. */
function carga(cambios = {}) {
  escribePartidaDe('luna', { ...laPartida.partidaNueva(), ...structuredClone(cambios) });
  laPartida.leeLaPartida();
  return laPartida.partida;
}

// ------------------------------------------------------------ guardar y leer

test('lo comprimido regresa igual, con acentos, emojis y de cualquier largo', () => {
  const textos = ['', 'a', 'ñandú 🐇', 'x'.repeat(5000), JSON.stringify(MDAT.esp), JSON.stringify(MDAT.acc)];
  for (let largo = 0; largo < 70; largo++) textos.push('Mitopía…'.repeat(9).slice(0, largo));
  for (const texto of textos) assert.equal(descomprime(comprime(texto)), texto);
});

test('lo que se guarda es lo que se lee', () => {
  const guardada = { ...laPartida.partidaNueva(), coins: 12345, owned: Object.keys(MDAT.acc), pets: [{ name: 'Sol' }] };
  assert.equal(escribePartidaDe('luna', guardada), true);
  const { partes, ...leida } = leePartidaDe('luna');
  assert.equal(partes, 1);
  assert.deepEqual(leida, guardada);
});

test('lo que se edita fuera del juego se nota, esté en la parte que esté', () => {
  const guardada = { ...laPartida.partidaNueva(), pets: [{ name: 'Sol' }] };
  for (const llave of [LLAVE, `${LLAVE}:pets`, `${LLAVE}:inv`]) {
    escribePartidaDe('luna', guardada);
    assert.equal(leePartidaDe('luna').__alt, undefined);
    const original = localStorage.getItem(llave);
    const editada = { ...JSON.parse(almacen.raw(llave)), coins: 9999999 };
    localStorage.setItem(llave, JSON.stringify(editada));
    assert.equal(leePartidaDe('luna').__alt, 1, llave);
    localStorage.setItem(llave, original);
  }
});

test('sin partida guardada, empieza una nueva con todo lo que el portal espera', () => {
  laPartida.leeLaPartida();
  const { clasico, coins, pets, owned, banco } = laPartida.partida;
  assert.deepEqual([coins, pets, owned, banco.boveda], [20000, [], [], 0]);
  for (const parte of ['premios', 'records', 'logros', 'megusta']) assert.deepEqual(clasico[parte], {}, parte);
});

test('una partida de cuando los premios valían cien veces menos se pone al día una sola vez', () => {
  const vieja = { ...laPartida.partidaNueva(), eco: undefined, coins: 200, banco: { boveda: 50, libro: [] } };
  escribePartidaDe('luna', vieja);
  laPartida.leeLaPartida();
  assert.deepEqual([laPartida.partida.coins, laPartida.partida.banco.boveda], [20000, 5000]);
  laPartida.guardaLaPartida();
  laPartida.leeLaPartida();
  assert.deepEqual([laPartida.partida.coins, laPartida.partida.banco.boveda], [20000, 5000]);
});

// ------------------------------------------------------------ lo que ya no existe

test('los accesorios retirados se devuelven a su precio, estén donde estén, y lo demás se queda', async () => {
  const [retirado, otro] = Object.keys(OBJETOS_RETIRADOS);
  const partida = carga({
    coins: 1000,
    owned: ['mago', retirado],
    cajaFuerte: { [`acc:${retirado}`]: 2, 'com:manzana': 3 },
    galeria: [otro, 'mago'],
  });
  await cambiaObjetosRetirados();
  assert.equal(partida.coins, 1000 + 3 * OBJETOS_RETIRADOS[retirado]);
  assert.deepEqual(partida.owned, ['mago']);
  assert.deepEqual(partida.cajaFuerte, { 'com:manzana': 3 });
  assert.deepEqual(partida.galeria, ['mago']);
  await cambiaObjetosRetirados();
  assert.equal(partida.coins, 1000 + 3 * OBJETOS_RETIRADOS[retirado], 'se devuelve una sola vez');
});

test('las curiosidades retiradas también', async () => {
  const [retirada] = Object.keys(CURIOSIDADES_RETIRADAS);
  const partida = carga({ coins: 0, clasico: { cosas: { [retirada]: 2 } } });
  await cambiaObjetosRetirados();
  assert.equal(partida.coins, 2 * CURIOSIDADES_RETIRADAS[retirada]);
  assert.deepEqual(partida.clasico.cosas, {});
});

test('un Mitpet de una especie retirada conserva lo suyo y recuerda la que tenía', () => {
  for (const [vieja, nueva] of Object.entries(MDAT.n22m)) {
    assert.ok(MDAT.esp[nueva], `${vieja} pasa a ${nueva}, que no existe`);
    assert.equal(especieDeHoy(vieja), nueva);
    const [mitpet] = carga({ pets: [{ name: 'Sol', species: vieja, paint: 'azul', bond: 40 }] }).pets;
    assert.deepEqual([mitpet.name, mitpet.species, mitpet.antes, mitpet.bond], ['Sol', nueva, vieja, 40]);
  }
  assert.equal(especieDeHoy('pelusi'), 'pelusi');
});
