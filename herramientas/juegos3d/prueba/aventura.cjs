// Prueba de los niveles de Aventura: cada nivel se juega varias veces seguidas con el bot de su juego y se revisa que
//   · no haya errores en consola y cada partida termine,
//   · el bot logre la meta al menos una vez (un nivel que ni el bot supera está mal medido). Juega con los reflejos de
//     una persona y un solo dedo; si así no la logra, el último intento va aprisa, como quien usa los dos pulgares: hay
//     metas que piden tocar dos notas a la vez,
//   · la tarjeta final muestre las estrellas que el juego reporta,
//   · «Jugar otra vez» repita el mismo nivel sin recargar la página,
//   · un cuadro nunca pase del presupuesto de llamadas de dibujo.
// El primer intento empieza dibujando, para contar llamadas; lo demás se juega sin dibujar, que toma unos segundos por nivel.
//
//   node aventura.cjs [tierra…] [--niveles 1,4,10] [--intentos 3] [--reaccion 0.2] [--compilado <carpeta>] [--webgpu]
//
// Sin nombrar tierras, las recorre todas. De cada nivel imprime los puntos y las estrellas de cada intento: con eso se
// afinan los puntos que piden la segunda y la tercera estrella (src/datos/aventuras.json). `aprisa` dice si la meta solo
// salió en el intento con prisa. Con `--reaccion`, todos los intentos llevan esa.
const { abreNavegador, abreJuego, juegaElBot, juegaSinDibujar } = require('./arnes.cjs');
const AVENTURAS = require('../src/datos/aventuras.json');

const LLAMADAS_MAXIMAS = 100;      // presupuesto por cuadro, con sombras y resplandor
const ANCHO = 480, ALTO = 360;     // pantalla chica: el 3D por software va más rápido y las llamadas son las mismas
const SEGUNDOS_DIBUJADOS = 6;      // lo que se juega dibujando para contar llamadas
const REFLEJOS = { deUnDedo: 0.3, aprisa: 0.1 };   // segundos entre una jugada del bot y la siguiente
const CON_VALOR = ['niveles', 'intentos', 'reaccion', 'compilado'];   // las opciones que llevan un valor detrás

function opcion(nombre, porOmision) {
  const i = process.argv.indexOf('--' + nombre);
  return i > 0 ? process.argv[i + 1] : porOmision;
}

/** Las tierras que se nombraron al correr la prueba: lo que no es una opción ni el valor de una. */
const tierrasPedidas = () => process.argv.slice(2).filter((dicho, i, todo) => !dicho.startsWith('--') && !CON_VALOR.includes((todo[i - 1] || '').slice(2)));

/** Juega un rato dibujando. Devuelve el máximo de llamadas de dibujo que se vio en un cuadro. */
async function cuentaLlamadas(pagina) {
  let llamadas = 0;
  for (const hasta = Date.now() + SEGUNDOS_DIBUJADOS * 1000; Date.now() < hasta; await pagina.waitForTimeout(60)) {
    await juegaElBot(pagina);
    llamadas = Math.max(llamadas, await pagina.evaluate(() => window.__mj.medidas().llamadas));
  }
  await pagina.mouse.up();          // un bot que mantiene el dedo puesto lo suelta: si no, el siguiente clic no cuenta
  return llamadas;
}

/** Las estrellas que muestra la tarjeta final («2 de 3 estrellas» → 2), o null si no las muestra. */
const estrellasEnLaTarjeta = (pagina) => pagina.evaluate(() => {
  const fila = document.querySelector('.tarjeta .estrellas');
  return fila ? { dice: parseInt(fila.getAttribute('aria-label'), 10), encendidas: fila.querySelectorAll('.si').length } : null;
});

async function pruebaElNivel(navegador, tierra, numero, { compilado, webgpu, intentos, reaccion }) {
  const nivel = AVENTURAS.tierras[tierra].niveles[numero - 1], fallas = [], partidas = [];
  let logrado = false, aprisa = false;
  const { pagina, errores, cierra } = await abreJuego(navegador, {
    juego: nivel.juego, compilado, ancho: ANCHO, alto: ALTO, parametros: `demo&rapido&mudo&${webgpu ? '' : 'gl&'}calidad=alta&nivel=${tierra}-${numero}`,
  });
  try {
    await pagina.evaluate(() => { window.__sinRecargar = true; });
    const llamadas = await cuentaLlamadas(pagina);
    for (let intento = 1; intento <= intentos; intento++) {
      aprisa = !reaccion && !logrado && intento > 1 && intento === intentos;
      const partida = await juegaSinDibujar(pagina, { reaccion: reaccion || REFLEJOS[aprisa ? 'aprisa' : 'deUnDedo'] });
      if (partida.error) { fallas.push(`intento ${intento}: ${partida.error}`); break; }
      partidas.push([partida.fin.puntos, partida.fin.estrellas]);
      logrado = logrado || partida.fin.estrellas > 0;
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
    if (partidas.length && !logrado) fallas.push('el bot no logró la meta ni una vez');
    if (llamadas > LLAMADAS_MAXIMAS) fallas.push(`${llamadas} llamadas de dibujo (máximo ${LLAMADAS_MAXIMAS})`);
    if (errores.length) fallas.push('consola: ' + errores.slice(0, 3).join(' | '));
    return { nivel: numero, juego: nivel.juego, bien: !fallas.length, meta: nivel.di, piden: nivel.estrellas, partidas, aprisa, llamadas, fallas };
  } catch (error) {
    return { nivel: numero, juego: nivel.juego, bien: false, partidas, fallas: [...fallas, String(error).slice(0, 300), ...errores.slice(0, 3)] };
  } finally {
    await cierra();
  }
}

(async () => {
  const pedidas = tierrasPedidas(), tierras = pedidas.length ? pedidas : Object.keys(AVENTURAS.tierras);
  const desconocida = tierras.find((tierra) => !AVENTURAS.tierras[tierra]);
  if (desconocida) { console.error(`No hay Aventura de «${desconocida}». Las que hay: ${Object.keys(AVENTURAS.tierras).join(', ')}`); process.exit(2); }
  const opciones = {
    compilado: opcion('compilado', null), webgpu: process.argv.includes('--webgpu'), intentos: Number(opcion('intentos', 3)), reaccion: Number(opcion('reaccion', 0)),
  };
  const navegador = await abreNavegador(opciones);
  let mal = 0, jugados = 0;
  for (const tierra of tierras) {
    const todos = AVENTURAS.tierras[tierra].niveles.map((nivel, i) => i + 1);
    const pedidos = opcion('niveles', '') ? opcion('niveles', '').split(',').map(Number) : todos;
    for (const numero of pedidos) {
      const resultado = await pruebaElNivel(navegador, tierra, numero, opciones);
      jugados++;
      if (!resultado.bien) mal++;
      console.log((resultado.bien ? 'OK  ' : 'MAL ') + JSON.stringify({ tierra, ...resultado }));
    }
  }
  await navegador.close();
  console.log(mal ? `${mal} de ${jugados} niveles con fallas` : `Los ${jugados} niveles pasaron: ${tierras.join(', ')}`);
  process.exit(mal ? 1 : 0);
})();
