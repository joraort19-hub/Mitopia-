/* Las huellas: cuánto llevas explorado de cada tierra. */
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { ponLaPagina } from './navegador.mjs';

ponLaPagina({ html: '<!doctype html><body data-pagina="puesto"></body>' });
const laPartida = await import('../src/partida/partida.js');
const { dejaTuHuella, huellasEn, tierraDelLugar } = await import('../src/mundo/huellas.js');

const llegaA = lugar => {
  document.documentElement.setAttribute('data-lugar', lugar);
  dejaTuHuella();
};

beforeEach(() => laPartida.cambiaLaPartida(laPartida.ponAlDia(laPartida.partidaNueva())));

test('cada lugar es de su tierra, y los edificios del Centro son del Centro', () => {
  assert.equal(tierraDelLugar('aurora-grutas-de-hielo'), 'aurora');
  assert.equal(tierraDelLugar('biblioteca'), 'isla');
  assert.equal(tierraDelLugar('mochila'), '');
});

test('un lugar nuevo deja una huella; volver al mismo, ninguna', () => {
  llegaA('dulce-torre-dona');
  llegaA('dulce-torre-dona');
  llegaA('dulce-casa-barquillo');
  assert.equal(huellasEn('dulce'), 2);
  assert.equal(huellasEn('aurora'), 0);
});

test('también cuentan los días que visitas su mapa y los niveles que terminas de su Aventura', () => {
  Object.assign(laPartida.partida.clasico, { visTie: { dulce: 3 }, aventuras: { dulce: [3, 1, 0] } });
  assert.equal(huellasEn('dulce'), 5);
});
