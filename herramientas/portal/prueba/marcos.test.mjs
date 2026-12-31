/* Los marcos de avatar: que cada uno tenga su dibujo, que se ganen con lo que piden y que nadie use uno que no ganó. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import MARCOS from '../src/datos/marcos-de-avatar.json' with { type: 'json' };
import { abreUnaPagina, paginasDelSitio } from './navegador.mjs';

const SITIO = new URL('../../../', import.meta.url);
const TIERRAS = ['isla', 'aurora', 'caldera', 'coralina', 'cempasuchil', 'draco', 'dulce', 'heroes', 'oasis'];
const conCuenta = (clasico = {}, pets = []) => ({ partida: { pets, clasico } });
const guardada = ventana => JSON.parse(ventana.localStorage.getItem('mitopia_v1:cuenta-de-prueba')).clasico;

test('cada marco tiene su dibujo, y cada tierra, el suyo', () => {
  MARCOS.forEach(({ id }) => assert.ok(existsSync(new URL(`img/marcos/${id}.svg`, SITIO)), id));
  assert.equal(new Set(MARCOS.map(marco => marco.id)).size, MARCOS.length);
  assert.deepEqual(
    MARCOS.filter(marco => marco.cuenta === 'guardian')
      .map(marco => marco.tierra)
      .sort(),
    [...TIERRAS].sort(),
  );
});

test('se ganan con medallas, guardianes y vínculo, una sola vez', async t => {
  const medallas = Object.fromEntries([...'abc'].map(letra => [letra, 1]));
  const clasico = { m236: { log: medallas }, aventuras: { dulce: [3, 3, 2, 1], draco: [3, 3, 2, 0] } };
  const { ventana } = await abreUnaPagina(
    t,
    'album.html?hoja=avatares',
    conCuenta(clasico, [{ id: 'm1', name: 'Uno', vin: 620 }]),
  );
  assert.deepEqual(Object.keys(guardada(ventana).marcos).sort(), ['amistad', 'bronce', 'dulce']);
});

test('se usa un marco ganado o el de bienvenida, y nunca uno que falta', async t => {
  const usa = async id => {
    const { ventana } = await abreUnaPagina(t, `album.html?hoja=avatares&accion=marco&id=${id}`, {
      ...conCuenta({ marcos: { oro: 1 }, marco: 'oro' }),
      vieneDe: 'https://mitopia.test/album.html?hoja=avatares',
    });
    return guardada(ventana).marco;
  };
  assert.equal(await usa('ramita'), 'ramita');
  assert.equal(await usa('misterio'), 'oro');
  assert.equal(await usa('no-existe'), 'oro');
  assert.equal(await usa(''), '');
});

test('el marco elegido rodea el avatar de la barra de arriba y del pasaporte', async t => {
  const { ventana, errores } = await abreUnaPagina(
    t,
    'album.html?hoja=pasaporte',
    conCuenta({ avatar: 'r-azulin', marcos: { oro: 1 }, marco: 'oro' }),
  );
  assert.deepEqual(errores, []);
  for (const lugar of ['.jugador', '.pas-cab']) {
    assert.ok(ventana.document.querySelector(`${lugar} .con-marco [src="img/marcos/oro.svg"]`), lugar);
  }
});

test('lo que falta ganar lleva a una página que existe', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'album.html?hoja=avatares');
  assert.deepEqual(errores, []);
  const enlaces = [...ventana.document.querySelectorAll('.av-marcos .por-ganar a')].map(enlace =>
    enlace.getAttribute('href'),
  );
  assert.equal(enlaces.length, MARCOS.filter(({ cuenta }) => cuenta !== 'bienvenida').length);
  const paginas = new Set(paginasDelSitio());
  enlaces.forEach(enlace => assert.ok(paginas.has(enlace), enlace));
});
