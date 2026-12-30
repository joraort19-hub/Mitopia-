/* Los sucesos sorpresa, del lado del portal: en qué páginas salen, la puerta que recibe la carpeta sucesos/ y el tope de regalos. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abreUnaPagina, ponLaPagina } from './navegador.mjs';

const CUENTA = 'cuenta-de-prueba';
const MITPET = { id: 'uno', name: 'Nube', species: 'pompon', born: 1, needs: { h: 80, e: 80, f: 80, l: 80 } };

ponLaPagina({
  html: '<!doctype html><html data-lugar="draco-ryokan"><body data-pagina="casa"><div id="jugador"></div></body></html>',
});
localStorage.setItem('mitopia_cuentas', JSON.stringify({ [CUENTA]: { nick: 'Prueba' } }));
localStorage.setItem('mitopia_sesion', CUENTA);
localStorage.setItem(
  `mitopia_v1:${CUENTA}`,
  JSON.stringify({ v: 1, eco: 100, coins: 1000, pets: [MITPET], active: 0, clasico: {} }),
);
const { empiezaLaSesion } = await import('../src/cuenta/sesion.js');
const deLaPartida = await import('../src/partida/partida.js');
empiezaLaSesion();
deLaPartida.leeLaPartida();
const { partida } = deLaPartida;
const { pintaLaBarra } = await import('../src/marco/barra.js');
pintaLaBarra();
const { claveDelDia } = await import('../src/nucleo/tiempo.js');
const { puertaDeLosSucesos, regalosDeHoy, salenSucesosEn } = await import('../src/mundo/sucesos.js');

const guardada = () => JSON.parse(localStorage.getItem(`mitopia_v1:${CUENTA}`));

test('salen al pasear, y no donde estorban: jugando, en un duelo, al entrar o al leer lo legal', () => {
  for (const pagina of ['portada', 'isla', 'ciudad', 'mercado', 'mochila', 'criatura', 'arbol']) {
    assert.ok(salenSucesosEn(pagina, {}), pagina);
  }
  for (const pagina of [
    'juego',
    'aventura',
    'duelo',
    'entrar',
    'mando',
    'terminos',
    'privacidad',
    'sinconexion',
    '404',
    '',
  ]) {
    assert.ok(!salenSucesosEn(pagina, {}), pagina);
  }
});

test('se pueden apagar en Ajustes', () => {
  assert.ok(salenSucesosEn('isla', { sucesos: true }));
  assert.ok(!salenSucesosEn('isla', { sucesos: false }));
});

test('en Ajustes está su casilla, encendida mientras nadie la apague', async t => {
  const { ventana } = await abreUnaPagina(t, 'ajustes.html', { partida: {} });
  const casilla = ventana.document.querySelector('#ajustes-dyn input[type=checkbox][name=sucesos]');
  assert.ok(casilla?.checked);
});

test('la puerta sabe dónde estás y quién te acompaña', () => {
  const puerta = puertaDeLosSucesos();
  assert.equal(puerta.tierra, 'draco');
  assert.equal(puerta.conCuenta, true);
  assert.equal(puerta.mitpet, 'Nube');
  assert.match(puerta.retrato(96), /<img[^>]+width="96"/);
});

test('recoger un regalo lo da, lo guarda y lo cuenta', () => {
  const puerta = puertaDeLosSucesos();
  assert.ok(puerta.recoge('mp:500'));
  assert.ok(puerta.recoge('com:mango'));
  assert.equal(partida.coins, 1500);
  assert.equal(partida.inv.mango, 1);
  assert.equal(regalosDeHoy(), 2);
  assert.equal(guardada().coins, 1500);
});

test('hay un tope de regalos al día, y al día siguiente vuelve a empezar', () => {
  const puerta = puertaDeLosSucesos();
  partida.clasico.sucesos = { d: claveDelDia(), n: 8 };
  assert.ok(!puerta.recoge('mp:500'));
  assert.equal(partida.coins, 1500);
  partida.clasico.sucesos = { d: '2020-01-01', n: 8 };
  assert.equal(regalosDeHoy(), 0);
  assert.ok(puerta.recoge('mp:500'));
  assert.equal(partida.coins, 2000);
});

test('lo que no existe en el catálogo no se da ni se cuenta', () => {
  const antes = regalosDeHoy();
  assert.ok(!puertaDeLosSucesos().recoge('com:no-existe'));
  assert.equal(regalosDeHoy(), antes);
});
