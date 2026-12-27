// Prueba del Gran Tablero, con el juego suelto (sin portal). Revisa que
//   · una partida completa (dados automáticos, animaciones rápidas) llegue a la meta sin errores, el cofre dé uno de
//     sus cinco premios, las cuentas cuadren y ningún cuadro pase del presupuesto de llamadas de dibujo;
//   · «Jugar otra vez» juegue otra partida completa sin recargar la página ni dejar memoria de la anterior;
//   · sobre la tarjeta final no quede nada del tablero;
//   · la pausa detenga la partida a medio camino de una ficha, su menú quede encima de la tarjeta de una casilla y
//     «Continuar» siga la partida donde iba;
//   · en una computadora y en un celular de pie, el botón del dado se vea entero, no tape la tira de jugadores y
//     tire el dado al tocarlo.
//
//   node tablero.cjs [partidas] [--compilado <carpeta>]
const { abreNavegador, abrePagina, abreJuego } = require('./arnes.cjs');

const PREMIOS_DEL_COFRE = [10000, 20000, 50000, 80000, 100000];
const BOLSA_MAXIMA = 30000;
const LLAMADAS_MAXIMAS = 100;      // presupuesto por cuadro, el mismo de los demás juegos (juegos.cjs)
const HOLGURA_DE_MEMORIA = 6;      // geometrías o texturas de más que se toleran entre una partida y la siguiente
const ESPERA_DE_UNA_PARTIDA = 420000;
const ESPERA_DE_UN_PASO = 60000;
const CADA_CUANTO_SE_MIDE = 250;
const RATO_EN_PAUSA = 1500;        // un paso de ficha dura menos: si algo avanzara en pausa, se notaría
const SE_MOVIO = 0.02;             // unidades del mundo; por debajo, la ficha está quieta
const PANTALLAS = [
  { nombre: 'computadora', ancho: 800, alto: 600, celular: false },
  { nombre: 'celular de pie', ancho: 390, alto: 844, celular: true },
];

function opcion(nombre, porOmision) {
  const i = process.argv.indexOf('--' + nombre);
  return i > 0 ? process.argv[i + 1] : porOmision;
}

/** Cómo va la partida, visto desde la página. */
const COMO_VA = () => {
  const juego = window.__mj, medidas = juego.medidas ? juego.medidas() : {};
  const ficha = juego.J && juego.J.protagonista;
  return {
    estado: juego.estado, error: juego.error || juego.errorJs || null, fin: juego.fin, tablero: juego.tablero, turnos: juego.turnos,
    llamadas: medidas.llamadas || 0, geometrias: medidas.geometrias, texturas: medidas.texturas,
    ficha: ficha ? ficha.g.position.toArray() : null,
    turno: (document.querySelector('.tab-turno') || {}).textContent || '',
  };
};

const distancia = (una, otra) => Math.hypot(...una.map((valor, i) => valor - otra[i]));

/** Deja correr la partida hasta que termina. Devuelve cómo acabó y el máximo de llamadas de dibujo que se vio. */
async function hastaElFin(pagina) {
  const limite = Date.now() + ESPERA_DE_UNA_PARTIDA;
  let llamadas = 0;
  while (Date.now() < limite) {
    const va = await pagina.evaluate(COMO_VA);
    llamadas = Math.max(llamadas, va.llamadas);
    if (va.error || va.fin) return { ...va, llamadas };
    await pagina.waitForTimeout(CADA_CUANTO_SE_MIDE);
  }
  return { error: 'la partida no terminó a tiempo', llamadas };
}

/** Lo que tiene que cuadrar al final de una partida. */
function revisaElFinal(cual, final, fallas) {
  if (final.error) { fallas.push(`${cual}: ${final.error}`); return; }
  const cofre = final.tablero || {};
  if (!PREMIOS_DEL_COFRE.includes(cofre.premio)) fallas.push(`${cual}: premio del cofre fuera de la lista: ${cofre.premio}`);
  if (!(cofre.bolsa >= 0 && cofre.bolsa <= BOLSA_MAXIMA)) fallas.push(`${cual}: bolsa fuera de rango: ${cofre.bolsa}`);
  if (final.fin.mitopuntos !== cofre.premio + cofre.bolsa) fallas.push(`${cual}: los Mitopuntos (${final.fin.mitopuntos}) no son premio + bolsa`);
  if (final.llamadas > LLAMADAS_MAXIMAS) fallas.push(`${cual}: ${final.llamadas} llamadas de dibujo (máximo ${LLAMADAS_MAXIMAS})`);
}

/** Lo que quedó del tablero (tira, botón, tarjetas, cofre) al salir la tarjeta final, o que le tapa el botón. */
const SOBRE_LA_TARJETA_FINAL = () => {
  const quedan = [...document.querySelectorAll('.tab-pie,.evento,.tab-cofre')].map((elemento) => '.' + elemento.className.split(' ')[0]);
  const boton = document.querySelector('#otra').getBoundingClientRect();
  const encima = document.elementFromPoint(boton.left + boton.width / 2, boton.top + boton.height / 2);
  if (!encima || !encima.closest('#otra')) quedan.push(encima ? encima.tagName + '.' + encima.className : 'nada');
  return quedan;
};

/** Dos partidas seguidas sin tocar nada: la primera y «Jugar otra vez». */
async function dosPartidas(navegador, compilado) {
  const { pagina, errores, cierra } = await abrePagina(navegador, 'juegos3d/juego.html?j=tablero&demo&rapido&auto&mudo&gl&esp=pelusi', { compilado, ancho: 960, alto: 600 });
  const fallas = [];
  let primera = {}, segunda = {};
  try {
    await pagina.waitForFunction(() => window.__mj && window.__mj.medidas, null, { timeout: ESPERA_DE_UN_PASO });
    primera = await hastaElFin(pagina);
    revisaElFinal('primera partida', primera, fallas);
    await pagina.waitForSelector('#otra', { timeout: ESPERA_DE_UN_PASO });
    const sobra = await pagina.evaluate(SOBRE_LA_TARJETA_FINAL);
    if (sobra.length) fallas.push('sobre la tarjeta final queda: ' + sobra.join(', '));

    await pagina.evaluate(() => { window.__sinRecargar = true; });
    const antes = await pagina.evaluate(COMO_VA);
    await pagina.click('#otra');
    await pagina.waitForFunction(() => window.__mj && window.__mj.estado === 'jugando' && !window.__mj.fin, null, { timeout: ESPERA_DE_UN_PASO });
    if (!(await pagina.evaluate(() => window.__sinRecargar === true))) fallas.push('«Jugar otra vez» recargó la página');
    segunda = await hastaElFin(pagina);
    revisaElFinal('segunda partida', segunda, fallas);
    await pagina.waitForSelector('#otra', { timeout: ESPERA_DE_UN_PASO });
    const despues = await pagina.evaluate(COMO_VA);
    for (const clave of ['geometrias', 'texturas']) {
      if (despues[clave] > antes[clave] + HOLGURA_DE_MEMORIA) fallas.push(`${clave}: ${antes[clave]} tras la primera partida y ${despues[clave]} tras la segunda`);
    }
  } catch (error) {
    fallas.push(String(error).slice(0, 300));
  } finally {
    if (errores.length) fallas.push('consola: ' + errores.slice(0, 3).join(' | '));
    await cierra();
  }
  const resumen = ({ turnos, tablero, llamadas }) => ({ turnos, premio: tablero && tablero.premio, bolsa: tablero && tablero.bolsa, llamadas });
  return { bien: !fallas.length, partidas: [resumen(primera), resumen(segunda)], fallas };
}

/** Dónde quedan el botón del dado y la tira de jugadores, y si algo tapa el botón. El botón late: se mide en lo más grande. */
const EL_DADO = () => {
  const caja = (elemento) => { const { left, top, right, bottom } = elemento.getBoundingClientRect(); return { left, top, right, bottom }; };
  const boton = document.querySelector('.tab-dado'), tira = document.querySelector('.tab-quien');
  const [latido] = boton.getAnimations(), { duration: dura } = latido.effect.getTiming();
  const enLoMasGrande = latido.effect.getKeyframes().find((cuadro) => cuadro.computedOffset > 0 && cuadro.computedOffset < 1).computedOffset;
  latido.pause();
  latido.currentTime = dura * enLoMasGrande;
  const dado = caja(boton), fichas = caja(tira);
  const encima = document.elementFromPoint((dado.left + dado.right) / 2, (dado.top + dado.bottom) / 2);
  latido.play();
  return {
    dado, fichas, alcanzable: encima === boton,
    cabe: [dado, fichas].every((lugar) => lugar.left >= 0 && lugar.top >= 0 && lugar.right <= window.innerWidth && lugar.bottom <= window.innerHeight),
    seEnciman: dado.left < fichas.right && fichas.left < dado.right && dado.top < fichas.bottom && fichas.top < dado.bottom,
  };
};

/** En pausa, con la tarjeta de una casilla abierta (puesta como las pone interfaz.js), ¿se puede tocar «Continuar»? */
const SE_PUEDE_CONTINUAR = () => {
  const tarjeta = document.createElement('div'), boton = document.querySelector('#h-menu [data-accion=continuar]');
  tarjeta.className = 'evento breve';
  tarjeta.innerHTML = '<div class="tarjeta"><span class="ico">🎁</span><b>¡Tarjeta de prueba!</b><p>Tapa el centro de la pantalla.</p></div>';
  document.querySelector('#hud').appendChild(tarjeta);
  const { left, top, width, height } = boton.getBoundingClientRect(), encima = document.elementFromPoint(left + width / 2, top + height / 2);
  tarjeta.remove();
  return encima === boton;
};

/** Tira el dado con el botón, a la velocidad de verdad, y pone pausa a medio camino de la ficha. */
async function elDadoYLaPausa(navegador, compilado, { nombre, ancho, alto, celular }) {
  const { pagina, errores, cierra } = await abreJuego(navegador, { juego: 'tablero', parametros: 'demo&mudo&gl&esp=pelusi', compilado, ancho, alto, celular });
  const fallas = [];
  const seMueve = async (desde, ms) => pagina.waitForFunction(
    ([x, y, z, tolerancia]) => { const p = window.__mj.J.protagonista.g.position; return Math.hypot(p.x - x, p.y - y, p.z - z) > tolerancia; },
    [...desde, SE_MOVIO], { timeout: ms },
  );
  // La pausa pudo caer cuando la ficha ya había llegado a su casilla: entonces lo que sigue es el turno de alguien más.
  const sigueLaPartida = async ({ ficha, turno, turnos }) => pagina.waitForFunction(
    ([x, y, z, tolerancia, turno, turnos]) => {
      const p = window.__mj.J.protagonista.g.position;
      return Math.hypot(p.x - x, p.y - y, p.z - z) > tolerancia || window.__mj.turnos !== turnos || document.querySelector('.tab-turno').textContent !== turno;
    },
    [...ficha, SE_MOVIO, turno, turnos], { timeout: ESPERA_DE_UN_PASO },
  );
  try {
    await pagina.waitForSelector('.tab-dado:not([hidden])', { timeout: ESPERA_DE_UN_PASO });
    await pagina.waitForTimeout(600);                       // que la tira termine de acomodarse
    const dado = await pagina.evaluate(EL_DADO);
    if (!dado.cabe) fallas.push('el botón del dado o la tira se salen de la pantalla: ' + JSON.stringify(dado));
    if (dado.seEnciman) fallas.push('el botón del dado tapa la tira de jugadores');
    if (!dado.alcanzable) fallas.push('algo tapa el botón del dado');

    const enCasa = (await pagina.evaluate(COMO_VA)).ficha;
    // Por coordenadas, como un dedo: el botón late sin parar y `click` esperaría a que se quedara quieto.
    const centro = [(dado.dado.left + dado.dado.right) / 2, (dado.dado.top + dado.dado.bottom) / 2];
    if (celular) await pagina.touchscreen.tap(...centro); else await pagina.mouse.click(...centro);
    await seMueve(enCasa, ESPERA_DE_UN_PASO);
    await pagina.click('#h-pausa');
    await pagina.waitForFunction(() => window.__mj.estado === 'pausa', null, { timeout: ESPERA_DE_UN_PASO });
    const alPausar = await pagina.evaluate(COMO_VA);
    await pagina.waitForTimeout(RATO_EN_PAUSA);
    const enPausa = await pagina.evaluate(COMO_VA);
    if (distancia(alPausar.ficha, enPausa.ficha) > SE_MOVIO) fallas.push('la ficha siguió caminando en pausa');
    if (enPausa.turno !== alPausar.turno || enPausa.turnos !== alPausar.turnos) fallas.push('los turnos siguieron en pausa');

    if (!(await pagina.evaluate(SE_PUEDE_CONTINUAR))) fallas.push('la tarjeta de una casilla tapa el menú de pausa');
    await pagina.click('#h-menu [data-accion=continuar]');
    await sigueLaPartida(enPausa).catch(() => fallas.push('al continuar, la partida no siguió'));
    const alFinal = await pagina.evaluate(COMO_VA);
    if (alFinal.error) fallas.push('el juego falló: ' + alFinal.error);
  } catch (error) {
    fallas.push(String(error).slice(0, 300));
  } finally {
    if (errores.length) fallas.push('consola: ' + errores.slice(0, 3).join(' | '));
    await cierra();
  }
  return { bien: !fallas.length, pantalla: nombre, fallas };
}

(async () => {
  const partidas = Number(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 1);
  const compilado = opcion('compilado', null);
  const navegador = await abreNavegador();
  let mal = 0;
  const anota = (resultado) => {
    if (!resultado.bien) mal++;
    console.log((resultado.bien ? 'OK  ' : 'MAL ') + JSON.stringify(resultado));
  };
  for (const pantalla of PANTALLAS) anota(await elDadoYLaPausa(navegador, compilado, pantalla));
  for (let i = 0; i < partidas; i++) anota(await dosPartidas(navegador, compilado));
  await navegador.close();
  process.exit(mal ? 1 : 0);
})();
