// Prueba de la regla propia de los 17 juegos que salen de un molde: cada uno se juega con su bot hasta que su regla
// actúa (lo que el juego anota con `J.anotaRegla`) y se revisa que no haya errores ni se pase de llamadas de dibujo.
//
//   node reglas.cjs [juego,juego…] [--compilado <carpeta>] [--dur 60] [--intentos 2] [--webgpu]
//
// Una regla que depende del azar (una tercia, una constelación) puede no salir en una partida: por eso hay intentos.
const { abreNavegador, abreJuego, juegaElBot } = require('./arnes.cjs');

/**
 * Qué anota cada juego cuando su regla actúa. Algunas piden algo que el bot no hace solo:
 *   quieto: segundos sin jugar al principio (para que una calaverita se escape o le dé tiempo de soplar al viento);
 *   alAire: de vez en cuando, un toque donde no hay nada (la linterna que se deja puesta).
 */
const REGLAS = require('./reglas-de-molde.json').juegos;

const LLAMADAS_MAXIMAS = 100;      // el mismo presupuesto por cuadro que en juegos.cjs
const ANCHO = 480, ALTO = 360;
const RINCON = { x: 14, y: ALTO - 14 };   // donde se toca «al aire»: una orilla de la pantalla
const CADA_CUANTO_AL_AIRE = 3000;         // milisegundos
const SIGUE_TRAS_LA_REGLA = 2000;         // milisegundos que se sigue jugando con la regla ya en marcha

function opcion(nombre, porOmision) {
  const i = process.argv.indexOf('--' + nombre);
  return i > 0 ? process.argv[i + 1] : porOmision;
}

const ESTADO_DE_LA_PARTIDA = () => ({
  fin: !!window.__mj.fin, error: window.__mj.error || window.__mj.errorJs, llamadas: window.__mj.medidas().llamadas,
  reglas: window.__mj.J ? { ...window.__mj.J.reglas } : {},
});

/** Juega una partida hasta que la regla actúa (y un poco más) o hasta que termina. */
async function juegaHastaQueActue(pagina, regla, segundosMaximos) {
  const inicio = Date.now(), limite = inicio + segundosMaximos * 1000;
  let proximoAlAire = inicio + CADA_CUANTO_AL_AIRE, hasta = null, visto = { reglas: {}, llamadas: 0 };
  try {
    while (Date.now() < (hasta || limite)) {
      if (regla.alAire && Date.now() >= proximoAlAire) {
        await pagina.mouse.click(RINCON.x, RINCON.y);
        proximoAlAire += CADA_CUANTO_AL_AIRE;
      } else if (Date.now() - inicio >= (regla.quieto || 0) * 1000) await juegaElBot(pagina);
      const estado = await pagina.evaluate(ESTADO_DE_LA_PARTIDA);
      visto = { reglas: estado.reglas, llamadas: Math.max(visto.llamadas, estado.llamadas) };
      if (estado.error) return { ...visto, error: estado.error };
      if (estado.fin) return visto;
      if (!hasta && regla.espera.every((que) => estado.reglas[que] > 0)) hasta = Date.now() + SIGUE_TRAS_LA_REGLA;
      await pagina.waitForTimeout(90);
    }
    return hasta ? visto : { ...visto, error: 'la partida no terminó a tiempo' };
  } finally {
    await pagina.mouse.up();
  }
}

async function prueba(navegador, juego, { compilado, dur, webgpu, intentos }) {
  const regla = REGLAS[juego];
  if (!regla) return { juego, bien: false, fallas: ['este juego no tiene regla de molde que probar'] };
  const fallas = [], vistas = [];
  for (let intento = 1; intento <= intentos; intento++) {
    const { pagina, errores, cierra } = await abreJuego(navegador, { juego, compilado, ancho: ANCHO, alto: ALTO, parametros: `demo&rapido&mudo&${webgpu ? '' : 'gl&'}calidad=alta&dur=${dur}` });
    try {
      const partida = await juegaHastaQueActue(pagina, regla, dur * 4 + 40);
      vistas.push(partida.reglas);
      if (partida.error) fallas.push(`intento ${intento}: ${partida.error}`);
      if (partida.llamadas > LLAMADAS_MAXIMAS) fallas.push(`intento ${intento}: ${partida.llamadas} llamadas de dibujo (máximo ${LLAMADAS_MAXIMAS})`);
      if (errores.length) fallas.push(`intento ${intento}, consola: ` + errores.slice(0, 3).join(' | '));
      if (fallas.length || regla.espera.every((que) => partida.reglas[que] > 0)) return { juego, bien: !fallas.length, intentos: intento, reglas: partida.reglas, llamadas: partida.llamadas, fallas };
    } catch (error) {
      return { juego, bien: false, fallas: [...fallas, String(error).slice(0, 300), ...errores.slice(0, 3)] };
    } finally {
      await cierra();
    }
  }
  return { juego, bien: false, fallas: [`la regla no actuó en ${intentos} partidas; se esperaba ${regla.espera.join(' y ')} y se vio ${JSON.stringify(vistas)}`] };
}

(async () => {
  const pedidos = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : Object.keys(REGLAS);
  const opciones = { compilado: opcion('compilado', null), dur: Number(opcion('dur', 60)), intentos: Number(opcion('intentos', 2)), webgpu: process.argv.includes('--webgpu') };
  const navegador = await abreNavegador(opciones);
  let mal = 0;
  for (const juego of pedidos) {
    const resultado = await prueba(navegador, juego, opciones);
    if (!resultado.bien) mal++;
    console.log((resultado.bien ? 'OK  ' : 'MAL ') + JSON.stringify(resultado));
  }
  await navegador.close();
  console.log(mal ? `${mal} de ${pedidos.length} reglas con fallas` : `Las ${pedidos.length} reglas actuaron`);
  process.exit(mal ? 1 : 0);
})();
