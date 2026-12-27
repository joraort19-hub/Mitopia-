// Prueba de sonido: cada juego se abre con el sonido encendido (las demás pruebas los abren mudos) y se revisa que
//   · toque el tema de su tierra, la misma que le da el portal, y que el tema avance,
//   · los tres juegos de ritmo no lleven tema de fondo: su música es el juego,
//   · de verdad salga sonido a las bocinas, sin llegar nunca al tope (ahí el sonido se rompe),
//   · no haya errores.
//
//   node sonido.cjs [juego,juego…] [--compilado <carpeta>]
const fs = require('fs');
const path = require('path');
const { SITIO, JUEGOS, SIN_BOT, abreNavegador, abreJuego, juegaElBot, ponElOido, escucha } = require('./arnes.cjs');

const SIN_TEMA = ['coco', 'coro', 'ritmo'];
const CON_SONIDO = 'demo&rapido&gl';
const ANCHO = 800, ALTO = 600;
const SE_OYE = 0.004, TOPE = 0.98;       // pico de la onda que sale a las bocinas
const PARA_AVANZAR = 1500;               // milisegundos: en ese rato cualquier tema cambia de paso
const DE_ESCUCHA = 3000;
const DE_ESCUCHA_SIN_TEMA = 8000;        // en un juego de ritmo el sonido llega con las primeras notas
const ESPERA_AL_BOT = 6000;
const ENTRE_JUGADAS = 90;

function opcion(nombre, porOmision) {
  const i = process.argv.indexOf('--' + nombre);
  return i > 0 ? process.argv[i + 1] : porOmision;
}

/** La tierra de cada juego según el portal: la tabla con la que pinta la página del juego. */
function tierrasSegunElPortal() {
  const tabla = fs.readFileSync(path.join(SITIO, 'portal.js'), 'utf8').match(/var JT=(\{[^}]*\})/);
  if (!tabla) throw new Error('portal.js ya no trae la tabla de la tierra de cada juego (JT)');
  return new Function('return ' + tabla[1])();
}

const SUENA = () => window.__mj.J.m.son.sonando;

/**
 * El primer gesto del jugador: los navegadores no dejan sonar antes. Lo da el bot, para que sea una jugada buena
 * (un toque a ciegas tira la Torre de gelatina y se acaba la partida).
 */
async function primerGesto(pagina) {
  for (const hasta = Date.now() + ESPERA_AL_BOT; Date.now() < hasta; await pagina.waitForTimeout(ENTRE_JUGADAS)) {
    const jugada = await juegaElBot(pagina);
    if (jugada === SIN_BOT) break;
    if (jugada && !jugada.sube) return;
  }
  await pagina.mouse.click(ANCHO / 2, ALTO / 2);
}

async function prueba(navegador, juego, tierra, compilado) {
  const fallas = [];
  const medido = {};
  const { pagina, errores, cierra } = await abreJuego(navegador, { juego, compilado, ancho: ANCHO, alto: ALTO, parametros: CON_SONIDO, antes: ponElOido });
  try {
    await primerGesto(pagina);
    const alEmpezar = await pagina.evaluate(SUENA);
    if (SIN_TEMA.includes(juego)) {
      if (alEmpezar) fallas.push('es un juego de ritmo y trae tema de fondo: ' + JSON.stringify(alEmpezar));
    } else if (!alEmpezar || alEmpezar.tierra !== tierra) {
      fallas.push(`debía tocar el tema de «${tierra}» y toca ${JSON.stringify(alEmpezar)}`);
    } else {
      medido.tema = await escucha(pagina, PARA_AVANZAR);
      const despues = await pagina.evaluate(SUENA);
      if (!despues || despues.paso === alEmpezar.paso) fallas.push('el tema no avanza: sigue en el paso ' + alEmpezar.paso);
      if (medido.tema < SE_OYE) fallas.push('el tema no sale a las bocinas (pico ' + medido.tema.toFixed(4) + ')');
    }
    // Con el bot jugando suenan también los efectos: es cuando más fuerte se oye.
    let hayBot = true;
    medido.jugando = await escucha(pagina, SIN_TEMA.includes(juego) ? DE_ESCUCHA_SIN_TEMA : DE_ESCUCHA, async () => {
      if (hayBot && (await juegaElBot(pagina)) === SIN_BOT) hayBot = false;
      await pagina.waitForTimeout(ENTRE_JUGADAS);
    });
    if (medido.jugando < SE_OYE) fallas.push('jugando no se oye nada (pico ' + medido.jugando.toFixed(4) + ')');
    const masFuerte = Math.max(medido.jugando, medido.tema || 0);
    if (masFuerte > TOPE) fallas.push('el sonido llega al tope y se rompe (pico ' + masFuerte.toFixed(3) + ')');
    if (errores.length) fallas.push('consola: ' + errores.slice(0, 3).join(' | '));
  } catch (error) {
    fallas.push(String(error).slice(0, 300));
  } finally {
    await pagina.mouse.up();
    await cierra();
  }
  const picos = Object.fromEntries(Object.entries(medido).map(([cuando, pico]) => [cuando, Math.round(pico * 1000) / 1000]));
  return { juego, tierra: SIN_TEMA.includes(juego) ? 'sin tema' : tierra, bien: !fallas.length, picos, fallas };
}

(async () => {
  const pedidos = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : JUEGOS;
  const tierras = tierrasSegunElPortal(), compilado = opcion('compilado', null);
  const navegador = await abreNavegador();
  let mal = 0;
  for (const juego of pedidos) {
    const resultado = await prueba(navegador, juego, tierras[juego], compilado);
    if (!resultado.bien) mal++;
    console.log((resultado.bien ? 'OK  ' : 'MAL ') + JSON.stringify(resultado));
  }
  await navegador.close();
  const suenan = pedidos.length === 1 ? 'El juego suena' : `Los ${pedidos.length} juegos suenan`;
  console.log(mal ? `Con fallas de sonido: ${mal} de ${pedidos.length}` : `${suenan} como deben`);
  process.exit(mal ? 1 : 0);
})();
