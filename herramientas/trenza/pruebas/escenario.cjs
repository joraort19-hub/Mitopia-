// Lo que comparten las pruebas de navegador de la Trenza: el día en que se corren, la cuenta con sus objetos y lo que se espera de
// una partida. Lo demás viene de las pruebas de los tesoros.
const { enElDia } = require('../../juegos3d/prueba/arnes.cjs');
const { abre: abreConCuenta, argumento, captura, corre, partida, sinDesborde, botonesAlDedo } = require('../../tesoros/pruebas/escenario.cjs');

const HOY = '2026-12-30';
const HILOS = ['raiz', 'chispa', 'engrane'];
const DEL_SITIO = '../../../trenza/';

/** Lo que publica el paso «modulos»: { NUDOS, … } del índice, las reglas y lo que cambia cada día. */
async function laTrenza() {
  const [indice, dia, reglas] = await Promise.all(['indice', 'dia', 'reglas'].map((modulo) => import(`${DEL_SITIO}${modulo}.js`)));
  return { ...indice, dia, reglas };
}

const historiaDe = async (id) => (await import(`${DEL_SITIO}nudos/${id}.js`)).default;

/** Una Trenza guardada con esos nudos apretados. */
const conApretados = (nudos) => ({
  versiones: Object.fromEntries(nudos.map(({ id }) => [id, 'rce'])), nudos: Object.fromEntries(nudos.map(({ id }) => [id, '2026-12-29'])),
});

/** Abre una página del sitio el día de la prueba. `objetos` son los que tiene la cuenta y `trenza`, lo que ya lleva guardado. */
const abre = (navegador, ruta, pantalla, { objetos = [], trenza = null, coins = 50000 } = {}) => abreConCuenta(navegador, ruta, pantalla, {
  antes: enElDia(`${HOY}T12:00:00`), dato: { objetos, trenza, coins },
  prepara: (laPartida, dato) => {
    laPartida.owned = dato.objetos;
    laPartida.coins = dato.coins;
    if (dato.trenza) laPartida.clasico.trenza = dato.trenza;
  },
});

/** Contesta las tres preguntas de un nudo que ya está abierto en la página. */
async function contesta(pagina, preguntas) {
  for (const [cual, [, hilo]] of preguntas.entries()) await pagina.click(`[data-pregunta="${cual}"] [data-es="${hilo}"]`);
}

module.exports = { HOY, HILOS, abre, argumento, botonesAlDedo, captura, conApretados, contesta, corre, historiaDe, laTrenza, partida, sinDesborde };
