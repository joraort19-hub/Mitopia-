/* El retrato de familia: que la invitación salga con las palabras que tocan y que la placa junte bien los nombres. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abreUnaPagina } from './navegador.mjs';

const MITPET = { species: 'draki', name: 'Nube', growth: 999, needs: { h: 90, e: 90, l: 90, y: 90 } };
const conMitpets = cuantos => ({
  partida: { coins: 1000, active: 0, pets: Array.from({ length: cuantos }, () => ({ ...MITPET })) },
});

test('Mis Mitpets invita a hacer el retrato y lo dibuja solo si se pide', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'criaturas.html', conMitpets(3));
  const seccion = ventana.document.querySelector('#retrato-de-familia');
  assert.match(seccion.textContent, /Tus 3 Mitpets/);
  assert.equal(seccion.querySelector('canvas'), null);
  assert.deepEqual(errores, []);
});

test('con un solo Mitpet también se puede, y sin ninguno no sale', async t => {
  const uno = await abreUnaPagina(t, 'criaturas.html', conMitpets(1));
  assert.match(uno.ventana.document.querySelector('#retrato-de-familia').textContent, /Cuando adoptes otro/);
  const nadie = await abreUnaPagina(t, 'criaturas.html', conMitpets(0));
  assert.equal(nadie.ventana.document.querySelector('#retrato-de-familia'), null);
});

test('el Modo foto lleva al retrato cuando hay más de un Mitpet', async t => {
  const enlace = '#foto-dyn a[href="criaturas.html#retrato-de-familia"]';
  const dos = await abreUnaPagina(t, 'foto.html', conMitpets(2));
  assert.ok(dos.ventana.document.querySelector(enlace));
  const uno = await abreUnaPagina(t, 'foto.html', conMitpets(1));
  assert.equal(uno.ventana.document.querySelector(enlace), null);
});
