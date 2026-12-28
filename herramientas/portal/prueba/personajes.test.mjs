/* Los personajes de los retratos: que cada uno tenga figura, lugar e historia, que salga uno al día en cada mapa y que
   conocerlo se anote y se premie una sola vez. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import AVATARES from '../src/datos/avatares.json' with { type: 'json' };
import FIGURAS from '../src/datos/figuras.json' with { type: 'json' };
import PERSONAJES from '../src/datos/personajes.json' with { type: 'json' };
import { abreUnaPagina } from './navegador.mjs';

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
  todos.forEach(({ id, escena, pagina, historia, dice, x, y }) => {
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
    assert.ok(x > 4 && x < 96 && y > 25 && y <= 100, `${id}: se sale del mapa`);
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

/* Lo que se toca en un mapa, en medidas de su dibujo: el letrero de cada edificio o, si no tiene, el edificio. */
function loQueSeToca(pagina) {
  const { document } = new JSDOM(readFileSync(new URL(pagina, SITIO), 'utf8')).window;
  const dibujo = document.querySelector('.mapa img[usemap]');
  return {
    ancho: Number(dibujo.getAttribute('width')),
    alto: Number(dibujo.getAttribute('height')),
    zonas: [...document.querySelectorAll('.mapa area[shape=rect]')].map(({ dataset, coords, alt }) => {
      const [x, y, ancho, alto] = (dataset.etq || '').split('|').map(Number);
      const letrero = !!dataset.etq;
      return { alt, letrero, caja: letrero ? [x, y, x + ancho, y + alto] : coords.split(',').map(Number) };
    }),
  };
}

/* Qué parte de una zona queda debajo de la figura, con lo que se le suma para el dedo (personajes.css: 12 % del mapa). */
function loQueTapa({ id, x, y }, { ancho, alto }, [izquierda, arriba, derecha, abajo]) {
  const [suAncho, suAlto] = FIGURAS[id];
  const figura = (0.12 * ancho * suAncho) / 256;
  const altura = (figura * suAlto) / suAncho;
  const [centro, pies] = [(x / 100) * ancho, (y / 100) * alto];
  const encima = (desde, hasta, inicio, fin) => Math.max(0, Math.min(hasta, fin) - Math.max(desde, inicio));
  const area =
    encima(izquierda, derecha, centro - figura * 0.6, centro + figura * 0.6) *
    encima(arriba, abajo, pies - altura * 1.04, pies + altura * 0.04);
  return area / ((derecha - izquierda) * (abajo - arriba));
}

test('ninguno tapa el letrero de un edificio ni casi todo un edificio sin letrero', () => {
  Object.entries(PERSONAJES).forEach(([mapa, lista]) => {
    const { zonas, ...medidas } = loQueSeToca(MAPAS[mapa]);
    assert.ok(zonas.length > 5, mapa);
    lista.forEach(personaje =>
      zonas.forEach(({ alt, letrero, caja }) => {
        const tapa = loQueTapa(personaje, medidas, caja);
        assert.ok(tapa <= (letrero ? 0.01 : 0.2), `${personaje.id} tapa ${Math.round(tapa * 100)} % de ${alt}`);
      }),
    );
  });
});

test('en cada mapa anda uno, también de visita, y sin cuenta no se anota nada', async t => {
  await Promise.all(
    Object.entries(MAPAS).map(async ([mapa, pagina]) => {
      const { ventana, errores } = await abreUnaPagina(t, pagina, {});
      assert.deepEqual(errores, [], pagina);
      const marcas = ventana.document.querySelectorAll('.mapa .pj-mapa');
      assert.equal(marcas.length, 1, pagina);
      marcas[0].click();
      const texto = ventana.document.querySelector('.personaje .pj-historia').textContent;
      assert.ok(
        PERSONAJES[mapa].some(({ historia }) => historia === texto),
        pagina,
      );
      assert.match(ventana.document.querySelector('.personaje .pj-regalo').textContent, /Con una cuenta/);
    }),
  );
});

test('conocer a un personaje se anota y se premia una sola vez', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'ciudad-dulce.html', conCuenta());
  const antes = guardada(ventana).coins;
  const marca = ventana.document.querySelector('.pj-mapa');
  marca.click();
  const despues = guardada(ventana);
  const [conocido, ...otros] = Object.keys(despues.clasico.personajes);
  assert.ok(PERSONAJES.dulce.some(({ id }) => id === conocido));
  assert.deepEqual(otros, []);
  assert.equal(despues.coins - antes, 2000);
  assert.ok(marca.classList.contains('ya'));
  ventana.document.querySelector('.personaje .dlg-pie button').click();
  marca.click();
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
    ventana.document.querySelector('.pj-mapa').click();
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
    'avatares.html',
    conCuenta({ personajes: { 'r-lucero': '2026-12-01' } }),
  );
  const album = ventana.document.querySelector('.pj-album');
  assert.equal(album.querySelectorAll('li').length, 41);
  assert.equal(album.querySelectorAll('li.falta').length, 40);
  album.querySelector('[data-personaje="r-lucero"]').click();
  assert.match(ventana.document.querySelector('.personaje .pj-historia').textContent, /velita/);
  assert.deepEqual(errores, []);
});
