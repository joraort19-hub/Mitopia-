// Prueba de punta a punta de la Aventura del Centro de Mitopía (v26.1), con el sitio tal como se publica (portal + juego en su marco):
//   · de visita: la página se abre sin cuenta, el sendero muestra qué está abierto, se juega un nivel con un Mitpet
//     de muestra, las estrellas se ven en el sendero y no se guarda nada;
//   · con cuenta: las estrellas se guardan con la partida, cada estrella nueva paga sus Mitopuntos una sola vez,
//     al volver a la página siguen ahí, y con las estrellas que pide se abre el duelo con el guardián.
//
//   NODE_PATH=<donde esté playwright> node aventura.cjs
const { ORIGEN, abreNavegador, abrePagina, esperaElJuego, juegaElBot, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');
const AVENTURAS = require('../../juegos3d/src/datos/aventuras.json');
const SENDEROS = require('../datos/senderos.json');

const TIERRA = 'isla';
const NIVELES = AVENTURAS.tierras[TIERRA].niveles, GUARDIAN = AVENTURAS.tierras[TIERRA].guardian.nombre, PREMIOS = AVENTURAS.premios;
// Lo que el portal le pasa al juego (?j3d=…): sin cuenta atrás, sin sonido y por WebGL2.
const PAGINA = `${SENDEROS[TIERRA].pagina}?j3d=${encodeURIComponent('rapido&mudo&gl')}`;
const ESPERA_DEL_FIN = 300000;
const INTENTOS = 3;               // el bot casi siempre logra el nivel 1 a la primera; se le dan tres
const ESTRELLAS_POR_NIVEL = 3;    // las que da un nivel (src/aventura/reglas.js del motor)

const fallas = [];
const revisa = (condicion, queSeEsperaba) => { if (!condicion) fallas.push(queSeEsperaba); };

const texto = (pagina, selector) => pagina.evaluate((s) => { const e = document.querySelector(s); return e && !e.hidden ? e.textContent : ''; }, selector);
const partida = (pagina) => pagina.evaluate(() => window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')));

/** Cómo se ve cada parada del sendero: cerrada, con estrellas, elegida, y cuántas estrellas tiene encendidas. */
const sendero = (pagina) => pagina.evaluate(() => Array.from(document.querySelectorAll('.av-parada')).map((parada) => ({
  cerrada: parada.classList.contains('cerrada'), ganada: parada.classList.contains('ganada'), elegida: parada.classList.contains('elegida'),
  estrellas: parada.querySelectorAll('.av-estrellas .si').length, dice: parada.getAttribute('aria-label'),
})));

const abiertas = (paradas) => paradas.map((parada, i) => (parada.cerrada ? 0 : i + 1)).filter(Boolean);
const elegida = (paradas) => paradas.findIndex((parada) => parada.elegida) + 1;

/** Pulsa «Jugar este nivel», espera a que el juego arranque y devuelve su marco. */
async function empiezaAJugar(pagina) {
  await pagina.click('#jugar');
  const marco = await (await pagina.waitForSelector('#applet iframe')).contentFrame();
  await esperaElJuego(marco);
  return marco;
}

/** El bot juega el nivel hasta que termina. Devuelve lo que el juego reportó. */
async function juegaElNivel(pagina, marco) {
  const limite = Date.now() + ESPERA_DEL_FIN;
  try {
    while (Date.now() < limite) {
      await juegaElBot(pagina, marco);
      const fin = await marco.evaluate(() => window.__mj.fin && document.querySelector('#otra') ? window.__mj.fin : null);
      if (fin) return fin;
      await pagina.waitForTimeout(60);
    }
    throw new Error('el nivel no terminó a tiempo');
  } finally {
    await pagina.mouse.up();
  }
}

/** Juega el nivel abierto hasta ganar estrellas, repitiendo con «Jugar otra vez». Devuelve lo reportado en cada partida. */
async function juegaHastaGanar(pagina, marco) {
  const partidas = [];
  for (let intento = 1; intento <= INTENTOS; intento++) {
    partidas.push(await juegaElNivel(pagina, marco));
    if (partidas[partidas.length - 1].estrellas > 0) break;
    await marco.click('#otra');
    await marco.waitForFunction(() => window.__mj.estado === 'jugando' && !window.__mj.fin, null, { timeout: 60000 });
  }
  return partidas;
}

const esperaElAviso = (pagina, patron) => pagina.waitForFunction((fuente) => new RegExp(fuente).test(document.querySelector('#aviso').textContent), patron.source, { timeout: 10000 });

async function deVisita(navegador) {
  const abierta = await abrePagina(navegador, PAGINA, { ancho: 1000, alto: 800 });
  const { pagina } = abierta;
  await pagina.waitForSelector('.av-parada.elegida');
  revisa(pagina.url().startsWith(`${ORIGEN}/${SENDEROS[TIERRA].pagina}`), 'de visita, la página de la Aventura se queda abierta');
  revisa((await pagina.getAttribute('.invita-visita a.btn', 'href')) === `entrar.html?volver=${SENDEROS[TIERRA].pagina}`, 'la página invita a crear cuenta y volver a ella');

  const alLlegar = await sendero(pagina);
  const sinPedir = NIVELES.map((nivel, i) => (nivel.pide === 0 ? i + 1 : 0)).filter(Boolean);
  revisa(alLlegar.length === NIVELES.length, `el sendero tiene ${NIVELES.length} paradas`);
  revisa(JSON.stringify(abiertas(alLlegar)) === JSON.stringify(sinPedir), 'al empezar están abiertos los niveles que no piden estrellas: ' + abiertas(alLlegar));
  revisa(elegida(alLlegar) === 1, 'al empezar está elegido el nivel 1');
  revisa((await texto(pagina, '#av-titulo')) === `Nivel 1 · ${NIVELES[0].titulo}`, 'la ficha dice el nivel elegido: ' + await texto(pagina, '#av-titulo'));
  revisa((await texto(pagina, '#av-meta')) === NIVELES[0].di, 'la ficha dice la meta del nivel');
  revisa(await pagina.locator('#av-marco').isHidden(), 'el juego no se ve hasta pulsar «Jugar»');
  revisa(/^0 de 30 estrellas/.test(await texto(pagina, '#av-juntas')), 'el avance empieza en 0 de 30: ' + await texto(pagina, '#av-juntas'));

  const cerrado = NIVELES.findIndex((nivel) => nivel.pide > 0) + 1;
  await pagina.click(`.av-parada[data-nivel="${cerrado}"]`);
  revisa(new RegExp(`Se abre con ${NIVELES[cerrado - 1].pide} estrellas`).test(await texto(pagina, '#av-estado')), 'un nivel cerrado dice con cuántas estrellas se abre: ' + await texto(pagina, '#av-estado'));
  revisa(await pagina.locator('#jugar').isHidden(), 'un nivel cerrado no se puede jugar');
  const duelo = await sendero(pagina).then((paradas) => paradas[NIVELES.length - 1]);
  revisa(duelo.cerrada && /Se abre con 18 estrellas/.test(duelo.dice), 'el duelo dice lo que pide: ' + duelo.dice);

  await pagina.click('.av-parada[data-nivel="1"]');
  const marco = await empiezaAJugar(pagina);
  const pedido = await marco.evaluate(() => { const { visita, aventura, juego } = window.__mj.J.datos; return { visita, aventura, juego }; });
  revisa(pedido.visita === true && pedido.juego === NIVELES[0].juego, 'el juego del nivel se abre de visita: ' + JSON.stringify(pedido));
  revisa(pedido.aventura && pedido.aventura.tierra === TIERRA && pedido.aventura.nivel === 1, 'el juego recibe qué nivel es: ' + JSON.stringify(pedido.aventura));
  const partidas = await juegaHastaGanar(pagina, marco), ganadas = partidas[partidas.length - 1].estrellas;
  revisa(ganadas > 0, `el bot logra el nivel 1 en ${INTENTOS} intentos: ` + JSON.stringify(partidas));
  await esperaElAviso(pagina, /Nivel 1 superado/);
  const aviso = await texto(pagina, '#aviso');
  revisa(/Con tu cuenta se guardan tus estrellas/.test(aviso) && !/Mitopuntos/.test(aviso), 'de visita el aviso no promete Mitopuntos e invita a la cuenta: ' + aviso);
  const despues = await sendero(pagina);
  revisa(despues[0].ganada && despues[0].estrellas === ganadas, `la parada 1 muestra las ${ganadas} estrellas ganadas: ` + JSON.stringify(despues[0]));
  const guardado = await pagina.evaluate(() => Object.keys(localStorage).filter((clave) => /^mitopia_(v1:|sesion|cuentas)/.test(clave)));
  revisa(guardado.length === 0, 'de visita no se guarda cuenta ni partida: ' + guardado.join(', '));
  revisa(abierta.errores.length === 0, 'Aventura de visita sin errores: ' + abierta.errores.join(' | '));
  await abierta.cierra();
}

async function conCuenta(navegador) {
  const abierta = await abrePagina(navegador, PAGINA, { estado: cuentaDePrueba(), ancho: 1000, alto: 800 });
  const { pagina } = abierta;
  await pagina.waitForSelector('.av-parada.elegida');
  await apartaLosAvisos(pagina);
  revisa((await pagina.locator('.invita-visita').count()) === 0, 'con cuenta no sale la invitación de visita');

  // Un nivel jugado: las estrellas nuevas pagan y se guardan.
  const antes = await partida(pagina);
  const marco = await empiezaAJugar(pagina);
  revisa((await marco.evaluate(() => window.__mj.J.datos.visita)) !== true, 'con cuenta el nivel no se juega de visita');
  const partidas = await juegaHastaGanar(pagina, marco), ganadas = partidas[partidas.length - 1].estrellas;
  revisa(ganadas > 0, `el bot logra el nivel 1 en ${INTENTOS} intentos: ` + JSON.stringify(partidas));
  await esperaElAviso(pagina, /Nivel 1 superado/);
  const trasGanar = await partida(pagina);
  const subioDeNivel = trasGanar.level !== antes.level;       // subir de nivel da Mitopuntos aparte
  revisa(JSON.stringify(trasGanar.clasico.aventuras[TIERRA]) === JSON.stringify(NIVELES.map((nivel, i) => (i === 0 ? ganadas : 0))), 'las estrellas se guardan con la partida: ' + JSON.stringify(trasGanar.clasico.aventuras));
  revisa(subioDeNivel || trasGanar.coins === antes.coins + ganadas * PREMIOS.porEstrella, `cada estrella nueva paga ${PREMIOS.porEstrella} Mitopuntos: de ${antes.coins} a ${trasGanar.coins} con ${ganadas}`);
  revisa(trasGanar.stats.games === (antes.stats.games | 0) + partidas.length, 'cada partida de un nivel cuenta como partida jugada');
  revisa(new RegExp(`\\+${(ganadas * PREMIOS.porEstrella).toLocaleString('es-MX')} Mitopuntos`).test(await texto(pagina, '#aviso')), 'el aviso dice el premio: ' + await texto(pagina, '#aviso'));
  revisa(new RegExp(`^${ganadas} de 30 estrellas`).test(await texto(pagina, '#av-juntas')), 'el avance cuenta las estrellas: ' + await texto(pagina, '#av-juntas'));

  // El mismo nivel otra vez: solo paga lo que mejore.
  await marco.evaluate(() => { window.__sinRecargar = true; });
  await marco.click('#otra');
  await marco.waitForFunction(() => window.__mj.estado === 'jugando' && !window.__mj.fin, null, { timeout: 60000 });
  const otraVez = await juegaElNivel(pagina, marco);
  await pagina.waitForFunction((jugadas) => window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).stats.games === jugadas, trasGanar.stats.games + 1, { timeout: 10000 });
  const trasRepetir = await partida(pagina), mejora = Math.max(0, otraVez.estrellas - ganadas);
  revisa(await marco.evaluate(() => window.__sinRecargar === true), '«Jugar otra vez» repite el nivel sin recargar');
  revisa(trasRepetir.clasico.aventuras[TIERRA][0] === ganadas + mejora, 'repetir un nivel nunca baja sus estrellas: ' + JSON.stringify(trasRepetir.clasico.aventuras[TIERRA]));
  revisa(trasRepetir.level !== trasGanar.level || trasRepetir.coins === trasGanar.coins + mejora * PREMIOS.porEstrella, `repetir solo paga las estrellas que mejoran (${mejora}): de ${trasGanar.coins} a ${trasRepetir.coins}`);

  // Al volver, las estrellas siguen ahí y toca el nivel que sigue.
  await pagina.reload();
  await pagina.waitForSelector('.av-parada.elegida');
  await apartaLosAvisos(pagina);
  const alVolver = await sendero(pagina);
  revisa(alVolver[0].estrellas === ganadas + mejora && alVolver[0].ganada, 'al volver, la parada 1 conserva sus estrellas');
  revisa(elegida(alVolver) === 2, 'al volver está elegido el nivel que sigue: ' + elegida(alVolver));

  // Con las estrellas que pide, el duelo se abre; vencer al guardián paga su premio una sola vez.
  await ponEstrellas(pagina, NIVELES.map((nivel, i) => (i < NIVELES.length - 1 ? 2 : 0)));
  const casiTodo = await sendero(pagina);
  revisa(abiertas(casiTodo).length === NIVELES.length, 'con 2 estrellas en cada nivel se abre todo el camino: ' + abiertas(casiTodo));
  revisa(elegida(casiTodo) === NIVELES.length, 'toca el duelo, que es el único sin estrellas');
  revisa((await texto(pagina, '#av-de')) === `El duelo con ${GUARDIAN}`, 'la ficha presenta el duelo: ' + await texto(pagina, '#av-de'));
  revisa(new RegExp(`El duelo con ${GUARDIAN} ya está abierto`).test(await texto(pagina, '#av-falta')), 'el avance avisa que el duelo ya está abierto: ' + await texto(pagina, '#av-falta'));
  const antesDelDuelo = await partida(pagina);
  const marcoDelDuelo = await empiezaAJugar(pagina);
  const duelos = await juegaHastaGanar(pagina, marcoDelDuelo), delDuelo = duelos[duelos.length - 1].estrellas;
  revisa(delDuelo > 0, `el bot vence a ${GUARDIAN} en ${INTENTOS} intentos: ` + JSON.stringify(duelos));
  await esperaElAviso(pagina, new RegExp(`Venciste a ${GUARDIAN}`));
  const trasElDuelo = await partida(pagina);
  revisa(trasElDuelo.level !== antesDelDuelo.level || trasElDuelo.coins === antesDelDuelo.coins + delDuelo * PREMIOS.porEstrella + PREMIOS.porGuardian,
    `vencer al guardián paga sus estrellas y ${PREMIOS.porGuardian} más: de ${antesDelDuelo.coins} a ${trasElDuelo.coins} con ${delDuelo}`);
  revisa(new RegExp(`Venciste a ${GUARDIAN}`).test(await texto(pagina, '#av-falta')), 'el avance celebra el duelo ganado: ' + await texto(pagina, '#av-falta'));

  revisa(abierta.errores.length === 0, 'Aventura con cuenta sin errores: ' + abierta.errores.join(' | '));
  await abierta.cierra();
}

/** Deja guardadas las estrellas de cada nivel, como si ya se hubieran ganado, y abre la página otra vez. */
async function ponEstrellas(pagina, estrellas) {
  await pagina.evaluate(({ tierra, estrellas }) => {
    const cuenta = localStorage.getItem('mitopia_sesion'), guardada = window.MITOPIA_CLASICA.lee(cuenta);
    guardada.clasico.aventuras = { ...guardada.clasico.aventuras, [tierra]: estrellas };
    window.MITOPIA_CLASICA.escribe(cuenta, guardada);
  }, { tierra: TIERRA, estrellas });
  await pagina.reload();
  await pagina.waitForSelector('.av-parada.elegida');
  await apartaLosAvisos(pagina);
}

/** En un celular el sendero ocupa todo el ancho y las paradas, con sus estrellas, no se enciman ni se salen del mapa. */
async function enCelular(navegador) {
  const abierta = await abrePagina(navegador, PAGINA, { estado: cuentaDePrueba(), ancho: 360, alto: 740, celular: true });
  const { pagina } = abierta;
  await pagina.waitForSelector('.av-parada.elegida');
  // Una parada cerrada no enseña estrellas: con todo el camino ganado se ven las diez hileras.
  await ponEstrellas(pagina, NIVELES.map(() => ESTRELLAS_POR_NIVEL));
  const medidas = await pagina.evaluate(() => {
    const caja = (elemento) => { const r = elemento.getBoundingClientRect(); return { x: r.left, y: r.top, ancho: r.width, alto: r.height }; };
    return {
      mapa: caja(document.querySelector('.av-sendero')), paradas: Array.from(document.querySelectorAll('.av-parada')).map(caja),
      estrellas: Array.from(document.querySelectorAll('.av-parada .av-estrellas')).map(caja),
      pagina: document.documentElement.scrollWidth, ventana: innerWidth,
    };
  });
  const cabeEnElMapa = (cosa) => cosa.x >= medidas.mapa.x && cosa.x + cosa.ancho <= medidas.mapa.x + medidas.mapa.ancho && cosa.y >= medidas.mapa.y && cosa.y + cosa.alto <= medidas.mapa.y + medidas.mapa.alto;
  revisa(medidas.pagina <= medidas.ventana, `en celular la página no se desborda a lo ancho: ${medidas.pagina} de ${medidas.ventana}`);
  medidas.paradas.forEach((parada, i) => {
    revisa(cabeEnElMapa(parada), `en celular la parada ${i + 1} queda dentro del mapa`);
    revisa(medidas.estrellas[i].ancho > 0, `en celular la parada ${i + 1} enseña sus estrellas`);
    revisa(cabeEnElMapa(medidas.estrellas[i]), `en celular las estrellas de la parada ${i + 1} no las corta el borde del mapa`);
    revisa(parada.ancho >= 40 && parada.alto >= 40, `en celular la parada ${i + 1} mide al menos 40 px para el dedo: ${parada.ancho}`);
    medidas.paradas.slice(i + 1).forEach((otra, j) => {
      const separadas = parada.x + parada.ancho <= otra.x || otra.x + otra.ancho <= parada.x || parada.y + parada.alto <= otra.y || otra.y + otra.alto <= parada.y;
      revisa(separadas, `en celular las paradas ${i + 1} y ${i + j + 2} no se enciman`);
    });
  });
  revisa(abierta.errores.length === 0, 'Aventura en celular sin errores: ' + abierta.errores.join(' | '));
  await abierta.cierra();
}

(async () => {
  const navegador = await abreNavegador();
  try {
    await deVisita(navegador);
    await conCuenta(navegador);
    await enCelular(navegador);
  } catch (error) {
    fallas.push(String(error).slice(0, 400));
  } finally {
    await navegador.close();
  }
  console.log(fallas.length ? 'MAL\n · ' + fallas.join('\n · ') : 'OK: la Aventura de visita, con cuenta y en celular');
  process.exit(fallas.length ? 1 : 0);
})();
