/* La puerta de las acciones: una acción solo cuenta si se pidió desde Mitopía misma. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abreUnaPagina, LUGAR } from './navegador.mjs';

const MITPET = { name: 'Luna', species: 'pelusi', c1: '#f90', needs: { h: 50, e: 50, f: 50, l: 50 } };
const CARICIA = 'criatura.html?accion=cuidar&tipo=acariciar&i=0';

/** Abre la dirección viniendo de otra y devuelve cuántas caricias lleva quien juega. */
async function caricias(t, vieneDe) {
  const { ventana } = await abreUnaPagina(t, CARICIA, { partida: { pets: [MITPET] }, vieneDe });
  return { cuantas: ventana.MITOPIA_PRUEBAS.partida().stats.caricias | 0, direccion: ventana.location.href, ventana };
}

test('una acción pedida desde Mitopía se hace, y la dirección queda sin ella para que recargar no la repita', async t => {
  const { cuantas, direccion, ventana } = await caricias(t, `${LUGAR}criatura.html`);
  assert.equal(cuantas, 1);
  assert.doesNotMatch(direccion, /accion=/);
  assert.notEqual(ventana.document.querySelector('#aviso').textContent, '');
});

test('un enlace llegado de fuera abre la página y no hace nada en la cuenta', async t => {
  for (const vieneDe of ['https://otro.sitio/', undefined, 'https://mitopia.test.otro.sitio/criatura.html']) {
    const { cuantas, ventana } = await caricias(t, vieneDe);
    assert.equal(cuantas, 0, vieneDe);
    assert.match(ventana.document.body.textContent, /ese enlace no hizo nada en tu cuenta/);
  }
});
