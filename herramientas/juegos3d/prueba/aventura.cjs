// Prueba de los niveles de Aventura: cada nivel se juega varias veces seguidas con el bot de su juego y se revisa que
//   · no haya errores en consola y cada partida termine,
//   · el bot logre la meta al menos una vez (un nivel que ni el bot supera está mal medido),
//   · la tarjeta final muestre las estrellas que el juego reporta,
//   · «Jugar otra vez» repita el mismo nivel sin recargar la página,
//   · un cuadro nunca pase del presupuesto de llamadas de dibujo.
//
//   node aventura.cjs [tierra] [--niveles 1,4,10] [--intentos 3] [--compilado <carpeta>] [--webgpu]
//
// De cada nivel imprime los puntos y las estrellas de cada intento: con eso se afinan los puntos que piden la
// segunda y la tercera estrella (src/datos/aventuras.json).
const { abreNavegador, abreJuego, juegaElBot } = require('./arnes.cjs');
const AVENTURAS = require('../src/datos/aventuras.json');

const LLAMADAS_MAXIMAS = 100;      // presupuesto por cuadro, con sombras y resplandor
const ANCHO = 480, ALTO = 360;     // pantalla chica: el 3D por software va más rápido y las llamadas son las mismas
const SEGUNDOS_POR_INTENTO = 300;  // por software un nivel de un minuto tarda varios

function opcion(nombre, porOmision) {
  const i = process.argv.indexOf('--' + nombre);
  return i > 0 ? process.argv[i + 1] : porOmision;
}

/** Juega hasta que el nivel termina. Devuelve su resultado y el máximo de llamadas de dibujo que se vio. */
async function juegaHastaElFin(pagina) {
  const limite = Date.now() + SEGUNDOS_POR_INTENTO * 1000;
  let llamadas = 0;
  try {
    while (Date.now() < limite) {
      await juegaElBot(pagina);
      const visto = await pagina.evaluate(() => ({ fin: window.__mj.fin, llamadas: window.__mj.medidas().llamadas, error: window.__mj.error || window.__mj.errorJs }));
      llamadas = Math.max(llamadas, visto.llamadas);
      if (visto.error) return { error: visto.error, llamadas };
      if (visto.fin) return { fin: visto.fin, llamadas };
      await pagina.waitForTimeout(60);
    }
    return { error: 'el nivel no terminó a tiempo', llamadas };
  } finally {
    await pagina.mouse.up();        // un bot que mantiene el dedo puesto lo suelta: si no, el siguiente clic no cuenta
  }
}

/** Las estrellas que muestra la tarjeta final («2 de 3 estrellas» → 2), o null si no las muestra. */
const estrellasEnLaTarjeta = (pagina) => pagina.evaluate(() => {
  const fila = document.querySelector('.tarjeta .estrellas');
  return fila ? { dice: parseInt(fila.getAttribute('aria-label'), 10), encendidas: fila.querySelectorAll('.si').length } : null;
});

async function pruebaElNivel(navegador, tierra, numero, { compilado, webgpu, intentos }) {
  const nivel = AVENTURAS.tierras[tierra].niveles[numero - 1], fallas = [], partidas = [];
  const { pagina, errores, cierra } = await abreJuego(navegador, {
    juego: nivel.juego, compilado, ancho: ANCHO, alto: ALTO, parametros: `demo&rapido&mudo&${webgpu ? '' : 'gl&'}calidad=alta&nivel=${tierra}-${numero}`,
  });
  let llamadas = 0;
  try {
    await pagina.evaluate(() => { window.__sinRecargar = true; });
    for (let intento = 1; intento <= intentos; intento++) {
      const partida = await juegaHastaElFin(pagina);
      llamadas = Math.max(llamadas, partida.llamadas);
      if (partida.error) { fallas.push(`intento ${intento}: ${partida.error}`); break; }
      partidas.push([partida.fin.puntos, partida.fin.estrellas]);
      await pagina.waitForSelector('#otra', { timeout: 20000 });
      const tarjeta = await estrellasEnLaTarjeta(pagina);
      if (!tarjeta || tarjeta.dice !== partida.fin.estrellas || tarjeta.encendidas !== partida.fin.estrellas) {
        fallas.push(`intento ${intento}: la tarjeta muestra ${JSON.stringify(tarjeta)} y el juego reportó ${partida.fin.estrellas} estrellas`);
      }
      if (partida.fin.mitopuntos) fallas.push(`intento ${intento}: un nivel no da Mitopuntos por sí solo y reportó ${partida.fin.mitopuntos}`);
      if (intento === intentos) break;
      await pagina.click('#otra');
      await pagina.waitForFunction(() => window.__mj && window.__mj.estado === 'jugando' && !window.__mj.fin, null, { timeout: 60000 });
    }
    if (!(await pagina.evaluate(() => window.__sinRecargar === true))) fallas.push('«Jugar otra vez» recargó la página');
    if (partidas.length && !partidas.some(([, estrellas]) => estrellas > 0)) fallas.push('el bot no logró la meta ni una vez');
    if (llamadas > LLAMADAS_MAXIMAS) fallas.push(`${llamadas} llamadas de dibujo (máximo ${LLAMADAS_MAXIMAS})`);
    if (errores.length) fallas.push('consola: ' + errores.slice(0, 3).join(' | '));
    return { nivel: numero, juego: nivel.juego, bien: !fallas.length, meta: nivel.di, piden: nivel.estrellas, partidas, llamadas, fallas };
  } catch (error) {
    return { nivel: numero, juego: nivel.juego, bien: false, partidas, fallas: [...fallas, String(error).slice(0, 300), ...errores.slice(0, 3)] };
  } finally {
    await cierra();
  }
}

(async () => {
  const tierra = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : Object.keys(AVENTURAS.tierras)[0];
  if (!AVENTURAS.tierras[tierra]) { console.error(`No hay Aventura de «${tierra}». Las que hay: ${Object.keys(AVENTURAS.tierras).join(', ')}`); process.exit(2); }
  const todos = AVENTURAS.tierras[tierra].niveles.map((nivel, i) => i + 1);
  const pedidos = opcion('niveles', '') ? opcion('niveles', '').split(',').map(Number) : todos;
  const opciones = { compilado: opcion('compilado', null), webgpu: process.argv.includes('--webgpu'), intentos: Number(opcion('intentos', 3)) };
  const navegador = await abreNavegador(opciones);
  let mal = 0;
  for (const numero of pedidos) {
    const resultado = await pruebaElNivel(navegador, tierra, numero, opciones);
    if (!resultado.bien) mal++;
    console.log((resultado.bien ? 'OK  ' : 'MAL ') + JSON.stringify(resultado));
  }
  await navegador.close();
  console.log(mal ? `${mal} de ${pedidos.length} niveles con fallas` : `Los ${pedidos.length} niveles de «${tierra}» pasaron`);
  process.exit(mal ? 1 : 0);
})();
