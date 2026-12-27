// Pruebas de la pantalla (src/motor/pantalla.js): se corren con `npm run prueba`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { alternaPantallaCompleta, campoParaPantalla, medioAnchoALaVista } from '../src/motor/pantalla.js';

const CAMPO = 55;
const DE_DISENO = 4 / 3;
const CELULARES_DE_PIE = [9 / 16, 9 / 19.5, 9 / 21];
const TABLETA_DE_PIE = 3 / 4;
const RENDIJA = 0.25;               // una ventana tan angosta que ningún aparato la tiene

/** Los grados que se ven a lo ancho con ese campo vertical en una pantalla de ese aspecto. */
function anchoVisto(campo, aspecto) {
  return 2 * Math.atan(Math.tan(campo * Math.PI / 360) * aspecto) * 180 / Math.PI;
}

/** Un documento y una pantalla de mentira que anotan lo que se les pide. */
function aparato({ completa = false, giraSola = true, dejaEntrar = true } = {}) {
  const pedidos = [];
  const documento = {
    fullscreenElement: completa ? {} : null,
    exitFullscreen: async () => { pedidos.push('sale'); },
    documentElement: {
      requestFullscreen: async () => {
        pedidos.push('entra');
        if (!dejaEntrar) throw new Error('el navegador no deja');
      },
    },
  };
  const pantalla = {
    orientation: {
      lock: async (como) => {
        pedidos.push('gira ' + como);
        if (!giraSola) throw new Error('esta pantalla no gira');
      },
    },
  };
  return { documento, pantalla, pedidos };
}

test('en la pantalla de diseño y en las más anchas el campo de visión no cambia', () => {
  assert.equal(campoParaPantalla(CAMPO, DE_DISENO), CAMPO);
  assert.equal(campoParaPantalla(CAMPO, 16 / 9), CAMPO);
  assert.equal(campoParaPantalla(CAMPO, 21 / 9), CAMPO);
});

test('en una pantalla angosta el campo se abre hasta mostrar el mismo ancho que la de diseño', () => {
  const campo = campoParaPantalla(CAMPO, TABLETA_DE_PIE);
  assert.ok(campo > CAMPO);
  assert.ok(Math.abs(anchoVisto(campo, TABLETA_DE_PIE) - anchoVisto(CAMPO, DE_DISENO)) < 1e-9);
});

test('el campo se abre de corrido: una pantalla apenas más angosta apenas lo mueve', () => {
  assert.ok(campoParaPantalla(CAMPO, DE_DISENO - 0.001) - CAMPO < 0.1);
});

test('en un celular de pie, por alargado que sea, se ve todo el ancho de la pantalla de diseño', () => {
  for (const aspecto of CELULARES_DE_PIE) {
    const campo = campoParaPantalla(CAMPO, aspecto);
    assert.ok(Math.abs(anchoVisto(campo, aspecto) - anchoVisto(CAMPO, DE_DISENO)) < 1e-9, 'aspecto ' + aspecto);
  }
});

test('a la misma distancia se ve hacia los lados al menos lo mismo que en la pantalla de diseño', () => {
  const seVe = (aspect, distancia = 10) => medioAnchoALaVista({ fov: CAMPO, aspect }, distancia);
  for (const aspecto of [...CELULARES_DE_PIE, TABLETA_DE_PIE]) assert.ok(Math.abs(seVe(aspecto) - seVe(DE_DISENO)) < 1e-9);
  assert.ok(seVe(16 / 9) > seVe(DE_DISENO));
  assert.ok(Math.abs(seVe(DE_DISENO, 20) - 2 * seVe(DE_DISENO)) < 1e-9);
});

test('en una rendija el campo llega a su tope y no pasa de ahí', () => {
  assert.equal(campoParaPantalla(CAMPO, RENDIJA), 120);
  assert.equal(campoParaPantalla(CAMPO, RENDIJA / 2), 120);
});

test('al entrar a pantalla completa se pide acostar la pantalla', async () => {
  const { documento, pantalla, pedidos } = aparato();
  await alternaPantallaCompleta(documento, pantalla);
  assert.deepEqual(pedidos, ['entra', 'gira landscape']);
});

test('si ya está en pantalla completa, sale y no pide girar', async () => {
  const { documento, pantalla, pedidos } = aparato({ completa: true });
  await alternaPantallaCompleta(documento, pantalla);
  assert.deepEqual(pedidos, ['sale']);
});

test('una pantalla que no gira deja el juego en pantalla completa sin quejarse', async () => {
  const { documento, pantalla, pedidos } = aparato({ giraSola: false });
  await alternaPantallaCompleta(documento, pantalla);
  assert.deepEqual(pedidos, ['entra', 'gira landscape']);
});

test('si el navegador no deja entrar a pantalla completa, no se pide girar', async () => {
  const { documento, pantalla, pedidos } = aparato({ dejaEntrar: false });
  await alternaPantallaCompleta(documento, pantalla);
  assert.deepEqual(pedidos, ['entra']);
});

test('donde no hay pantalla completa ni giro (un iPhone) el botón no hace nada y no falla', async () => {
  await assert.doesNotReject(alternaPantallaCompleta({ fullscreenElement: null, documentElement: {} }, {}));
});
