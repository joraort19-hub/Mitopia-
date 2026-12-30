// Tres hilos, nueve tierras: el mapa del mundo ordenado por hilo, el distintivo en el encabezado de cada tierra y la tarjeta «Solo aquí»,
// que es la primera de «Hoy por aquí» y lleva a donde dice.
//
//   node herramientas/originalidad/pruebas/hilos.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const TIERRAS = require('../../portal/src/datos/tierras-y-hilos.json');
const { hilos: HILOS } = require('../../trenza/datos/hilos.json');
const { abre, captura, corre, sinDesborde } = require('../../tesoros/pruebas/escenario.cjs');

const paginaDe = (tierra) => (tierra === 'isla' ? 'isla.html' : `ciudad-${tierra}.html`);
const delHilo = (hilo) => Object.keys(TIERRAS).filter((tierra) => TIERRAS[tierra].hilo === hilo);

async function enElMapaDelMundo(navegador, pantalla) {
  const { pagina, errores, cierra } = await abre(navegador, 'mapa.html', pantalla);
  for (const hilo of Object.keys(HILOS)) {
    const suyas = pagina.locator(`#${hilo} .tierra`);
    assert.deepEqual(await suyas.evaluateAll((tarjetas) => tarjetas.map((tarjeta) => tarjeta.getAttribute('href'))), delHilo(hilo).map(paginaDe));
    assert.deepEqual(await suyas.locator('.solo-aqui').allTextContents(), delHilo(hilo).map((tierra) => `Solo aquí: ${TIERRAS[tierra].soloAqui.que}`));
  }
  await sinDesborde(pagina, 'el mapa del mundo');
  await captura(pagina, `mapa-${pantalla}`);
  await cierra();
  return errores;
}

/** El distintivo se lee completo, debajo del nombre de la tierra y sin tocar los dibujos de los lados. */
const elDistintivo = (pagina) => pagina.evaluate(() => {
  const caja = (selector) => document.querySelector(selector).getBoundingClientRect();
  const distintivo = document.querySelector('.del-hilo'), suya = distintivo.getBoundingClientRect(), titulo = caja('main h1'), escudo = caja('main .escudo');
  return {
    dice: distintivo.textContent, hilo: distintivo.dataset.hilo, debajo: suya.top >= titulo.bottom - 1, cabe: distintivo.scrollWidth <= Math.ceil(suya.width),
    tocaElEscudo: suya.right > escudo.left && suya.bottom > escudo.top && suya.top < escudo.bottom,
  };
});

async function enCadaTierra(navegador, pantalla) {
  const fallas = [];
  for (const [tierra, { hilo, soloAqui }] of Object.entries(TIERRAS)) {
    const { pagina, errores, cierra } = await abre(navegador, paginaDe(tierra), pantalla);
    assert.deepEqual(await elDistintivo(pagina), { dice: HILOS[hilo].nombre, hilo, debajo: true, cabe: true, tocaElEscudo: false }, tierra);
    const tarjeta = pagina.locator('.por-aqui [data-cual]').first();
    assert.equal(await tarjeta.getAttribute('data-cual'), 'solo-aqui', tierra);
    assert.ok((await tarjeta.textContent()).includes(soloAqui.que), tierra);
    await sinDesborde(pagina, tierra);
    await captura(pagina, `${tierra}-${pantalla}`);
    await tarjeta.locator('a.btn').click();
    await pagina.waitForURL((direccion) => direccion.href.endsWith('/' + soloAqui.enlace), { timeout: 15000 });
    await cierra();
    fallas.push(...errores);
  }
  return fallas;
}

corre('tres hilos, nueve tierras', async (navegador, pantalla) =>
  (await Promise.all([enElMapaDelMundo, enCadaTierra].map((parte) => parte(navegador, pantalla)))).flat());
