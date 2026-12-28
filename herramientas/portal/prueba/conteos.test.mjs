/* «Conteos sin nombre»: qué dice el interruptor, qué olvida al apagarse y a quién no se le ofrece. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abreUnaPagina, ponLaPagina } from './navegador.mjs';

ponLaPagina();
const { loContado } = await import('../src/cuenta/tus-conteos.js');

const NOTA = { llegada: '2026-12-20', pasos: ['llega'], jugados: ['trineo'], dia: '2026-12-28' };
const lee = (ventana, clave) => JSON.parse(ventana.localStorage.getItem(clave));

test('lo contado se dice con los nombres que conoce quien juega', () => {
  const claves = [
    'pagina:index',
    'pagina:carta',
    'pagina:boutique-mano-1',
    'pagina:boutique-mano-2',
    'lugar:aurora',
    'tienda:mercado',
    'juego:trineo',
    'juego:aventura-dulce',
    'termina:duelo',
    'repite:trineo',
  ];
  assert.deepEqual(loContado(claves), [
    { dice: 'Páginas que se abrieron', cuales: ['Portada', 'La Carta de Mitopía', 'Tienda de Magia'] },
    { dice: 'Tierras que se visitaron', cuales: ['Aldea Aurora'] },
    { dice: 'Tiendas que se visitaron', cuales: ['Supermercado de Nutro'] },
    { dice: 'Juegos que se empezaron', cuales: ['Trineo veloz', 'Aventura de Villa Dulce'] },
    { dice: 'Juegos que se terminaron', cuales: ['Duelo de tesoros'] },
    { dice: 'Juegos que se repitieron', cuales: ['Trineo veloz'] },
  ]);
});

test('una clave que ya no se conoce se dice como está, y lo que no hay no se nombra', () => {
  assert.deepEqual(loContado(['juego:retirado', 'embudo:llega']), [
    { dice: 'Juegos que se empezaron', cuales: ['retirado'] },
  ]);
  assert.deepEqual(loContado([]), []);
});

test('el Aviso de privacidad trae el interruptor, también de visita', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'privacidad.html');
  const lugar = ventana.document.querySelector('#tus-conteos');
  const casilla = lugar.querySelector('input');
  assert.equal(casilla.checked, true);

  ventana.localStorage.setItem('mitopia_conteos', JSON.stringify({ ...NOTA, vistas: ['juego:trineo'] }));
  casilla.click();
  assert.equal(lee(ventana, 'mitopia_pref').conteos, false);
  assert.deepEqual(lee(ventana, 'mitopia_conteos'), { llegada: '', pasos: [], jugados: [] });
  assert.match(lugar.textContent, /ya no suma nada y olvidó lo que tenía anotado/);
  assert.match(lugar.textContent, /Todavía nada/);

  casilla.click();
  assert.equal(lee(ventana, 'mitopia_pref').conteos, true);
  assert.match(lugar.textContent, /se vuelve a sumar/);
  assert.deepEqual(errores, []);
});

test('en Ajustes sale como lo dejó cada quien, y apagarlo no toca las demás preferencias', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'ajustes.html', {
    partida: { pets: [], owned: [], clasico: {} },
  });
  const casilla = ventana.document.querySelector('#ajustes-dyn #tus-conteos input');
  ventana.localStorage.setItem('mitopia_pref', JSON.stringify({ noche: 'si', contraste: true }));
  casilla.click();
  assert.deepEqual(lee(ventana, 'mitopia_pref'), { noche: 'si', contraste: true, conteos: false });
  assert.deepEqual(errores, []);
});
