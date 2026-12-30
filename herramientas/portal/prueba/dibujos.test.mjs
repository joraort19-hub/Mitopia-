/* Los dibujos de cada detalle del mundo: que todo lo que el portal nombra exista en el sitio, y que se muestre cuando toca. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import CIELOS from '../src/datos/cielos.json' with { type: 'json' };
import { abreUnaPagina, ponLaPagina } from './navegador.mjs';

const DIA = 86400000;
const TIERRAS = ['isla', 'aurora', 'caldera', 'coralina', 'cempasuchil', 'draco', 'dulce', 'heroes', 'oasis'];
const MAPAS = [...TIERRAS, 'central'];

ponLaPagina();
const { FIESTAS, letreroDeFiesta } = await import('../src/mundo/fiestas.js');
const { estampaDeFama, NIVELES_DE_FAMA } = await import('../src/mundo/fama.js');
const { copaDelLugar, corona } = await import('../src/mundo/copas.js');
const { VIAJEROS } = await import('../src/mundo/vivo.js');
const { nocheDe } = await import('../src/mundo/noches.js');

const enElSitio = archivo => existsSync(new URL(`../../../${archivo}`, import.meta.url));
const losQueNombra = html => [...html.matchAll(/img\/[\w./-]+\.(?:webp|avif|png|svg)/g)].map(([archivo]) => archivo);
const noFalta = (html, quien) => {
  const archivos = losQueNombra(html);
  assert.ok(archivos.length, `${quien}: no trae dibujo`);
  assert.deepEqual(
    [...new Set(archivos)].filter(archivo => !enElSitio(archivo)),
    [],
    quien,
  );
};

/* Una partida con de todo: fama de cada nivel, secretos de los diez mapas, cartas de las seis personalidades, postales de las
   nueve tierras y dos Mitpets de viaje. */
const LETRAS = ['juguetona', 'dormilona', 'glotona', 'valiente', 'timida', 'curiosa'];
const deViaje = (tie, dur) => ({ tie, dur, ini: Date.now() - 60000, fin: Date.now() + 3600000, mp: 5000, com: [] });
const mitpet = (id, mas) => ({
  id,
  name: id,
  species: 'aullo',
  hunger: 80,
  energy: 80,
  happy: 80,
  clean: 80,
  born: 1,
  ...mas,
});
const conDeTodo = () => ({
  pets: [
    mitpet('uno', { vin: 700 }),
    mitpet('dos', { vin: 120, exp: deViaje('aurora', 'aventura') }),
    mitpet('tres', { vin: 30, exp: deViaje('coralina', 'viaje') }),
  ],
  active: 'uno',
  clasico: {
    mapa: 3,
    visTie: Object.fromEntries(TIERRAS.map(tierra => [tierra, 1])),
    cosas: Object.fromEntries(TIERRAS.map(tierra => [`rec-${tierra}`, 1])),
    m237: {
      hz: Object.fromEntries(MAPAS.flatMap(mapa => [0, 1].map(cual => [`${mapa}-${cual}`, '2026-12-20']))),
      cartas: LETRAS.map(per => ({ d: '2026-12-20', de: 'uno', sp: 'aullo', per, txt: 'Hola.', reg: 'mp:2000' })),
    },
    m240: {
      fama: { isla: 950, aurora: 460, caldera: 200, coralina: 70, oasis: 10 },
      famaN: { isla: 4, aurora: 3, caldera: 2, coralina: 1 },
    },
  },
});

test('cada fiesta, nivel de fama, copa, viajero y cielo tiene su dibujo en el sitio', () => {
  FIESTAS.forEach(fiesta => {
    const letrero = letreroDeFiesta(fiesta, '100vw');
    noFalta(letrero, fiesta[1]);
    assert.ok(letrero.includes(`<b>${fiesta[1]}</b>`), 'el nombre va en su placa');
  });
  NIVELES_DE_FAMA.forEach((nivel, clave) => noFalta(estampaDeFama(clave, 48), nivel[1]));
  [1, 2, 3, 4, 11].forEach(lugar => noFalta(copaDelLugar(lugar, 48), `lugar ${lugar}`));
  noFalta(corona(28), 'la corona');
  VIAJEROS.forEach(([especie]) => assert.ok(enElSitio(`img/viajeros/${especie}.webp`), especie));
  Object.entries(CIELOS).forEach(([tierra, cielos]) =>
    cielos.forEach(([clima, , , pagina]) => {
      assert.ok(enElSitio(`img/clima/${clima}.webp`), `${tierra}: ${clima}`);
      assert.ok(enElSitio(pagina.split('?')[0]), `${tierra}: ${pagina}`);
    }),
  );
});

test('cada noche especial del año tiene su escena', () => {
  const vistas = new Set();
  for (let dia = new Date(2026, 0, 1, 12); dia.getFullYear() === 2026; dia = new Date(+dia + DIA)) {
    const noche = nocheDe(dia);
    if (noche) vistas.add(noche.id);
  }
  assert.deepEqual([...vistas].sort(), ['estrellas', 'luna', 'mas-corta', 'mas-larga']);
  vistas.forEach(noche => {
    ['640.webp', '1280.webp', '640.avif', '1280.avif'].forEach(medida =>
      assert.ok(enElSitio(`img/noches/${noche}-${medida}`), `${noche}-${medida}`),
    );
  });
  ['estrella-fugaz', 'deseo'].forEach(dibujo => assert.ok(enElSitio(`img/noches/${dibujo}.webp`), dibujo));
});

test('las páginas del mundo se dibujan completas con una partida que tiene de todo', async t => {
  const paginas = [
    'mundo.html',
    'hallazgos.html',
    'coleccion.html',
    'criatura.html',
    'expediciones.html',
    'curiosidades.html?en=coralina-baul-de-las-mareas&ver=rec',
    'pasaporte.html',
    'isla.html',
    'mapa.html',
  ];
  for (const pagina of paginas) {
    const { ventana, errores } = await abreUnaPagina(t, pagina, { partida: conDeTodo() });
    noFalta(ventana.document.querySelector('#contenido').innerHTML, pagina);
    assert.deepEqual(errores, [], pagina);
  }
});

test('el mapa del tesoro enseña los pedazos que tienes, y los que faltan no', async t => {
  const pedazos = async mapa => {
    const partida = conDeTodo();
    partida.clasico.mapa = mapa;
    const { ventana } = await abreUnaPagina(t, 'curiosidades.html?en=coralina-baul-de-las-mareas&ver=rec', { partida });
    return ventana.document.querySelectorAll('.mapa-tesoro img').length;
  };
  assert.equal(await pedazos(1), 1);
  assert.equal(await pedazos(3), 3);
});

test('un secreto recién hallado se asoma en su sitio del mapa', async t => {
  const { ventana } = await abreUnaPagina(t, 'isla.html?secreto=isla-1', { partida: conDeTodo() });
  const { document } = ventana;
  assert.equal(document.querySelectorAll('.mapa .secreto-hallado img').length, 1);
  noFalta(document.querySelector('.secreto-hallado').innerHTML, 'isla-1');
});
