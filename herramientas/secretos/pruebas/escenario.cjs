// Lo que comparten las pruebas de navegador de los secretos: la cuenta de prueba con lo que la prueba necesite ya
// encontrado, y cómo tocar un punto de la ilustración. Abrir páginas, capturas y revisiones son las de los tesoros.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const tesoros = require('../../tesoros/pruebas/escenario.cjs');
const { apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const DATOS = path.join(__dirname, '..', 'datos');
const lee = (nombre) => JSON.parse(fs.readFileSync(path.join(DATOS, nombre), 'utf8'));

const TIERRAS = lee('tierras.json');
const HISTORIAS = {};                        // cada lugar con su historia y su tierra
for (const tierra of Object.keys(TIERRAS)) {
  for (const [clave, historia] of Object.entries(lee(`historias/${tierra}.json`))) HISTORIAS[clave] = { ...historia, tierra };
}
const lugaresDe = (tierra) => Object.keys(HISTORIAS).filter((clave) => HISTORIAS[clave].tierra === tierra);
const AYER = '2026-01-01';

/** Lo guardado con todos los secretos de esas tierras encontrados, menos los de `faltan`. */
function conTierras(tierras, faltan = []) {
  const hallados = {}, tesoros = {};
  for (const tierra of tierras) {
    const suyos = lugaresDe(tierra);
    for (const clave of suyos) if (!faltan.includes(clave)) hallados[clave] = AYER;
    if (!suyos.some((clave) => faltan.includes(clave))) tesoros[tierra] = AYER;
  }
  return { hallados, tesoros };
}

/** Abre una página con la cuenta de prueba y `secretos` como lo que ya encontró. */
const abre = (navegador, ruta, pantalla, secretos = {}) => tesoros.abre(navegador, ruta, pantalla, {
  prepara: (partida, dato) => { partida.clasico.secretos = dato; }, dato: secretos,
});

/** Va a otra página con la misma cuenta y espera lo que ahí pintan los secretos. */
async function va(pagina, ruta, selector) {
  await pagina.goto(new URL(ruta, pagina.url()).href);
  await apartaLosAvisos(pagina);
  await pagina.waitForSelector(selector);
}

/** Toca la ilustración en un punto (en % de su ancho y de su alto), trayéndolo antes a la vista si no cabe. */
async function toca(pagina, punto) {
  await pagina.evaluate(({ x }) => {
    const ventana = document.querySelector('.sc-ventana'), escena = document.querySelector('.sc-escena');
    ventana.scrollTo({ left: x / 100 * escena.offsetWidth - ventana.clientWidth / 2, behavior: 'instant' });
  }, punto);
  const caja = await pagina.locator('.sc-escena').boundingBox();
  await pagina.mouse.click(caja.x + punto.x / 100 * caja.width, caja.y + punto.y / 100 * caja.height);
}

const dice = (pagina) => pagina.locator('.sc-dice').textContent();
const hoja = (pagina) => pagina.locator('.sc-texto').textContent();
const misSecretos = async (pagina) => (await tesoros.partida(pagina)).clasico.secretos;

/** Nada del mirador se sale de su lugar: la escena conserva su forma y la hoja se lee completa. */
async function miradorBienPuesto(pagina, donde) {
  const medidas = await pagina.evaluate(() => {
    const caja = (selector) => document.querySelector(selector).getBoundingClientRect().toJSON();
    const texto = document.querySelector('.sc-hoja');
    return { marco: caja('.sc-mirador'), ventana: caja('.sc-ventana'), escena: caja('.sc-escena'), hoja: caja('.sc-hoja'), cierra: caja('.sc-cierra'), sobra: texto.scrollWidth - texto.clientWidth, ancho: innerWidth, alto: innerHeight };
  });
  const { marco, ventana, escena, hoja: laHoja, cierra } = medidas;
  assert.ok(marco.left >= 0 && marco.right <= medidas.ancho + 0.5 && marco.bottom <= medidas.alto + 0.5, `${donde}: el mirador cabe en la pantalla`);
  assert.ok(Math.abs(escena.width / escena.height - 16 / 9) < 0.02, `${donde}: la ilustración no se deforma (${escena.width} × ${escena.height})`);
  assert.ok(ventana.height >= 150, `${donde}: la ilustración se ve (${ventana.height} px de alto)`);
  assert.ok(laHoja.height >= 90 && laHoja.bottom <= medidas.alto + 0.5, `${donde}: la hoja se puede leer`);
  assert.ok(medidas.sobra <= 1, `${donde}: la hoja se sale ${medidas.sobra} px a lo ancho`);
  assert.ok(cierra.width >= 40 && cierra.height >= 40, `${donde}: el botón de cerrar se puede tocar`);
}

module.exports = { ...tesoros, TIERRAS, HISTORIAS, lugaresDe, conTierras, abre, va, toca, dice, hoja, misSecretos, miradorBienPuesto };
