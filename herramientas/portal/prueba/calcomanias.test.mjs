/* Las calcomanías: que el texto siga siendo texto, que solo se ofrezcan las ganadas y que respondan una carta una vez. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import PERSONAJES from '../src/datos/personajes.json' with { type: 'json' };
import { abreUnaPagina } from './navegador.mjs';

const conCuenta = (clasico = {}, mas = {}) => ({ partida: { coins: 1000, clasico, ...mas } });
const guardada = ventana => ventana.MITOPIA_CLASICA.lee('cuenta-de-prueba');
const CONOCIDOS = { 'r-azulin': '2026-12-01', 'r-lucero': '2026-12-02' };

test('un mensaje se escapa y sus calcomanías se dibujan', async t => {
  const { ventana } = await abreUnaPagina(t, 'plaza.html', conCuenta());
  const { enTexto } = ventana.MITOPIA_CLASICA.calcomanias;
  const pinta = texto => {
    const caja = ventana.document.createElement('p');
    caja.innerHTML = enTexto(texto);
    return caja;
  };
  const cuantas = texto => pinta(texto).querySelectorAll('.calco').length;
  assert.equal(pinta('<b>hola</b> :nadie:').textContent, '<b>hola</b> :nadie:');
  assert.equal(pinta('<img src=x> :azulin:').querySelectorAll('img').length, 1);
  assert.equal(cuantas(':azulin: :lucero:'), 2);
  assert.ok(pinta(':azulin:').querySelector('.calcos'), 'sola va en grande');
  assert.equal(pinta('hola :azulin:').querySelector('.calcos'), null, 'con texto va chica');
  assert.equal(pinta(':azulin: '.repeat(4)).querySelector('.calcos'), null, 'muchas van chicas');
  Object.values(PERSONAJES)
    .flat()
    .forEach(({ id }) => assert.equal(cuantas(`:${id.slice(2)}:`), 1, id));
});

test('la hoja ofrece solo las ganadas y elegir una la manda', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'plaza.html', conCuenta({ personajes: CONOCIDOS }));
  const { document } = ventana;
  document.body.insertAdjacentHTML('beforeend', '<form id="f"><input maxlength="20"><button>Va</button></form>');
  const formulario = document.querySelector('#f');
  const campo = formulario.querySelector('input');
  const mandados = [];
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    mandados.push(campo.value.trim());
    campo.value = '';
  });
  ventana.MITOPIA_CLASICA.calcomanias.pon(formulario, campo);
  const abre = formulario.querySelector('.calco-abre');
  const elige = id => document.querySelector(`#f + .calco-hoja [data-calco="${id}"]`).click();
  abre.click();
  assert.equal(document.querySelectorAll('#f + .calco-hoja [data-calco]').length, 2);
  elige('r-azulin');
  assert.deepEqual(mandados, [':azulin:']);
  assert.equal(document.querySelector('.calco-hoja'), null, 'al mandarla se cierra');
  campo.value = 'Hola';
  abre.click();
  elige('r-lucero');
  assert.equal(campo.value.trim(), 'Hola :lucero:');
  elige('r-lucero');
  assert.equal(campo.value.trim(), 'Hola :lucero:', 'no se pasa del largo del campo');
  assert.equal(mandados.length, 1, 'con texto escrito espera a que se mande');
  assert.deepEqual(errores, []);
});

test('sin calcomanías, la hoja dice cómo conseguirlas', async t => {
  const { ventana } = await abreUnaPagina(t, 'plaza.html', conCuenta());
  const formulario = ventana.document.createElement('form');
  formulario.innerHTML = '<input><button>Va</button>';
  ventana.document.body.append(formulario);
  ventana.MITOPIA_CLASICA.calcomanias.pon(formulario, formulario.querySelector('input'));
  formulario.querySelector('.calco-abre').click();
  assert.ok(ventana.document.querySelector('.calco-hoja a[href="album.html?hoja=avatares#personajes"]'));
});

test('una carta de tu Mitpet se responde una vez, y su vínculo crece', async t => {
  const carta = { d: '2026-12-20', de: 'Copo', sp: 'pompon', per: 'timida', txt: 'Hola…', reg: 'mp:2000', nueva: 0 };
  const { ventana, errores } = await abreUnaPagina(
    t,
    'criatura.html',
    conCuenta(
      { personajes: CONOCIDOS, m237: { cartas: [carta] } },
      { pets: [{ id: 'm1', name: 'Copo', species: 'pompon', color: 'rosa', vin: 10 }], active: 0 },
    ),
  );
  const { document } = ventana;
  document.querySelector('.cartas237 [data-responde]').click();
  document.querySelector('.cartas237 [data-calco="r-azulin"]').click();
  assert.match(document.querySelector('.carta-calco').textContent, /Copo guardó tu calcomanía de Azulín/);
  assert.equal(document.querySelector('.cartas237 [data-responde]'), null);
  assert.equal(guardada(ventana).clasico.m237.cartas[0].calco, 'r-azulin');
  assert.equal(guardada(ventana).pets[0].vin, 13);
  assert.deepEqual(errores, []);
});
