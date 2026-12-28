// Lo que comparten las pruebas de navegador de los tesoros: la cuenta de prueba con una colección de objetos, cómo
// cambiar su partida antes de abrir una página y cómo revisar que una página quedó bien puesta.
//
// Las pruebas se corren una por una:  node herramientas/tesoros/pruebas/<prueba>.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { abreNavegador, abrePagina, soloGuardaLaPrueba, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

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

/** Las claves de todos los objetos de colección que hay en el catálogo del sitio. */
function idsDelCatalogo() {
  const raiz = path.resolve(__dirname, '../../..'), guion = fs.readdirSync(raiz).find((nombre) => /^datos-obj\.\w+\.js$/.test(nombre));
  const ids = [];
  new Function('MDAT', fs.readFileSync(path.join(raiz, guion), 'utf8'))({ mete: (_, filas) => { ids.push(...filas.map(([id]) => id)); } });
  return ids;
}
const cuantasPiezas = () => idsDelCatalogo().length;

/** La partida guardada, tal como quedó. */
const partida = (pagina) => pagina.evaluate(() => window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')));

/**
 * Corre en cada página antes que el código del sitio. El sitio guarda el contenido invisible mientras se arma (la
 * clase «cargando245») y lo muestra de golpe: aquí se anota qué módulos de los tesoros estaban ya en marcha en ese
 * momento, en `window.__alMostrarse`.
 */
function anotaComoSeMuestra() {
  let seArmaba = false;
  // A esta hora el documento todavía no tiene su raíz: se vigila el documento entero y se mira solo la raíz.
  new MutationObserver((cambios, vigia) => {
    const raiz = document.documentElement;
    if (!cambios.some((cambio) => cambio.target === raiz)) return;
    if (raiz.classList.contains('cargando245')) { seArmaba = true; return; }
    if (!seArmaba) return;
    vigia.disconnect();
    window.__alMostrarse = ((window.MITOPIA_TESOROS || {}).enMarcha || []).slice();
  }).observe(document, { attributes: true, attributeFilter: ['class'], subtree: true });
}

/**
 * Espera a que la página recién abierta se muestre, con ese módulo de los tesoros ya en marcha. Falla si se mostró
 * antes de que el módulo pintara: su parte llegaría empujando lo que ya se estaba viendo.
 */
async function esperaLosTesoros(pagina, modulo) {
  await pagina.waitForFunction(([nombre]) => Array.isArray(window.__alMostrarse) &&
    (!nombre || ((window.MITOPIA_TESOROS || {}).enMarcha || []).includes(nombre)), [modulo], { timeout: 15000 });
  if (!modulo) return;
  const enMarcha = await pagina.evaluate(() => window.__alMostrarse);
  assert.ok(enMarcha.includes(modulo), `la página se mostró antes de que «${modulo}» pintara su parte (estaban: ${enMarcha.join(', ') || 'ninguno'})`);
}

/**
 * Abre una página con la cuenta de prueba y su colección, y espera a que se muestre. `prepara(partida, dato)` deja
 * la partida como la prueba la necesita antes de abrir la página; `modulo` es el de los tesoros que pinta parte de
 * ella; con `conAvisos` no se cierran las tarjetas de aviso que salgan al abrirla; `antes` es una función que corre
 * en cada página antes que el código del sitio.
 * Devuelve { pagina, errores, cierra }.
 */
async function abre(navegador, ruta, pantalla, { prepara = null, dato = null, modulo = '', conAvisos = false, antes = null } = {}) {
  const abierta = await abrePagina(navegador, 'ayuda.html', {
    ...PANTALLAS[pantalla], estado: cuentaDePrueba(), densidad: CAPTURAS ? 2 : 1, antes: [anotaComoSeMuestra].concat(antes || []),
  });
  await soloGuardaLaPrueba(abierta.pagina);
  await cambiaLaPartida(abierta.pagina, (laPartida, coleccion) => {
    laPartida.owned = coleccion.slice();
    laPartida.coins = 50000;
  }, COLECCION);
  if (prepara) await cambiaLaPartida(abierta.pagina, prepara, dato);
  await abierta.pagina.goto(new URL(ruta, abierta.pagina.url()).href);
  await esperaLosTesoros(abierta.pagina, modulo);
  if (!conAvisos) await apartaLosAvisos(abierta.pagina);
  return abierta;
}

/**
 * Eso se ve entero y se puede tocar sin arrastrar la página: nada lo tapa (la cabecera pegada, la barra de abajo del
 * celular, la criatura que acompaña) y no queda fuera de la pantalla. Se mira arriba, en medio y abajo.
 */
async function aLaVista(pagina, selector, que) {
  const libre = await pagina.evaluate((elSelector) => {
    const nodo = document.querySelector(elSelector), caja = nodo.getBoundingClientRect();
    return [caja.top + 2, caja.top + caja.height / 2, caja.bottom - 2].map((y) => {
      const encima = document.elementFromPoint(caja.left + caja.width / 2, y);
      return !!encima && nodo.contains(encima);
    });
  }, selector);
  assert.ok(libre.every(Boolean), `${que} no se ve entero, o algo lo tapa (arriba, en medio, abajo: ${libre.join(', ')})`);
}

/** Guarda una captura si la prueba se corrió con --capturas: con las tarjetas y ventanas ya abiertas del todo. */
async function captura(pagina, nombre, { completa = true } = {}) {
  if (!CAPTURAS) return;
  fs.mkdirSync(CAPTURAS, { recursive: true });
  await pagina.screenshot({ path: path.join(CAPTURAS, `${nombre}.png`), fullPage: completa, animations: 'disabled' });
}

/** Nada se sale de la pantalla a lo ancho (la página no se puede arrastrar de lado). */
async function sinDesborde(pagina, donde) {
  const sobra = await pagina.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(sobra <= 1, `${donde}: la página se sale ${sobra} px a lo ancho`);
}

/**
 * Después de cobrar o pagar sin recargar la página, la cabecera sigue completa: los Mitopuntos nuevos en sus dos
 * lugares (la barra de hasta arriba solo se ve en computadora), el retrato de la criatura y el reloj andando.
 */
async function cabeceraAlDia(pagina, donde) {
  const mitopuntos = (await partida(pagina)).coins.toLocaleString('en-US');
  await pagina.waitForFunction((cuantos) => document.querySelector('#jugador a.pildora[href="banco.html"]').textContent === cuantos, mitopuntos, { timeout: 5000 });
  const cabecera = await pagina.evaluate(() => ({
    barra: document.querySelector('.enlaces a[href="banco.html"]').textContent,
    retrato: !!document.querySelector('#jugador .avatar img').dataset.listo2,
    titulo: !!document.querySelector('#jugador .titulo-j'),
    reloj: document.querySelector('#reloj').textContent,
  }));
  assert.equal(cabecera.barra, `Mitopuntos: ${mitopuntos} MP`, `${donde}: la barra de arriba se quedó con los Mitopuntos de antes`);
  assert.ok(cabecera.retrato && cabecera.titulo, `${donde}: la cabecera perdió el retrato o el título del jugador`);
  await pagina.waitForFunction((antes) => document.querySelector('#reloj').textContent !== antes, cabecera.reloj, { timeout: 5000 });
}

/** Lo que se toca con el dedo mide al menos 40 px en el celular, y su letrero cabe adentro. */
async function botonesAlDedo(pagina, selector, donde) {
  const chicos = await pagina.$$eval(selector, (botones) => botones.filter((boton) => boton.offsetParent).map((boton) => {
    const caja = boton.getBoundingClientRect();
    return { texto: (boton.textContent || boton.getAttribute('aria-label') || '').trim().slice(0, 30), ancho: Math.round(caja.width), alto: Math.round(caja.height) };
  }).filter((boton) => boton.ancho < 40 || boton.alto < 40));
  assert.deepEqual(chicos, [], `${donde}: hay botones de menos de 40 px`);
  const apretados = await pagina.$$eval(selector, (botones) => botones.filter((boton) => boton.offsetParent && boton.textContent.trim() && boton.scrollWidth > boton.clientWidth + 1).map((boton) => boton.textContent.trim().slice(0, 30)));
  assert.deepEqual(apretados, [], `${donde}: hay letreros que no caben en su botón`);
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

module.exports = { COLECCION, PANTALLAS, argumento, abre, cambiaLaPartida, partida, idsDelCatalogo, cuantasPiezas, esperaLosTesoros, captura, sinDesborde, botonesAlDedo, aLaVista, cabeceraAlDia, corre };
