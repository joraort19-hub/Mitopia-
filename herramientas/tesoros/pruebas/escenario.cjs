// Lo que comparten las pruebas de navegador de los tesoros: la cuenta de prueba con una colección de objetos, cómo
// cambiar su partida antes de abrir una página y cómo revisar que una página quedó bien puesta.
//
// Las pruebas se corren una por una:  node herramientas/tesoros/pruebas/<prueba>.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { abreNavegador, abrePagina, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

// Una pieza de cada familia, con tres legendarias (capa_estelar, mago y o24_diadema_de_estrellas).
const COLECCION = ['hada', 'murcielago', 'r_cohete_escarcha', 'o24_brujula_dorada', 'e24_peluche_oso', 'o24_reloj_de_bolsillo',
  'o24_linterna_de_laton', 'capa_estelar', 'escudo', 'o24_campanilla', 'o24_regadera', 'mago', 'o24_diadema_de_estrellas'];

const PANTALLAS = {
  computadora: { ancho: 1100, alto: 900, celular: false },
  celular: { ancho: 390, alto: 780, celular: true },
};

const argumento = (nombre) => {
  const lugar = process.argv.indexOf(nombre);
  return lugar > 0 ? process.argv[lugar + 1] : '';
};
const CAPTURAS = argumento('--capturas'), SOLO = argumento('--pantalla');

/** Cambia la partida guardada de la cuenta de prueba: `cambia(partida, dato)` corre en el navegador. */
function cambiaLaPartida(pagina, cambia, dato) {
  return pagina.evaluate(([fuente, elDato]) => {
    const cuenta = localStorage.getItem('mitopia_sesion'), partida = window.MITOPIA_CLASICA.lee(cuenta);
    new Function('partida', 'dato', `(${fuente})(partida, dato)`)(partida, elDato);
    window.MITOPIA_CLASICA.escribe(cuenta, partida);
  }, [cambia.toString(), dato]);
}

/** La partida guardada, tal como quedó. */
const partida = (pagina) => pagina.evaluate(() => window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')));

/** Espera a que los módulos de los tesoros que esa página pide estén en marcha. */
const esperaLosTesoros = (pagina, modulo) => pagina.waitForFunction(
  (nombre) => window.MITOPIA_TESOROS && (window.MITOPIA_TESOROS.enMarcha || []).includes(nombre), modulo, { timeout: 15000 });

/**
 * Abre una página con la cuenta de prueba y su colección. `prepara(partida, dato)` deja la partida como la prueba la
 * necesita antes de abrir la página; con `conAvisos` no se cierran las tarjetas de aviso que salgan al abrirla;
 * `antes` es una función que corre en cada página antes que el código del sitio.
 * Devuelve { pagina, errores, cierra }.
 */
async function abre(navegador, ruta, pantalla, { prepara = null, dato = null, modulo = '', conAvisos = false, antes = null } = {}) {
  const abierta = await abrePagina(navegador, 'ayuda.html', { ...PANTALLAS[pantalla], estado: cuentaDePrueba(), densidad: CAPTURAS ? 2 : 1, antes });
  await cambiaLaPartida(abierta.pagina, (laPartida, coleccion) => {
    laPartida.owned = coleccion.slice();
    laPartida.coins = 50000;
  }, COLECCION);
  if (prepara) await cambiaLaPartida(abierta.pagina, prepara, dato);
  await abierta.pagina.goto(new URL(ruta, abierta.pagina.url()).href);
  if (modulo) await esperaLosTesoros(abierta.pagina, modulo);
  if (!conAvisos) await apartaLosAvisos(abierta.pagina);
  return abierta;
}

/** Guarda una captura si la prueba se corrió con --capturas. */
async function captura(pagina, nombre, { completa = true } = {}) {
  if (!CAPTURAS) return;
  fs.mkdirSync(CAPTURAS, { recursive: true });
  await pagina.screenshot({ path: path.join(CAPTURAS, `${nombre}.png`), fullPage: completa });
}

/** Nada se sale de la pantalla a lo ancho (la página no se puede arrastrar de lado). */
async function sinDesborde(pagina, donde) {
  const sobra = await pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(sobra <= 1, `${donde}: la página se sale ${sobra} px a lo ancho`);
}

/** Lo que se toca con el dedo mide al menos 40 px en el celular. */
async function botonesAlDedo(pagina, selector, donde) {
  const chicos = await pagina.$$eval(selector, (botones) => botones.filter((boton) => boton.offsetParent).map((boton) => {
    const caja = boton.getBoundingClientRect();
    return { texto: (boton.textContent || boton.getAttribute('aria-label') || '').trim().slice(0, 30), ancho: Math.round(caja.width), alto: Math.round(caja.height) };
  }).filter((boton) => boton.ancho < 40 || boton.alto < 40));
  assert.deepEqual(chicos, [], `${donde}: hay botones de menos de 40 px`);
}

/** Corre la prueba en computadora y en celular y dice cómo le fue. */
async function corre(nombre, prueba) {
  const navegador = await abreNavegador();
  let fallas = 0;
  for (const pantalla of Object.keys(PANTALLAS).filter((una) => !SOLO || una === SOLO)) {
    try {
      const errores = await prueba(navegador, pantalla);
      assert.deepEqual(errores, [], `${pantalla}: la página dejó errores en la consola`);
      console.log(`✓ ${nombre} · ${pantalla}`);
    } catch (error) {
      fallas++;
      console.error(`✗ ${nombre} · ${pantalla}\n${error.stack || error}`);
    }
  }
  await navegador.close();
  process.exitCode = fallas ? 1 : 0;
}

module.exports = { COLECCION, abre, cambiaLaPartida, partida, esperaLosTesoros, captura, sinDesborde, botonesAlDedo, corre };
