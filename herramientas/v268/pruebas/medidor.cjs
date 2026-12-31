// Prueba de punta a punta del medidor del día (v26.8), con el sitio tal como se publica (portal + juego en su marco):
//   · el medidor a la vista: en el Salón de juegos, bajo cada juego, en «Tus premios» y en las diarias, en
//     computadora y en celular, ya puesto cuando la página se muestra; de visita y en el Gran Tablero no sale;
//   · una partida paga su premio y lo suma al medidor, y «Jugar otra vez» sigue sumando;
//   · la partida que ya no cabe entera paga lo que cabe; con el medidor lleno no paga, pero cuenta para el récord;
//   · la experiencia del día por jugar tiene límite;
//   · el medidor de ayer no cuenta hoy;
//   · con la palanca del tope movida y premio doble (Centro de mando), la tira, la tarjeta final y lo cobrado coinciden.
//
//   NODE_PATH=<donde esté playwright> node medidor.cjs
const { ORIGEN, abreNavegador, abrePagina, esperaElJuego, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');
const REGLAS = require('../datos/medidor.json');

const JUEGO = 'trineo';
// Lo que el portal le pasa al juego (?j3d=…): sin cuenta atrás, sin sonido, por WebGL2 y con partidas de 5 segundos.
const PAGINA_DEL_JUEGO = `juego.html?hoja=${JUEGO}&j3d=${encodeURIComponent('rapido&mudo&gl&dur=5')}`;
const ESPERA_DEL_FIN = 120000;
const CELULAR = { ancho: 390, alto: 780, celular: true };
const TOPE = REGLAS.tope;

const fallas = [];
const revisa = (condicion, queSeEsperaba) => { if (!condicion) fallas.push(queSeEsperaba); };
const conComas = (numero) => numero.toLocaleString('es-MX');

/** El día de hoy como lo escribe el portal (AAAA-MM-DD, hora del dispositivo), corrido `dias`. */
function dia(dias = 0) {
  const fecha = new Date(Date.now() + dias * 864e5);
  return [fecha.getFullYear(), String(fecha.getMonth() + 1).padStart(2, '0'), String(fecha.getDate()).padStart(2, '0')].join('-');
}

// ------------------------------------------------------------ la partida guardada

/** Lo que la prueba mira de la partida guardada. */
const leeLaPartida = (pagina) => pagina.evaluate(() => {
  const partida = window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion'));
  return { mitopuntos: partida.coins, experiencia: partida.xp, nivel: partida.level, partidas: partida.stats.games, medidor: partida.clasico.medidor || null, records: partida.clasico.records || {} };
});

/** Cambia la partida guardada como lo haría el sitio (firmada), antes de abrir la página que se prueba. */
const cambiaLaPartida = (pagina, cambios) => pagina.evaluate(({ medidor }) => {
  const cuenta = localStorage.getItem('mitopia_sesion'), partida = window.MITOPIA_CLASICA.lee(cuenta);
  partida.clasico.medidor = medidor;
  window.MITOPIA_CLASICA.escribe(cuenta, partida);
}, cambios);

/** Abre el sitio con la cuenta de prueba y la partida cambiada; después va a `ruta`. */
async function abreConCuenta(navegador, ruta, cambios = null, opciones = {}) {
  const abierta = await abrePagina(navegador, 'ayuda.html', { estado: cuentaDePrueba(), antes: anotaComoLlega, ...opciones });
  if (cambios) await cambiaLaPartida(abierta.pagina, cambios);
  await abierta.pagina.goto(`${ORIGEN}/${ruta}`);
  await abierta.pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'));
  await apartaLosAvisos(abierta.pagina);
  return abierta;
}

/**
 * Corre antes que el sitio: anota si la tira ya estaba puesta en el momento en que la página se mostró, que es
 * cuando el portal le quita a la página la marca de «cargando».
 */
function anotaComoLlega() {
  let cargando = false;
  new MutationObserver((cambios, observador) => {
    const raiz = document.documentElement;
    if (!raiz) return;
    if (raiz.classList.contains('cargando245')) { cargando = true; return; }
    if (!cargando) return;
    const tira = document.querySelector('#medidor-dia');
    window.__tiraAlMostrar = tira ? !tira.hidden && tira.querySelector('.md-cuenta').textContent !== '' : null;
    observador.disconnect();
  }).observe(document, { attributes: true, subtree: true, attributeFilter: ['class'] });
}

// ------------------------------------------------------------ la tira

/** Lo que se ve de la tira del medidor; null si la página no la muestra. */
const leeLaTira = (pagina) => pagina.evaluate(() => {
  const tira = document.querySelector('#medidor-dia');
  if (!tira || tira.hidden || !tira.getClientRects().length) return null;
  const barra = tira.querySelector('.md-barra'), relleno = barra.querySelector('i');
  const caja = (elemento) => elemento.getBoundingClientRect();
  return {
    cuenta: tira.querySelector('.md-cuenta').textContent,
    nota: tira.querySelector('.md-nota').textContent,
    titulo: tira.querySelector('.md-titulo').textContent,
    llena: tira.classList.contains('lleno'),
    ahora: Number(barra.getAttribute('aria-valuenow')),
    maximo: Number(barra.getAttribute('aria-valuemax')),
    relleno: caja(barra).width ? caja(relleno).width / caja(barra).width : 0,
    anchoDeLaBarra: caja(barra).width,
    cabe: caja(tira).left >= 0 && caja(tira).right <= document.documentElement.clientWidth + 0.5 && tira.scrollWidth <= tira.clientWidth + 1,
    arriba: caja(tira).top + scrollY,
    llegoPuesta: window.__tiraAlMostrar,
  };
});

const texto = (pagina, selector) => pagina.evaluate((s) => { const e = document.querySelector(s); return e && !e.hidden ? e.textContent : ''; }, selector);

/** La tira dice que van `pagados` Mitopuntos de los del día. */
function revisaLaTira(tira, pagados, donde) {
  if (!tira) { fallas.push(donde + ': no se ve la tira del medidor'); return; }
  revisa(tira.titulo === 'Medidor de hoy', `${donde}: la tira se llama «Medidor de hoy» (${tira.titulo})`);
  revisa(tira.cuenta === `${conComas(pagados)} de ${conComas(TOPE)} MP`, `${donde}: la tira dice «${conComas(pagados)} de ${conComas(TOPE)} MP» (dice «${tira.cuenta}»)`);
  revisa(tira.ahora === pagados && tira.maximo === TOPE, `${donde}: la barra anuncia ${pagados} de ${TOPE} (${tira.ahora} de ${tira.maximo})`);
  revisa(Math.abs(tira.relleno - pagados / TOPE) < 0.02, `${donde}: la barra va llena al ${Math.round(100 * pagados / TOPE)} % (${Math.round(100 * tira.relleno)} %)`);
  revisa(tira.llena === (pagados === TOPE), `${donde}: la tira ${pagados === TOPE ? 'se marca' : 'no se marca'} como llena`);
  revisa(tira.cabe && tira.anchoDeLaBarra >= 120, `${donde}: la tira cabe en la pantalla y su barra se ve (${Math.round(tira.anchoDeLaBarra)} px)`);
  revisa(tira.llegoPuesta === true, `${donde}: la tira ya estaba puesta cuando la página se mostró`);
  const nota = pagados === TOPE ? /^¡Lleno! Los juegos siguen dando récords, estrellas y discos/ : pagados === 0
    ? new RegExp(`^Los juegos te dan hasta ${conComas(TOPE)} Mitopuntos al día`)
    : new RegExp(`^Te quedan ${conComas(TOPE - pagados)} Mitopuntos por ganar hoy`);
  revisa(nota.test(tira.nota), `${donde}: bajo la barra dice lo que sigue (dice «${tira.nota}»)`);
}

// ------------------------------------------------------------ jugar

const marcoDelJuego = async (pagina) => (await (await pagina.waitForSelector('#applet iframe')).contentFrame());
const terminaLaPartida = (marco) => marco.waitForFunction(() => window.__mj.fin && document.querySelector('#otra'), null, { timeout: ESPERA_DEL_FIN });

/** Pulsa «Jugar», espera a que el juego arranque y devuelve su marco. */
async function empiezaAJugar(pagina) {
  await pagina.click('#jugar');
  const marco = await marcoDelJuego(pagina);
  await esperaElJuego(marco);
  return marco;
}

/** «Jugar otra vez» dentro del juego, hasta que la partida nueva está en marcha. */
async function juegaOtraVez(marco) {
  await marco.click('#otra');
  await marco.waitForFunction(() => window.__mj.estado === 'jugando' && !window.__mj.fin, null, { timeout: 60000 });
}

/** Espera el final de la partida y a que el portal la anote. Devuelve lo que ganó, lo que anunció la tarjeta y el aviso. */
async function finDeLaPartida(pagina, marco, partidasAntes) {
  await terminaLaPartida(marco);
  await pagina.waitForFunction((antes) => window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).stats.games > antes, partidasAntes, { timeout: 10000 });
  return {
    premio: await marco.evaluate(() => window.__mj.fin.mitopuntos),
    puntos: await marco.evaluate(() => window.__mj.fin.puntos),
    anunciado: await marco.evaluate(() => { const linea = document.querySelector('.tarjeta.fin .mp'); return linea ? linea.textContent.trim() : ''; }),
    nota: await marco.evaluate(() => { const nota = document.querySelector('.tarjeta.fin .nota'); return nota ? nota.textContent : ''; }),
    aviso: await texto(pagina, '#aviso'),
  };
}

// ------------------------------------------------------------ las pruebas

async function elSalon(navegador, pantalla, nombre) {
  const salon = await abreConCuenta(navegador, 'juegos.html', null, pantalla);
  const { pagina } = salon;
  revisaLaTira(await leeLaTira(pagina), 0, `Salón (${nombre})`);
  const subtitulo = await texto(pagina, '.titulo-pag h1 + p');
  revisa(subtitulo === '27 juegos en 3D que llenan tu medidor de hoy · y el Gran Tablero, con su Cofre aparte', `Salón (${nombre}): el subtítulo cuenta la regla nueva («${subtitulo}»)`);
  const rotulos = await pagina.$$eval('.premio-juego', (todos) => todos.map((rotulo) => rotulo.textContent));
  revisa(rotulos.length === 27 && rotulos.every((rotulo) => rotulo === ''), `Salón (${nombre}): sin partidas hoy, ninguna tarjeta dice que pagó`);
  const ordenada = await pagina.evaluate(() => {
    const tira = document.querySelector('#medidor-dia'), escena = document.querySelector('.escena22'), irA = document.querySelector('.ir-a');
    return irA.getBoundingClientRect().bottom <= tira.getBoundingClientRect().top + 1 && tira.getBoundingClientRect().bottom <= escena.getBoundingClientRect().top + 1;
  });
  revisa(ordenada, `Salón (${nombre}): la tira va entre los accesos y la ilustración`);
  revisa(salon.errores.length === 0, `Salón (${nombre}) sin errores: ` + salon.errores.join(' | '));
  await salon.cierra();
}

async function unaPartidaPaga(navegador, pantalla, nombre) {
  const juego = await abreConCuenta(navegador, PAGINA_DEL_JUEGO, null, pantalla);
  const { pagina } = juego;
  const antes = await leeLaPartida(pagina);
  revisaLaTira(await leeLaTira(pagina), 0, `juego (${nombre}), al llegar`);
  revisa((await texto(pagina, '#premios-hoy')) === `Te quedan ${conComas(TOPE)} Mitopuntos en tu medidor de hoy.`, `juego (${nombre}): «Hoy» dice cuánto queda en el medidor`);
  const bajoElJuego = await pagina.evaluate(() => {
    const tira = document.querySelector('#medidor-dia');
    return tira.previousElementSibling.classList.contains('applet') && tira.getBoundingClientRect().top >= tira.previousElementSibling.getBoundingClientRect().bottom;
  });
  revisa(bajoElJuego, `juego (${nombre}): la tira va justo debajo del recuadro del juego`);

  const marco = await empiezaAJugar(pagina);
  revisa((await marco.evaluate(() => window.__mj.J.datos.medidor.queda)) === TOPE, `juego (${nombre}): el juego recibe cuánto le queda al medidor`);
  const primera = await finDeLaPartida(pagina, marco, antes.partidas);
  const trasLaPrimera = await leeLaPartida(pagina);
  revisa(primera.premio > 0 && primera.premio < TOPE, `juego (${nombre}): la partida gana un premio que cabe en el medidor (${primera.premio})`);
  revisa(trasLaPrimera.mitopuntos === antes.mitopuntos + primera.premio, `juego (${nombre}): la partida paga sus ${primera.premio} Mitopuntos`);
  revisa(trasLaPrimera.experiencia + 1000 * trasLaPrimera.nivel > antes.experiencia + 1000 * antes.nivel, `juego (${nombre}): la partida con premio da experiencia`);
  revisa(trasLaPrimera.medidor.d === dia() && trasLaPrimera.medidor.n === primera.premio && trasLaPrimera.medidor.j[JUEGO] === primera.premio && trasLaPrimera.medidor.p === 1,
    `juego (${nombre}): el medidor guarda lo pagado hoy: ` + JSON.stringify(trasLaPrimera.medidor));
  revisa(primera.anunciado === `${conComas(primera.premio)} Mitopuntos`, `juego (${nombre}): la tarjeta final anuncia lo que se pagó, sin «hasta» («${primera.anunciado}»)`);
  revisa(primera.nota === `Te quedan ${conComas(TOPE - primera.premio)} Mitopuntos por ganar hoy.`, `juego (${nombre}): la tarjeta final dice cuánto queda («${primera.nota}»)`);
  revisa(primera.aviso.includes(`ganaste ${conComas(primera.premio)} Mitopuntos.`), `juego (${nombre}): el aviso dice lo ganado («${primera.aviso}»)`);
  revisaLaTira(await leeLaTira(pagina), primera.premio, `juego (${nombre}), tras una partida`);
  revisa((await texto(pagina, '#premios-hoy')) === `Te quedan ${conComas(TOPE - primera.premio)} Mitopuntos en tu medidor de hoy.`, `juego (${nombre}): «Hoy» baja con la partida`);

  await marco.evaluate(() => { window.__sinRecargar = true; });
  await juegaOtraVez(marco);
  const segunda = await finDeLaPartida(pagina, marco, trasLaPrimera.partidas);
  const trasLaSegunda = await leeLaPartida(pagina);
  const pagado = primera.premio + segunda.premio;
  revisa(await marco.evaluate(() => window.__sinRecargar === true), `juego (${nombre}): «Jugar otra vez» arranca sin recargar`);
  revisa(trasLaSegunda.mitopuntos === antes.mitopuntos + pagado && trasLaSegunda.medidor.n === pagado && trasLaSegunda.medidor.p === 2,
    `juego (${nombre}): la segunda partida suma al mismo medidor: ` + JSON.stringify(trasLaSegunda.medidor));
  revisa(segunda.nota === `Te quedan ${conComas(TOPE - pagado)} Mitopuntos por ganar hoy.`, `juego (${nombre}): la tarjeta de la segunda partida ya descuenta la primera («${segunda.nota}»)`);
  revisaLaTira(await leeLaTira(pagina), pagado, `juego (${nombre}), tras dos partidas`);
  revisa(juego.errores.length === 0, `juego (${nombre}) sin errores: ` + juego.errores.join(' | '));

  // El Salón y las diarias cuentan lo mismo.
  await pagina.goto(`${ORIGEN}/juegos.html`);
  await pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'));
  revisaLaTira(await leeLaTira(pagina), pagado, `Salón (${nombre}), tras dos partidas`);
  revisa((await texto(pagina, `.premio-juego[data-j="${JUEGO}"]`)) === `+${conComas(pagado)} MP hoy`, `Salón (${nombre}): la tarjeta del juego dice lo que pagó hoy`);
  await pagina.goto(`${ORIGEN}/diarias.html`);
  await pagina.waitForSelector('#diarias-dyn .lo-demas');
  const renglon = await pagina.$$eval('#diarias-dyn .lo-demas li', (renglones) => (renglones.find((r) => /Medidor de los juegos/.test(r.textContent)) || { textContent: '' }).textContent);
  revisa(renglon.includes(`${conComas(pagado)} de ${conComas(TOPE)} Mitopuntos ganados hoy`) && !/Ya lo hiciste/.test(renglon), `diarias (${nombre}): el renglón del medidor dice lo ganado y sigue pendiente («${renglon}»)`);
  revisa(!/partidas con premio/.test(await texto(pagina, '#diarias-dyn')), `diarias (${nombre}): ya no se cuentan partidas con premio`);
  await juego.cierra();
}

async function elMedidorSeLlena(navegador) {
  // Sin nadie al mando, la partida de prueba gana poco: al medidor le falta lo mínimo que paga un juego.
  const FALTABAN = 50, YA_DIERON_EXPERIENCIA = REGLAS.partidasConExperiencia;
  const juego = await abreConCuenta(navegador, PAGINA_DEL_JUEGO, {
    medidor: { d: dia(), n: TOPE - FALTABAN, p: YA_DIERON_EXPERIENCIA, j: { lava: TOPE - FALTABAN } },
  });
  const { pagina } = juego;
  const antes = await leeLaPartida(pagina);
  revisaLaTira(await leeLaTira(pagina), TOPE - FALTABAN, 'medidor casi lleno, al llegar');

  const marco = await empiezaAJugar(pagina);
  const recortada = await finDeLaPartida(pagina, marco, antes.partidas);
  const trasLlenarlo = await leeLaPartida(pagina);
  revisa(recortada.premio > FALTABAN, `la partida gana más de lo que cabe (${recortada.premio})`);
  revisa(trasLlenarlo.medidor.n === TOPE && trasLlenarlo.medidor.j[JUEGO] === FALTABAN, 'al medidor entra solo lo que cabía: ' + JSON.stringify(trasLlenarlo.medidor));
  revisa(trasLlenarlo.mitopuntos === antes.mitopuntos + FALTABAN, `se cobra solo lo que cabía (${trasLlenarlo.mitopuntos - antes.mitopuntos})`);
  revisa(trasLlenarlo.experiencia === antes.experiencia && trasLlenarlo.nivel === antes.nivel, 'pasadas las partidas con experiencia del día, otra partida con premio no da más');
  revisa(recortada.anunciado === `${conComas(FALTABAN)} Mitopuntos` && /^¡Llenaste tu medidor de hoy!/.test(recortada.nota), `la tarjeta final anuncia lo que cabía y que el medidor se llenó («${recortada.anunciado}» · «${recortada.nota}»)`);
  revisa(recortada.aviso.includes(`ganaste ${conComas(FALTABAN)} Mitopuntos, lo que le faltaba a tu medidor de hoy. ¡Lo llenaste!`), `el aviso dice que el medidor se llenó («${recortada.aviso}»)`);
  revisaLaTira(await leeLaTira(pagina), TOPE, 'medidor recién lleno');
  revisa((await texto(pagina, '#premios-hoy')) === 'Tu medidor de hoy está lleno. ¡Sigue jugando por tu récord!', '«Hoy» dice que el medidor está lleno');

  // Con el medidor lleno: nada de Mitopuntos, pero la partida cuenta y el récord se guarda.
  await pagina.evaluate((juegoDelRecord) => {
    const cuenta = localStorage.getItem('mitopia_sesion'), partida = window.MITOPIA_CLASICA.lee(cuenta);
    delete partida.clasico.records[juegoDelRecord];
    if (partida.clasico.recordsTalento) delete partida.clasico.recordsTalento[juegoDelRecord];
    window.MITOPIA_CLASICA.escribe(cuenta, partida);
  }, JUEGO);
  await juegaOtraVez(marco);
  const sinPremio = await finDeLaPartida(pagina, marco, trasLlenarlo.partidas);
  const alFinal = await leeLaPartida(pagina);
  revisa(sinPremio.premio > 0 && alFinal.mitopuntos === trasLlenarlo.mitopuntos && alFinal.medidor.n === TOPE, `con el medidor lleno la partida no paga (${alFinal.mitopuntos - trasLlenarlo.mitopuntos})`);
  revisa(alFinal.partidas === trasLlenarlo.partidas + 1, 'con el medidor lleno la partida se cuenta');
  const marcas = await pagina.evaluate((juegoDelRecord) => {
    const clasico = window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).clasico;
    return [clasico.records, clasico.recordsTalento || {}].map((tabla) => (tabla[juegoDelRecord] || {}).p || 0);
  }, JUEGO);
  revisa(Math.max(...marcas) === sinPremio.puntos && sinPremio.puntos > 0, `con el medidor lleno el récord se guarda (${marcas} · ${sinPremio.puntos} puntos)`);
  revisa(sinPremio.anunciado === '' && /^Tu medidor de hoy ya está lleno/.test(sinPremio.nota), `la tarjeta final no anuncia Mitopuntos y explica por qué («${sinPremio.anunciado}» · «${sinPremio.nota}»)`);
  revisa(/Tu medidor de hoy ya está lleno: esta partida cuenta para tu récord/.test(sinPremio.aviso) && /¡Nuevo récord personal/.test(sinPremio.aviso),
    `el aviso dice que el medidor está lleno y que hubo récord («${sinPremio.aviso}»)`);
  revisaLaTira(await leeLaTira(pagina), TOPE, 'medidor lleno, tras otra partida');
  revisa(juego.errores.length === 0, 'medidor lleno sin errores: ' + juego.errores.join(' | '));

  await pagina.goto(`${ORIGEN}/diarias.html`);
  await pagina.waitForSelector('#diarias-dyn .lo-demas');
  const renglon = await pagina.$$eval('#diarias-dyn .lo-demas li', (renglones) => (renglones.find((r) => /Medidor de los juegos/.test(r.textContent)) || { textContent: '' }).textContent);
  revisa(/Ya lo hiciste hoy/.test(renglon), `diarias: con el medidor lleno el renglón queda hecho («${renglon}»)`);
  await juego.cierra();
}

async function elDiaSiguiente(navegador) {
  const salon = await abreConCuenta(navegador, 'juegos.html', { medidor: { d: dia(-1), n: TOPE, p: REGLAS.partidasConExperiencia, j: { [JUEGO]: TOPE } } });
  revisaLaTira(await leeLaTira(salon.pagina), 0, 'al día siguiente');
  revisa((await texto(salon.pagina, `.premio-juego[data-j="${JUEGO}"]`)) === '', 'al día siguiente las tarjetas empiezan sin pagos');
  await salon.cierra();
}

async function unDiaDoble(navegador) {
  // Lo que en-linea.js deja en el dispositivo cuando JROV mueve la palanca y programa un día de premio doble.
  const PALANCA = 80000, EN_DOS_HORAS = new Date(Date.now() + 72e5).toISOString();
  const abierta = await abreConCuenta(navegador, 'ayuda.html');
  const { pagina } = abierta;
  await pagina.evaluate(([tope, hasta]) => localStorage.setItem('mitopia_mundo', JSON.stringify({ t: Date.now(), m: {
    hora: new Date().toISOString(), palancas: { tope }, doble: { juegos: true, ruedas: false, hasta } } })), [PALANCA, EN_DOS_HORAS]);
  await pagina.goto(`${ORIGEN}/${PAGINA_DEL_JUEGO}`);
  await pagina.waitForFunction(() => !document.documentElement.classList.contains('cargando245'));
  await apartaLosAvisos(pagina);
  const antes = await leeLaPartida(pagina), alLlegar = await leeLaTira(pagina);
  revisa(alLlegar && alLlegar.cuenta === `0 de ${conComas(PALANCA * 2)} MP`, `día doble: el tope es el doble de la palanca (${alLlegar && alLlegar.cuenta})`);
  const marco = await empiezaAJugar(pagina);
  const partida = await finDeLaPartida(pagina, marco, antes.partidas), despues = await leeLaPartida(pagina);
  revisa(partida.premio > 0 && despues.mitopuntos === antes.mitopuntos + partida.premio * 2, `día doble: se cobra el doble de ${partida.premio} (${despues.mitopuntos - antes.mitopuntos})`);
  revisa(partida.anunciado === `${conComas(partida.premio * 2)} Mitopuntos` && partida.nota.startsWith('¡Premio doble! Te quedan '), `día doble: la tarjeta final anuncia lo mismo («${partida.anunciado}» · «${partida.nota}»)`);
  revisa(partida.aviso.includes(`ganaste ${conComas(partida.premio * 2)} Mitopuntos con el premio doble de hoy.`), `día doble: el aviso lo dice («${partida.aviso}»)`);
  if (process.env.CAPTURAS) await pagina.screenshot({ path: `${process.env.CAPTURAS}/juego-dia-doble.png` });
  revisa(abierta.errores.length === 0, 'día doble sin errores: ' + abierta.errores.join(' | '));
  await abierta.cierra();
}

/** El Gran Tablero no lleva la tira; quien llega sin cuenta y la Escalada, sí. */
async function dondeSaleYDondeNo(navegador) {
  for (const ruta of ['juegos.html', `juego.html?hoja=${JUEGO}`]) {
    const deVisita = await abrePagina(navegador, ruta, { antes: anotaComoLlega });
    await deVisita.pagina.waitForSelector('.invita-visita');
    revisaLaTira(await leeLaTira(deVisita.pagina), 0, `de visita, ${ruta}`);
    revisa(deVisita.errores.length === 0, `de visita, ${ruta} sin errores: ` + deVisita.errores.join(' | '));
    await deVisita.cierra();
  }
  const tablero = await abreConCuenta(navegador, 'juego.html?hoja=tablero');
  revisa((await tablero.pagina.locator('#medidor-dia').count()) === 0, 'el Gran Tablero no lleva la tira: su premio es el Cofre');
  revisa(/Cofre del Gran Árbol/.test(await texto(tablero.pagina, '#premios-hoy')), 'en el Gran Tablero «Hoy» sigue hablando del Cofre');
  revisa(tablero.errores.length === 0, 'Gran Tablero sin errores: ' + tablero.errores.join(' | '));
  await tablero.cierra();

  const escalada = await abreConCuenta(navegador, 'juego.html?hoja=escalada');
  revisaLaTira(await leeLaTira(escalada.pagina), 0, 'la Escalada');
  revisa(escalada.errores.length === 0, 'la Escalada sin errores: ' + escalada.errores.join(' | '));
  await escalada.cierra();
}

(async () => {
  const navegador = await abreNavegador();
  try {
    // Cada recorrido lleva su propio navegador limpio: van a la vez para que la prueba tarde lo que tarda el más largo.
    await Promise.all([
      elSalon(navegador, {}, 'computadora').then(() => elSalon(navegador, CELULAR, 'celular')).then(() => dondeSaleYDondeNo(navegador)).then(() => elDiaSiguiente(navegador)),
      unaPartidaPaga(navegador, { ancho: 1280, alto: 900 }, 'computadora'),
      unaPartidaPaga(navegador, CELULAR, 'celular'),
      elMedidorSeLlena(navegador).then(() => unDiaDoble(navegador)),
    ]);
  } catch (error) {
    fallas.push(String(error && error.stack || error).slice(0, 600));
  } finally {
    await navegador.close();
  }
  console.log(fallas.length ? 'MAL\n · ' + fallas.join('\n · ') : 'OK: el medidor del día, a la vista y cobrando');
  process.exit(fallas.length ? 1 : 0);
})();
