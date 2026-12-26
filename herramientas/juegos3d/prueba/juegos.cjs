// Prueba de los 27 juegos: cada uno se juega dos partidas seguidas y se revisa que
//   · no haya errores en consola y la partida termine con puntos y premio,
//   · un cuadro nunca pase del presupuesto de llamadas de dibujo,
//   · «Jugar otra vez» arranque otra partida sin recargar la página y sin dejar memoria de la anterior.
//
//   node juegos.cjs [juego,juego…] [--compilado <carpeta>] [--dur 12] [--webgpu] [--talento]
//
// Sin --webgpu los juegos corren por WebGL2; con él, por WebGPU (sobre Vulkan por software).
// Con --talento cada juego se juega con una criatura del talento que le conviene y el vínculo al máximo: además
// de lo anterior, se revisa que el talento cuente (grado mejorado), que su chip se vea y que deje su estela.
const { JUEGOS, abreNavegador, abreJuego } = require('./arnes.cjs');
const TALENTOS = require('../src/datos/talentos.json');

const LLAMADAS_MAXIMAS = 100;      // presupuesto por cuadro, con sombras y resplandor
const HOLGURA_DE_MEMORIA = 6;      // geometrías o texturas de más que se toleran entre una partida y la siguiente
const TECLAS_AL_AZAR = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'Space'];
const ANCHO = 480, ALTO = 360;     // pantalla chica: el 3D por software va más rápido y las llamadas son las mismas
const VINCULO_MAXIMO = 6, GRADO_MEJORADO = 2;

/** Una especie que tenga el talento que le conviene a ese juego. */
function especieConElTalentoDe(juego) {
  const talento = TALENTOS.juegos[juego].talento;
  return Object.keys(TALENTOS.especies).find((especie) => TALENTOS.especies[especie] === talento);
}

/** Con qué talento se está jugando, visto desde la página. */
const TALENTO_EN_PANTALLA = () => {
  const talento = window.__mj.J.talento, chip = document.getElementById('h-talento');
  return { id: talento.id, grado: talento.grado, brilla: talento.brilla, chip: chip.hidden ? '' : chip.textContent };
};

function opcion(nombre, porOmision) {
  const i = process.argv.indexOf('--' + nombre);
  return i > 0 ? process.argv[i + 1] : porOmision;
}

/** Lo que el bot del juego propone hacer ahora (o 'sin bot' si el juego no trae uno). */
const PREGUNTA_AL_BOT = () => {
  const J = window.__mj && window.__mj.J;
  if (!J || !J.jugando) return null;
  if (!J.bot) return 'sin bot';
  const jugada = J.bot();
  if (!jugada) return null;
  if (jugada.p) { const enPantalla = J.m.aPantalla(jugada.p); return { x: enPantalla.x, y: enPantalla.y, manten: !!jugada.manten }; }
  return jugada;
};

async function unaJugada(pagina) {
  const jugada = await pagina.evaluate(PREGUNTA_AL_BOT);
  if (jugada === 'sin bot') {
    if (Math.random() < 0.6) await pagina.keyboard.press(TECLAS_AL_AZAR[Math.floor(Math.random() * TECLAS_AL_AZAR.length)]);
    else await pagina.mouse.click(40 + Math.random() * (ANCHO - 80), 80 + Math.random() * (ALTO - 120));
  } else if (jugada && jugada.manten) { await pagina.mouse.move(jugada.x, jugada.y); await pagina.mouse.down(); }
  else if (jugada && jugada.x != null) await pagina.mouse.click(jugada.x, jugada.y);
  else if (jugada && jugada.k) await pagina.keyboard.press('Space');
  else if (jugada && jugada.baja) { await pagina.mouse.move(ANCHO / 2, ALTO / 2); await pagina.mouse.down(); }
  else if (jugada && jugada.sube) await pagina.mouse.up();
}

/** Juega hasta que la partida termina. Devuelve el resultado y el máximo de llamadas de dibujo que se vio. */
async function juegaHastaElFin(pagina, segundosMaximos) {
  const limite = Date.now() + segundosMaximos * 1000;
  let llamadas = 0;
  try {
    while (Date.now() < limite) {
      await unaJugada(pagina);
      const estado = await pagina.evaluate(() => ({ fin: window.__mj.fin, llamadas: window.__mj.medidas().llamadas, error: window.__mj.error || window.__mj.errorJs }));
      llamadas = Math.max(llamadas, estado.llamadas);
      if (estado.error) return { error: estado.error, llamadas };
      if (estado.fin) return { fin: estado.fin, llamadas };
      await pagina.waitForTimeout(90);
    }
    return { error: 'la partida no terminó a tiempo', llamadas };
  } finally {
    await pagina.mouse.up();        // un bot que mantiene el dedo puesto lo suelta: si no, el siguiente clic no cuenta
  }
}

const memoria = (pagina) => pagina.evaluate(() => { const medidas = window.__mj.medidas(); return { geometrias: medidas.geometrias, texturas: medidas.texturas }; });

async function prueba(navegador, juego, { compilado, dur, webgpu, conTalento }) {
  const fallas = [];
  const esperado = webgpu ? 'webgpu' : 'webgl2';
  const criatura = conTalento ? `&esp=${especieConElTalentoDe(juego)}&vin=${VINCULO_MAXIMO}` : '';
  const { pagina, errores, cierra } = await abreJuego(navegador, { juego, compilado, ancho: ANCHO, alto: ALTO, parametros: `demo&rapido&mudo&${webgpu ? '' : 'gl&'}calidad=alta&dur=${dur}${criatura}` });
  try {
    const motor = await pagina.evaluate(() => window.__mj.backend);
    if (motor !== esperado) fallas.push(`corrió por ${motor} y se esperaba ${esperado}`);
    const talento = await pagina.evaluate(TALENTO_EN_PANTALLA);
    if (conTalento) {
      const nombre = TALENTOS.talentos[TALENTOS.juegos[juego].talento].nombre;
      if (talento.grado !== GRADO_MEJORADO || !talento.brilla) fallas.push('el talento no cuenta: ' + JSON.stringify(talento));
      if (talento.chip !== nombre) fallas.push(`el chip del talento dice «${talento.chip}» y se esperaba «${nombre}»`);
    } else if (talento.grado !== 0 || talento.chip) fallas.push('sin vínculo el talento debería estar dormido: ' + JSON.stringify(talento));
    const primera = await juegaHastaElFin(pagina, dur * 4 + 40);
    if (primera.error) fallas.push('primera partida: ' + primera.error);
    else if (!(primera.fin.mitopuntos > 0)) fallas.push('la primera partida no dio premio');
    await pagina.waitForSelector('#otra', { timeout: 20000 });
    const antes = await memoria(pagina);

    await pagina.evaluate(() => { window.__sinRecargar = true; });
    await pagina.click('#otra');
    await pagina.waitForFunction(() => window.__mj && window.__mj.estado === 'jugando' && !window.__mj.fin, null, { timeout: 60000 });
    if (!(await pagina.evaluate(() => window.__sinRecargar === true))) fallas.push('«Jugar otra vez» recargó la página');
    const segunda = await juegaHastaElFin(pagina, dur * 4 + 40);
    if (segunda.error) fallas.push('segunda partida: ' + segunda.error);
    await pagina.waitForSelector('#otra', { timeout: 20000 });
    const despues = await memoria(pagina);

    const llamadas = Math.max(primera.llamadas, segunda.llamadas);
    if (llamadas > LLAMADAS_MAXIMAS) fallas.push(`${llamadas} llamadas de dibujo (máximo ${LLAMADAS_MAXIMAS})`);
    for (const clave of ['geometrias', 'texturas']) {
      if (despues[clave] > antes[clave] + HOLGURA_DE_MEMORIA) fallas.push(`${clave}: ${antes[clave]} tras la primera partida y ${despues[clave]} tras la segunda`);
    }
    if (errores.length) fallas.push('consola: ' + errores.slice(0, 3).join(' | '));
    return { juego, bien: !fallas.length, llamadas, puntos: primera.fin && primera.fin.puntos, memoria: [antes, despues], fallas };
  } catch (error) {
    return { juego, bien: false, fallas: [...fallas, String(error).slice(0, 300), ...errores.slice(0, 3)] };
  } finally {
    await cierra();
  }
}

(async () => {
  const pedidos = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2].split(',') : JUEGOS;
  const opciones = {
    compilado: opcion('compilado', null), dur: Number(opcion('dur', 12)),
    webgpu: process.argv.includes('--webgpu'), conTalento: process.argv.includes('--talento'),
  };
  const navegador = await abreNavegador(opciones);
  let mal = 0;
  for (const juego of pedidos) {
    const resultado = await prueba(navegador, juego, opciones);
    if (!resultado.bien) mal++;
    console.log((resultado.bien ? 'OK  ' : 'MAL ') + JSON.stringify(resultado));
  }
  await navegador.close();
  console.log(mal ? `${mal} de ${pedidos.length} juegos con fallas` : `Los ${pedidos.length} juegos pasaron`);
  process.exit(mal ? 1 : 0);
})();
