/* Los personajes de los retratos: que cada uno tenga figura, lugar e historia, que salga uno al día en cada mapa y que
   conocerlo se anote y se premie una sola vez. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import AVATARES from '../src/datos/avatares.json' with { type: 'json' };
import FIGURAS from '../src/datos/figuras.json' with { type: 'json' };
import PERSONAJES from '../src/datos/personajes.json' with { type: 'json' };
import { abreUnaPagina, cuandoHaya, laPartidaGuardada, VISITA } from './navegador.mjs';

const SITIO = new URL('../../../', import.meta.url);
const MAPAS = {
  central: 'mapa.html',
  isla: 'isla.html',
  aurora: 'ciudad-aurora.html',
  caldera: 'ciudad-caldera.html',
  coralina: 'ciudad-coralina.html',
  cempasuchil: 'ciudad-cempasuchil.html',
  draco: 'ciudad-draco.html',
  dulce: 'ciudad-dulce.html',
  heroes: 'ciudad-heroes.html',
  oasis: 'ciudad-oasis.html',
};
const todos = Object.values(PERSONAJES).flat();
const conCuenta = (clasico = {}) => ({ partida: { coins: 1000, clasico } });
const guardada = ventana => JSON.parse(ventana.localStorage.getItem('mitopia_v1:cuenta-de-prueba'));

test('los 41 retratos son personajes, cada uno en el mapa de su tierra', () => {
  const retratos = Object.entries(AVATARES.retratos).map(([tierra, lista]) => [
    tierra === 'bienvenida' ? 'central' : tierra,
    lista.map(([id]) => id),
  ]);
  assert.deepEqual(
    Object.fromEntries(retratos),
    Object.fromEntries(Object.entries(PERSONAJES).map(([mapa, lista]) => [mapa, lista.map(({ id }) => id)])),
  );
  assert.equal(todos.length, 41);
});

test('cada uno tiene su figura, su calcomanía, su escena, una página que existe y una historia corta', () => {
  todos.forEach(({ id, escena, pagina, historia, dice }) => {
    [
      `img/personajes/${id}.webp`,
      `img/personajes/${id}-c.webp`,
      `img/interiores/${escena}-640.avif`,
      `img/interiores/${escena}-1280.webp`,
      pagina.split('?')[0],
    ].forEach(archivo => assert.ok(existsSync(new URL(archivo, SITIO)), `${id}: falta ${archivo}`));
    assert.equal(FIGURAS[id].length, 2, id);
    const palabras = historia.split(/\s+/).length;
    assert.ok(palabras >= 40 && palabras <= 75, `${id}: ${palabras} palabras`);
    assert.ok(dice.length <= 60, `${id}: saluda muy largo`);
  });
});

test('el lugar al que mandan está en el mapa de su tierra', () => {
  Object.entries(PERSONAJES).forEach(([mapa, lista]) =>
    lista
      .filter(({ pagina }) => mapa !== 'central' && pagina.includes('?en='))
      .forEach(({ id, pagina }) =>
        assert.ok(
          readFileSync(new URL(MAPAS[mapa], SITIO), 'utf8').includes(pagina.split('?en=')[1]),
          `${id}: ${pagina} no está en ${MAPAS[mapa]}`,
        ),
      ),
  );
});

const elBoton = ({ document }) => document.querySelector('.por-aqui [data-cual="personaje"] button');

/** Toca el botón y entrega su historia, que llega en un archivo aparte. */
function oye(ventana, boton = elBoton(ventana)) {
  boton.click();
  return cuandoHaya(ventana.document, '.personaje .pj-historia');
}

test('debajo de cada mapa anda uno, y de visita también se conoce y da su calcomanía', async t => {
  await Promise.all(
    Object.entries(MAPAS).map(async ([mapa, pagina]) => {
      const { ventana, errores } = await abreUnaPagina(t, pagina, {});
      assert.deepEqual(errores, [], pagina);
      const { textContent: texto } = await oye(ventana);
      assert.ok(
        PERSONAJES[mapa].some(({ historia }) => historia === texto),
        pagina,
      );
      assert.match(ventana.document.querySelector('.personaje .pj-regalo').textContent, /Te dio su calcomanía/);
      assert.equal(Object.keys(laPartidaGuardada(ventana, VISITA).clasico.personajes).length, 1);
    }),
  );
});

test('conocer a un personaje se anota y se premia una sola vez', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'ciudad-dulce.html', conCuenta());
  const antes = guardada(ventana).coins;
  const marca = elBoton(ventana);
  await oye(ventana, marca);
  const despues = guardada(ventana);
  const [conocido, ...otros] = Object.keys(despues.clasico.personajes);
  assert.ok(PERSONAJES.dulce.some(({ id }) => id === conocido));
  assert.deepEqual(otros, []);
  assert.equal(despues.coins - antes, 2000);
  ventana.document.querySelector('.personaje .dlg-pie button').click();
  await oye(ventana, marca);
  assert.equal(guardada(ventana).coins, despues.coins);
  assert.equal(ventana.document.querySelector('.personaje .pj-regalo'), null);
  assert.deepEqual(errores, []);
});

test('al conocer a los cuatro de una tierra hay un regalo más', async t => {
  const faltaUno = async falta => {
    const conocidos = Object.fromEntries(
      PERSONAJES.dulce.filter((_, turno) => turno !== falta).map(({ id }) => [id, '2026-12-01']),
    );
    const { ventana } = await abreUnaPagina(t, 'ciudad-dulce.html', conCuenta({ personajes: conocidos }));
    const antes = guardada(ventana).coins;
    await oye(ventana);
    return guardada(ventana).coins - antes;
  };
  const regalos = await Promise.all([0, 1, 2, 3].map(faltaUno));
  assert.deepEqual(
    regalos.sort((uno, otro) => uno - otro),
    [0, 0, 0, 12000],
  );
});

test('en Avatares se releen las historias de quienes ya conoces', async t => {
  const { ventana, errores } = await abreUnaPagina(
    t,
    'album.html?hoja=avatares',
    conCuenta({ personajes: { 'r-lucero': '2026-12-01' } }),
  );
  const album = ventana.document.querySelector('.pj-album');
  assert.equal(album.querySelectorAll('li').length, 41);
  assert.equal(album.querySelectorAll('li.falta').length, 40);
  const { textContent: historia } = await oye(ventana, album.querySelector('[data-personaje="r-lucero"]'));
  assert.match(historia, /velita/);
  assert.deepEqual(errores, []);
});
