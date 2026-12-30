/* El estreno de un tema pintado: su escena y su listón, que se van solos o al tocarlos, y nunca estorban el cambio. */
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { ponLaPagina, unMomento } from './navegador.mjs';

ponLaPagina();
const { conEstreno } = await import('../src/marco/estreno.js');
const enPantalla = () => document.querySelector('.estreno-tema');
const llega = decodifica => (window.HTMLImageElement.prototype.decode = decodifica);

let cambios;
const cambia = () => (cambios += 1);

beforeEach(() => {
  cambios = 0;
  document.documentElement.className = '';
  document.body.innerHTML = '';
  llega(async () => {});
});

test('se ve la escena del tema con su nombre en el listón, y la página ya cambió', async () => {
  conEstreno('cine', 'Noche de cine', cambia);
  await unMomento();
  assert.equal(cambios, 1);
  assert.match(enPantalla().querySelector('img').src, /img\/temas\/cine\/escena\.webp$/);
  assert.equal(enPantalla().querySelector('b').textContent, 'Noche de cine');
  assert.match(enPantalla().style.getPropertyValue('--liston'), /img\/temas\/cine\/liston\.webp/);
});

test('se quita sola', async t => {
  conEstreno('globos', 'Cielo de globos', cambia);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  await Promise.resolve();
  await Promise.resolve();
  t.mock.timers.tick(3000);
  t.mock.timers.tick(1000);
  assert.equal(enPantalla(), null);
  assert.equal(cambios, 1);
});

test('con «Menos movimiento» solo cambia el tema', async () => {
  document.documentElement.className = 'quieto';
  conEstreno('cine', 'Noche de cine', cambia);
  await unMomento();
  assert.equal(cambios, 1);
  assert.equal(enPantalla(), null);
});

test('si la escena no llega, el tema se pone igual', async () => {
  llega(() => Promise.reject(new Error('sin red')));
  conEstreno('cine', 'Noche de cine', cambia);
  await unMomento();
  assert.equal(cambios, 1);
  assert.equal(enPantalla(), null);
});
