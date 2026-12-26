// Prueba de la Escalada del Gran Árbol en el navegador. Dos recorridos:
//
//   node escalada.cjs [--compilado <carpeta>] [--webgpu] [--traza]
//     Una escalada guiada: la prueba decide cómo sale cada piso (por la misma puerta que usan los juegos: aciertos,
//     puntos, golpes y reloj) y revisa que las reglas, los letreros, las mejoras, el final y «Jugar otra vez» hagan
//     lo que dicen. Con --traza se ve piso por piso.
//
//   node escalada.cjs --pisos [juego,juego…] [--compilado <carpeta>] [--intentos 3]
//     Los pisos de verdad, uno por juego y con su duración real: el bot de cada juego intenta la meta y se anota
//     cuántas veces la logra y cuánto tiempo le sobra. Sirve para afinar datos/escalada.json. Un piso que el bot no
//     logra ni una vez cuenta como falla.
const { JUEGOS, abreNavegador, abreJuego, esperaElJuego } = require('./arnes.cjs');
const PISOS = require('../src/datos/escalada.json').pisos;

const DIA = '2026-12-26';
const ANCHO = 480, ALTO = 360;
const LLAMADAS_MAXIMAS = 100;
const HOLGURA_DE_MEMORIA = 6;
// Cómo debe salir cada piso de la escalada guiada, y la mejora que se elige cada 3 pisos.
// Con el escudo, el fallo del piso 4 no cuenta; la escalada termina en el piso 9, al tercer fallo que sí cuenta.
// El tiempo extra se elige al final para ver que el piso 7 dura 4 segundos más.
const GUION = [true, true, true, false, true, false, true, false, false];
const MEJORAS = ['escudo', 'tiempo'];

const traza = process.argv.includes('--traza') ? (...partes) => console.log('  ·', ...partes) : () => {};

function opcion(nombre, porOmision) {
  const i = process.argv.indexOf('--' + nombre);
  return i > 0 ? process.argv[i + 1] : porOmision;
}

/** Lo que la página deja ver de la escalada y del piso en curso. */
const MIRA = () => {
  const mj = window.__mj, J = mj.J, escalada = mj.escalada, medidas = mj.medidas();
  const texto = (selector) => { const e = document.querySelector(selector); return e && !e.hidden ? e.textContent : ''; };
  return {
    estado: mj.estado, error: mj.error || mj.errorJs, fin: mj.fin,
    juego: J && J.id, reto: J && J.reto && { tipo: J.reto.tipo, cuanto: J.reto.cuanto, logrado: J.reto.logrado }, vidas: J && J.vidas, breve: J && J.breve,
    talento: J && J.talento.grado, ritmo: J && J.m.ritmo, restante: J && J.restante,
    escalada: escalada && JSON.parse(JSON.stringify(escalada)),
    meta: texto('#h-reto span'), marcha: texto('#h-marcha'), centro: texto('#h-centro'),
    llamadas: medidas.llamadas, geometrias: medidas.geometrias, texturas: medidas.texturas,
  };
};

const esperaEstado = (pagina, estados, ms = 90000) => pagina.waitForFunction(
  (buscados) => window.__mj && (buscados.includes(window.__mj.estado) || window.__mj.error || window.__mj.errorJs), estados, { timeout: ms });

/** Espera a que se esté jugando ese piso. Si la escalada terminó antes o algo falló, también vuelve. */
const esperaElPiso = (pagina, piso) => pagina.waitForFunction(
  (numero) => { const mj = window.__mj; return mj.error || mj.errorJs || mj.estado === 'fin' || (mj.estado === 'jugando' && mj.escalada.piso === numero); }, piso, { timeout: 90000 });

/** Hace que el piso en curso salga como se pide, por las mismas llamadas que hacen los juegos. */
const RESUELVE = (logrado) => {
  const J = window.__mj.J, reto = J.reto;
  if (!logrado) { if (reto.tipo === 'sinChocar') J.golpe(); else J.restante = 0.01; return; }
  if (reto.tipo === 'sinChocar') J.restante = 0.01;               // aguantó hasta el final
  else if (reto.tipo === 'puntos') J.sumar(reto.cuanto);
  else if (reto.tipo === 'pasos') J.paso(reto.cuanto);
  else for (let i = 0; i < reto.cuanto; i++) J.acierto();
};

async function escaladaGuiada(navegador, { compilado, webgpu }) {
  const fallas = [];
  const revisa = (condicion, texto) => { if (!condicion) fallas.push(texto); };
  const reglas = await import('../src/escalada/reglas.js');
  const orden = reglas.escaladaDelDia(DIA, Object.keys(PISOS).sort());
  const { pagina, errores, cierra } = await abreJuego(navegador, {
    juego: 'escalada', compilado, ancho: ANCHO, alto: ALTO, parametros: `demo&rapido&mudo&${webgpu ? '' : 'gl&'}dia=${DIA}`,
  });
  try {
    const espejo = reglas.nuevaEscalada();   // la misma escalada, llevada aparte con las reglas
    const mejoras = [...MEJORAS];
    let llamadas = 0;
    for (const [i, logrado] of GUION.entries()) {
      const piso = i + 1;
      await esperaElPiso(pagina, piso);
      const visto = await pagina.evaluate(MIRA);
      if (visto.error || visto.estado !== 'jugando') { fallas.push(`piso ${piso}: no se llegó a jugar (${visto.error || visto.estado})`); break; }
      const pedido = PISOS[orden(piso)];
      revisa(visto.juego === orden(piso), `piso ${piso}: salió ${visto.juego} y el día ${DIA} pide ${orden(piso)}`);
      revisa(visto.reto && visto.reto.tipo === pedido.tipo && (pedido.tipo === 'sinChocar' || visto.reto.cuanto === pedido.cuanto), `piso ${piso}: la meta no es la de la tabla: ${JSON.stringify(visto.reto)}`);
      revisa(visto.meta === pedido.di, `piso ${piso}: arriba dice «${visto.meta}» y la meta es «${pedido.di}»`);
      revisa(visto.marcha.includes('Piso ' + piso), `piso ${piso}: la marcha dice «${visto.marcha}»`);
      revisa(visto.breve === true && visto.vidas === null && visto.talento === 0, `piso ${piso}: debe ser breve, sin vidas y sin talento: ${JSON.stringify([visto.breve, visto.vidas, visto.talento])}`);
      revisa(Math.abs(visto.ritmo - reglas.ritmoDelPiso(piso)) < 1e-9, `piso ${piso}: ritmo ${visto.ritmo}`);
      const segundos = reglas.segundosDelPiso(espejo, pedido);
      revisa(visto.restante <= segundos && visto.restante > segundos - 2, `piso ${piso}: le quedan ${visto.restante} segundos y debía durar ${segundos}`);
      revisa(visto.escalada.piso === espejo.piso && visto.escalada.puntos === espejo.puntos, `piso ${piso}: la escalada va en ${JSON.stringify(visto.escalada)}`);
      traza('piso', piso, visto.juego, visto.meta, logrado ? 'se logra' : 'se falla');

      await pagina.waitForTimeout(400);    // unos cuadros de juego de verdad antes de decidir el piso
      llamadas = Math.max(llamadas, (await pagina.evaluate(MIRA)).llamadas);
      await pagina.evaluate(RESUELVE, logrado);
      await esperaEstado(pagina, ['entrepisos', 'mejora', 'preparando', 'intro', 'fin']);
      const sobra = pedido.tipo === 'sinChocar' ? reglas.REGLAS.sobraPorAguantar : (await pagina.evaluate(() => { const pisos = window.__mj.escalada.registro.pisos; return pisos[pisos.length - 1][1]; }));
      reglas.anotaPiso(espejo, { logrado, sobra });

      if (reglas.tocaMejora(espejo)) {
        await esperaEstado(pagina, ['mejora']);
        const mejora = mejoras.shift();
        traza('mejora', mejora);
        const letrero = await pagina.evaluate(MIRA);
        revisa(letrero.centro.includes('Elige una mejora') && letrero.centro.includes('Escudo') && letrero.centro.includes('Tiempo extra') && letrero.centro.includes('Doble premio'), `mejora tras el piso ${piso}: el letrero dice «${letrero.centro}»`);
        await pagina.click(`.esc-opcion.${mejora}`);
        reglas.eligeMejora(espejo, mejora);
      }
    }

    traza('final');
    await esperaEstado(pagina, ['fin']);
    await pagina.waitForSelector('#otra', { timeout: 20000 });
    const final = await pagina.evaluate(MIRA);
    revisa(espejo.terminada && final.escalada.terminada, 'la escalada debía terminar al tercer fallo');
    revisa(JSON.stringify(final.escalada) === JSON.stringify(espejo), `la escalada del juego no coincide con las reglas: ${JSON.stringify(final.escalada)} y ${JSON.stringify(espejo)}`);
    const repetida = reglas.repiteEscalada(final.escalada.registro);
    revisa(repetida.puntos === final.fin.puntos && repetida.logrados === final.fin.pisos, `repetir el registro da ${repetida.puntos} puntos y ${repetida.logrados} pisos; el juego dijo ${JSON.stringify(final.fin)}`);
    revisa(final.fin.puntos > 0 && final.fin.mitopuntos > 0 && final.fin.mitopuntos <= 30000, `premio fuera de lugar: ${JSON.stringify(final.fin)}`);
    revisa(final.centro.includes('Fin de la escalada') && final.centro.includes('Superaste ' + espejo.logrados + ' pisos'), `la tarjeta final dice «${final.centro}»`);
    revisa(llamadas > 0 && llamadas <= LLAMADAS_MAXIMAS, `${llamadas} llamadas de dibujo (máximo ${LLAMADAS_MAXIMAS})`);

    // «Jugar otra vez»: otra escalada desde el piso 1, sin recargar y sin cargar con la anterior.
    const otraVez = async () => {
      await pagina.click('#otra');
      await pagina.waitForFunction(() => window.__mj.estado === 'jugando' && !window.__mj.fin, null, { timeout: 60000 });
      return pagina.evaluate(MIRA);
    };
    await pagina.evaluate(() => { window.__sinRecargar = true; });
    const segunda = await otraVez();
    revisa(await pagina.evaluate(() => window.__sinRecargar === true), '«Jugar otra vez» recargó la página');
    revisa(segunda.escalada.piso === 1 && segunda.escalada.puntos === 0 && segunda.escalada.fallos === 0 && segunda.juego === orden(1), `la segunda escalada no empezó de cero: ${JSON.stringify(segunda.escalada)}`);

    // Una escalada corta (tres fallos seguidos) y otra vez al piso 1: la memoria gráfica debe quedar donde estaba.
    // Se compara contra la segunda y no contra la primera porque cada juego deja cargadas, una sola vez, las
    // piezas que comparte entre partidas.
    for (let piso = 1; piso <= reglas.REGLAS.fallosParaTerminar; piso++) {
      await esperaElPiso(pagina, piso);
      await pagina.evaluate(RESUELVE, false);
      await esperaEstado(pagina, ['entrepisos', 'preparando', 'intro', 'fin']);
    }
    await esperaEstado(pagina, ['fin']);
    await pagina.waitForSelector('#otra', { timeout: 20000 });
    const tercera = await otraVez();
    for (const clave of ['geometrias', 'texturas']) {
      revisa(tercera[clave] <= segunda[clave] + HOLGURA_DE_MEMORIA, `${clave}: ${segunda[clave]} al empezar la segunda escalada y ${tercera[clave]} al empezar la tercera`);
    }
    revisa(!errores.length, 'consola: ' + errores.slice(0, 3).join(' | '));
    return { bien: !fallas.length, pisos: GUION.length, puntos: final.fin.puntos, llamadas, fallas };
  } catch (error) {
    return { bien: false, fallas: [...fallas, String(error).slice(0, 300), ...errores.slice(0, 3)] };
  } finally {
    await cierra();
  }
}

// ------------------------------------------------------------ los pisos de verdad, con el bot de cada juego

const PREGUNTA_AL_BOT = () => {
  const J = window.__mj && window.__mj.J;
  if (!J || !J.jugando || !J.bot) return null;
  const jugada = J.bot();
  if (!jugada) return null;
  if (jugada.p) { const enPantalla = J.m.aPantalla(jugada.p); return { x: enPantalla.x, y: enPantalla.y, manten: !!jugada.manten }; }
  return jugada;
};

async function unaJugada(pagina) {
  const jugada = await pagina.evaluate(PREGUNTA_AL_BOT);
  if (!jugada) return;
  if (jugada.manten) { await pagina.mouse.move(jugada.x, jugada.y); await pagina.mouse.down(); }
  else if (jugada.x != null) await pagina.mouse.click(jugada.x, jugada.y);
  else if (jugada.k) await pagina.keyboard.press('Space');
  else if (jugada.baja) { await pagina.mouse.move(ANCHO / 2, ALTO / 2); await pagina.mouse.down(); }
  else if (jugada.sube) await pagina.mouse.up();
}

/** Juega el mismo piso varias veces seguidas (la escalada sigue mientras no junte tres fallos). */
async function pisoDeVerdad(navegador, juego, { compilado, intentos }) {
  const { pagina, errores, cierra } = await abreJuego(navegador, {
    juego: 'escalada', compilado, ancho: ANCHO, alto: ALTO, parametros: `demo&rapido&mudo&gl&orden=${juego}`,
  });
  const sobras = [];
  let logrados = 0, llamadas = 0, error = null;
  try {
    for (let intento = 1; intento <= intentos && !error; intento++) {
      await esperaElJuego(pagina);
      const limite = Date.now() + 240000;
      for (;;) {
        await unaJugada(pagina);
        const visto = await pagina.evaluate(() => ({ estado: window.__mj.estado, error: window.__mj.error || window.__mj.errorJs, llamadas: window.__mj.medidas().llamadas, pisos: window.__mj.escalada.registro.pisos }));
        llamadas = Math.max(llamadas, visto.llamadas);
        if (visto.error) { error = visto.error; break; }
        if (visto.pisos.length >= intento) { const [logrado, sobra] = visto.pisos[intento - 1]; if (logrado) { logrados++; sobras.push(sobra); } break; }
        if (Date.now() > limite) { error = 'el piso no terminó a tiempo'; break; }
        await pagina.waitForTimeout(60);
      }
      await pagina.mouse.up();
      const estado = await pagina.evaluate(() => window.__mj.estado);
      if (estado === 'fin') break;                                  // tres fallos: no hay más intentos
      const enMejora = await esperaEstado(pagina, ['mejora', 'jugando', 'fin']).then(() => pagina.evaluate(() => window.__mj.estado === 'mejora'));
      if (enMejora) await pagina.click('.esc-opcion.doble');        // una mejora que no cambia qué tan difícil es el piso
    }
    const fallas = [];
    if (error) fallas.push(error);
    if (!logrados) fallas.push('el bot no logró la meta ni una vez');
    if (llamadas > LLAMADAS_MAXIMAS) fallas.push(`${llamadas} llamadas de dibujo (máximo ${LLAMADAS_MAXIMAS})`);
    if (errores.length) fallas.push('consola: ' + errores.slice(0, 3).join(' | '));
    return { juego, bien: !fallas.length, meta: PISOS[juego].di, logrados, sobras, llamadas, fallas };
  } catch (falla) {
    return { juego, bien: false, fallas: [String(falla).slice(0, 300), ...errores.slice(0, 3)] };
  } finally {
    await cierra();
  }
}

(async () => {
  const compilado = opcion('compilado', null), webgpu = process.argv.includes('--webgpu');
  const navegador = await abreNavegador({ webgpu });
  let mal = 0;
  if (process.argv.includes('--pisos')) {
    const lista = opcion('pisos', '');
    const pedidos = lista && !lista.startsWith('--') ? lista.split(',') : JUEGOS;
    for (const juego of pedidos) {
      const resultado = await pisoDeVerdad(navegador, juego, { compilado, intentos: Number(opcion('intentos', 3)) });
      if (!resultado.bien) mal++;
      console.log((resultado.bien ? 'OK  ' : 'MAL ') + JSON.stringify(resultado));
    }
    console.log(mal ? `${mal} de ${pedidos.length} pisos con fallas` : `Los ${pedidos.length} pisos pasaron`);
  } else {
    const resultado = await escaladaGuiada(navegador, { compilado, webgpu });
    if (!resultado.bien) mal++;
    console.log((resultado.bien ? 'OK  ' : 'MAL ') + JSON.stringify(resultado));
    console.log(mal ? 'La escalada guiada tuvo fallas' : 'OK: la escalada guiada');
  }
  await navegador.close();
  process.exit(mal ? 1 : 0);
})();
