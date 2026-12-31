// Los dibujos de los detalles del mundo, puestos en su página: que cada uno quede donde le toca, entero y del tamaño que le toca.
//   node herramientas/ilustrador/pruebas/detalles.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const { enElDia } = require('../../juegos3d/prueba/arnes.cjs');
const { abre, captura, corre, sinDesborde } = require('../../tesoros/pruebas/escenario.cjs');

const DE_DIA = enElDia('2026-12-31T12:00:00'), DE_NOCHE = enElDia('2027-01-03T21:00:00');   // Año Nuevo y las Cuadrántidas
const LARGA = 'Hola… te escribo bajito para contarte un secreto. Fui de paseo a la Ciudad de los Héroes. Ahí alguien me contó que ' +
  'el Gran Árbol guarda un secreto. Te guardé algo en la mochila. ¡Que te guste! Y vuelve pronto, por favor.';

/** Dónde queda `nodo` dentro de `marco`, en partes del marco: { x0, y0, x1, y1 }. El texto cuenta por sus letras. */
const dentroDe = (pagina, nodo, marco) => pagina.$$eval(nodo, (nodos, elMarco) => nodos.map((uno) => {
  const suyo = uno.closest(elMarco).getBoundingClientRect(), letras = document.createRange();
  letras.selectNodeContents(uno);
  const caja = uno.querySelector('img') ? uno.getBoundingClientRect() : letras.getBoundingClientRect();
  return {
    dice: uno.textContent.slice(0, 30), x0: (caja.left - suyo.left) / suyo.width, x1: (caja.right - suyo.left) / suyo.width,
    y0: (caja.top - suyo.top) / suyo.height, y1: (caja.bottom - suyo.top) / suyo.height,
  };
}), marco);

const cabe = ({ dice, x0, x1, y0, y1 }, { x, y }, donde) =>
  assert.ok(x0 >= x[0] - 0.005 && x1 <= x[1] + 0.005 && y0 >= y[0] - 0.005 && y1 <= y[1] + 0.005,
    `${donde}: «${dice}» se sale (${[x0, x1, y0, y1].map((parte) => parte.toFixed(3)).join(', ')})`);

const TODO = { x: [0, 1], y: [0, 1] };

/** Cada fiesta trae su emblema, cuadrado y ya cargado, y su nombre debajo sin taparlo. */
async function susEmblemas(pagina, donde, anchoMinimo = 140) {
  await pagina.$$eval(`${donde} img`, (dibujos) => Promise.all(dibujos.map((uno) => { uno.loading = 'eager'; return uno.decode(); })));
  const letreros = await pagina.$$eval(donde, (todos) => todos.map((uno) => {
    const dibujo = uno.querySelector('img').getBoundingClientRect(), nombre = uno.querySelector('b').getBoundingClientRect();
    return { dice: uno.textContent, ancho: dibujo.width, alto: dibujo.height, separa: nombre.top - dibujo.bottom, cabe: nombre.width <= uno.clientWidth };
  }));
  letreros.forEach(({ dice, ancho, alto, separa, cabe: entra }) => {
    assert.ok(ancho >= anchoMinimo && Math.abs(ancho - alto) < 1, `el emblema de «${dice}» mide ${ancho} × ${alto}`);
    assert.ok(separa >= 0 && entra, `el nombre «${dice}» no queda debajo de su emblema`);
  });
  return letreros.length;
}

/** Las doce fiestas del calendario y la de hoy: en el Mundo vivo y en la tarjeta de su tierra. */
async function lasFiestas(navegador, pantalla) {
  const { pagina, errores, cierra } = await abre(navegador, 'mundo.html?hoja=calendario', pantalla, { antes: DE_DIA });
  assert.equal(await susEmblemas(pagina, '.letrero-fiesta', 110), 12, 'las doce del calendario');
  await sinDesborde(pagina, 'calendario');
  await captura(pagina, `calendario-${pantalla}`);
  await pagina.goto(new URL('mundo.html', pagina.url()).href);
  await pagina.waitForSelector('.letrero-fiesta b');
  assert.equal(await susEmblemas(pagina, '.letrero-fiesta'), 1, 'la de hoy, en el Mundo vivo');
  await sinDesborde(pagina, 'mundo');
  await captura(pagina, `mundo-${pantalla}`);
  await pagina.goto(new URL('ciudad-dulce.html', pagina.url()).href);
  await pagina.waitForSelector('.fiesta-aqui .letrero-fiesta b');
  assert.equal(await susEmblemas(pagina, '.fiesta-aqui .letrero-fiesta'), 1, 'la de hoy, en su tierra');
  await cierra();
  return errores;
}

/** La carta más larga cabe en cada papel: empieza debajo de su dibujo de arriba y acaba antes que los de abajo. */
async function lasCartas(navegador, pantalla) {
  const { pagina, errores, cierra } = await abre(navegador, 'criatura.html', pantalla, {
    dato: LARGA,
    prepara: (partida, txt) => {
      partida.clasico.m237 = { cnt: {}, cad: {}, expD: {}, hz: {}, hist: [], cartas: ['juguetona', 'dormilona', 'glotona', 'valiente', 'timida', 'curiosa']
        .map((per) => ({ d: '2026-12-20', de: 'Grifito', sp: 'aullo', per, txt, reg: 'com:perlas_de_azucar' })) };
    },
  });
  await pagina.$$eval('.cartas237 details', (cartas) => cartas.forEach((carta) => { carta.open = true; }));
  const textos = await dentroDe(pagina, '.carta237.en-papel', '.carta237');
  assert.equal(textos.length, 6, 'cada personalidad tiene su papel');
  textos.forEach((texto) => cabe(texto, { x: [0.12, 0.88], y: [0.2, 0.83] }, 'carta'));
  await sinDesborde(pagina, 'criatura');
  await captura(pagina, `criatura-${pantalla}`);
  await cierra();
  return errores;
}

/** De noche pasa una estrella: se le pide el deseo en su tarjeta, debajo del mapa, y esa noche ya no pasa otra. */
async function laEstrella(navegador, pantalla) {
  const { pagina, errores, cierra } = await abre(navegador, 'mapa.html', pantalla, { antes: DE_NOCHE });
  const estrella = pagina.locator('.por-aqui [data-cual="estrella"]');
  await estrella.locator('a').dispatchEvent('click');
  await pagina.waitForSelector('.por-aqui [data-cual="estrella"] img[src$="noches/deseo.webp"]');
  (await dentroDe(pagina, '[data-cual="estrella"] .pa-dibujo', '[data-cual="estrella"]')).forEach((deseo) => cabe(deseo, TODO, 'el deseo'));
  await captura(pagina, `deseo-${pantalla}`, { completa: false });
  await pagina.goto(new URL('mapa.html', pagina.url()).href);
  assert.equal(await estrella.count(), 0);
  await cierra();
  return errores;
}

/** Al explorar, el secreto se enseña en su tarjeta, debajo del mapa, y entra al libro con su dibujo. */
async function losSecretos(navegador, pantalla) {
  const { pagina, errores, cierra } = await abre(navegador, 'isla.html', pantalla, { antes: DE_DIA });
  // Cada cuenta explora en su propio orden: también salen los animalitos y las sorpresas, que no van al libro.
  const recienHallado = pagina.locator('.por-aqui [data-cual="explorar"] img[src*="hallazgos/"]');
  for (let vuelta = 0; vuelta < 12 && !await recienHallado.count(); vuelta++) {
    await Promise.all([pagina.waitForEvent('load'), pagina.locator('.por-aqui [data-cual="explorar"] a').first().dispatchEvent('click')]);
    await pagina.waitForSelector('.por-aqui [data-cual="explorar"]');
  }
  (await dentroDe(pagina, '[data-cual="explorar"] .pa-dibujo', '[data-cual="explorar"]')).forEach((secreto) => cabe(secreto, TODO, 'el secreto'));
  await captura(pagina, `secreto-${pantalla}`);
  await pagina.goto(new URL('cuaderno.html?hoja=hallazgos', pagina.url()).href);
  assert.deepEqual(await pagina.evaluate(() => [document.querySelectorAll('.hz237 li').length, document.querySelectorAll('.hz237 li img').length, document.querySelectorAll('.hz237 li.ok').length]), [30, 30, 1]);
  await sinDesborde(pagina, 'hallazgos');
  await cierra();
  return errores;
}

/** Quien anda de viaje se ve en su tierra, con los pies en el suelo de la escena. */
async function losViajes(navegador, pantalla) {
  const { pagina, errores, cierra } = await abre(navegador, 'expediciones.html', pantalla, {
    antes: DE_DIA,
    prepara: (partida) => partida.pets.forEach((mitpet, lugar) => {
      const ahora = new Date('2026-12-31T12:00:00').getTime();
      mitpet.exp = { tie: ['aurora', 'coralina', 'oasis', 'draco'][lugar % 4], dur: 'viaje', ini: ahora - 3600000, fin: ahora + 3600000, mp: 5000, com: [] };
    }),
  });
  const lejos = await dentroDe(pagina, '.exp-lejos > span', '.exp-lejos');
  assert.ok(lejos.length > 1);
  lejos.forEach((mitpet) => cabe(mitpet, TODO, 'expedición'));
  await sinDesborde(pagina, 'expediciones');
  await captura(pagina, `expediciones-${pantalla}`);
  await cierra();
  return errores;
}

corre('los detalles del mundo', async (navegador, pantalla) =>
  (await Promise.all([lasFiestas, lasCartas, laEstrella, losSecretos, losViajes].map((prueba) => prueba(navegador, pantalla)))).flat());
