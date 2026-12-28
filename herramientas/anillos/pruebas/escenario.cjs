// Lo que comparten las pruebas de navegador de los Anillos: la cuenta de prueba con lo que ya averiguó, el reloj de
// Mitopía adelantado para que haya abierto lo que falta, y los datos tal como los publica el sitio. Abrir páginas,
// capturas y revisiones son las de los tesoros.
//
// Las pruebas se corren una por una:  node herramientas/anillos/pruebas/<prueba>.cjs [--capturas <carpeta>] [--pantalla computadora|celular]
const fs = require('node:fs');
const path = require('node:path');
const tesoros = require('../../tesoros/pruebas/escenario.cjs');
const { abrePagina, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const lee = (nombre) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'datos', `${nombre}.json`), 'utf8'));
const CAPITULOS = lee('misterios'), LEYENDAS = lee('leyendas'), PAQUETES = lee('rumores');
const CUANDO_TODO_ABRIO = 120;               // días de hoy en adelante: para entonces ya abrió toda la agenda
const AYER = '2026-01-01';

/** Adelanta el reloj del navegador esos días. Corre en cada página antes que el código del sitio. */
const adelanta = (dias) => ({
  content: `(() => {
    const DeVerdad = Date, mas = ${dias} * 86400000;
    window.Date = class extends DeVerdad {
      constructor(...partes) { if (partes.length) super(...partes); else super(DeVerdad.now() + mas); }
      static now() { return DeVerdad.now() + mas; }
    };
  })();`,
});

/** Lo guardado con esos capítulos resueltos, con sus huellas y lo que traían escrito. */
function conCapitulos(...ids) {
  const mio = { pistas: {}, resueltos: {}, escritos: {}, respuesta: 0 };
  for (const capitulo of CAPITULOS.filter(({ id }) => ids.includes(id))) {
    mio.resueltos[capitulo.id] = AYER;
    if (capitulo.inscripcion) mio.escritos[capitulo.id] = AYER;
    for (const pista of capitulo.pistas) mio.pistas[`${capitulo.id}.${pista.id}`] = AYER;
  }
  return mio;
}

/** Las preferencias del sitio ({ noche: 'si' }…), puestas antes de que se pinte la página. */
const conPreferencias = (preferencias) => ({
  content: `if (location.protocol === 'https:') localStorage.setItem('mitopia_pref', JSON.stringify({ ...JSON.parse(localStorage.getItem('mitopia_pref') || '{}'), ...${JSON.stringify(preferencias)} }));`,
});

/** Una página que recuerda en dónde está el sitio, para que `va` pueda salir de él y volver a entrar. */
function conSuSitio(abierta) {
  abierta.pagina.__sitio = abierta.pagina.url();
  return abierta;
}

/** Abre una página con la cuenta de prueba, `anillos` como lo que ya averiguó y el reloj adelantado `dias`. */
const abre = async (navegador, ruta, pantalla, { anillos = {}, dias = 0, preferencias = {} } = {}) => conSuSitio(await tesoros.abre(navegador, ruta, pantalla, {
  prepara: (partida, dato) => { partida.clasico.anillos = dato; }, dato: anillos, antes: [adelanta(dias), conPreferencias(preferencias)],
}));

/** Abre una página sin cuenta. */
const abreDeVisita = async (navegador, ruta, pantalla, dias) => conSuSitio(await abrePagina(navegador, ruta, {
  ...tesoros.PANTALLAS[pantalla], estado: null, antes: [adelanta(dias)],
}));

/** Va a otra página con la misma cuenta y espera lo que ahí ponen los Anillos. */
async function va(pagina, ruta, selector) {
  await pagina.goto('about:blank');           // cambiar solo la pestaña (#rumores) no volvería a cargar la página
  await pagina.goto(new URL(ruta, pagina.__sitio).href);
  await apartaLosAvisos(pagina);
  await pagina.waitForSelector(selector);
}

const misAnillos = async (pagina) => (await tesoros.partida(pagina)).clasico.anillos;

/** Los Mitopuntos que se han ganado, sin los que regala el portal al subir de nivel (2,000 por el número del nivel). */
async function mitopuntos(pagina) {
  const { coins, level } = await tesoros.partida(pagina);
  return coins - 1000 * level * (level + 1);
}

/** Deja algo a media pantalla, lejos de las barras de arriba y de abajo. */
const alCentro = (pagina, selector) => pagina.locator(selector).evaluate((cosa) => cosa.scrollIntoView({ block: 'center' }));

module.exports = {
  ...tesoros, CAPITULOS, LEYENDAS, PAQUETES, CUANDO_TODO_ABRIO, abre, abreDeVisita, alCentro, conCapitulos, misAnillos, mitopuntos, va,
};
