// Prueba de punta a punta de las Aventuras por tierra, con el sitio tal como se publica (portal + juego en su marco).
// En la primera tierra que se pida (el Centro de Mitopía, si no se dice otra), el recorrido completo:
//   · de visita: la página se abre sin cuenta, el sendero muestra qué está abierto, se juega un nivel con un Mitpet
//     de muestra, las estrellas se ven en el sendero y no se guarda nada;
//   · con cuenta: las estrellas se guardan con la partida, cada estrella nueva paga sus Mitopuntos una sola vez,
//     al volver a la página siguen ahí, y con las estrellas que pide se abre el duelo con el guardián.
// En todas las tierras: el Salón y el mapa de la tierra llevan a su Aventura, la página trae su sendero, el duelo
// abre su juego y, en un celular, las paradas no se enciman ni se salen del mapa.
//
//   NODE_PATH=<donde esté playwright> node aventura.cjs [tierra…]
const { ORIGEN, abreNavegador, abrePagina, esperaElJuego, juegaElBot, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');
const AVENTURAS = require('../../juegos3d/src/datos/aventuras.json');
const SENDEROS = require('../datos/senderos.json');

const PREMIOS = AVENTURAS.premios;
// Lo que el portal le pasa al juego (?j3d=…): sin cuenta atrás, sin sonido y por WebGL2.
const AL_JUEGO = `&j3d=${encodeURIComponent('rapido&mudo&gl')}`;
const ESPERA_DEL_FIN = 300000;
const ESPERA_DE_LA_ENTRADA = 5000;
const INTENTOS = 3;               // el bot casi siempre logra el nivel 1 a la primera; se le dan tres
const ESTRELLAS_POR_NIVEL = 3;    // las que da un nivel (src/aventura/reglas.js del motor)
const VECES_QUE_GUARDA = 3;       // intentos de dejar guardadas las estrellas de una tierra

/** Lo que la prueba necesita saber de una Aventura: sus niveles, su guardián y las páginas que tocan a esa tierra. */
function aventuraDe(tierra) {
  const { niveles, guardian } = AVENTURAS.tierras[tierra], { pagina, enElMapa } = SENDEROS[tierra];
  return { tierra, niveles, guardian: guardian.nombre, pagina, enElMapa, abre: pagina + AL_JUEGO, estrellas: niveles.length * ESTRELLAS_POR_NIVEL };
}

const fallas = [];
let revisando = '';               // la tierra que se está revisando, para decir en cuál falló
const revisa = (condicion, queSeEsperaba) => { if (!condicion) fallas.push(`${revisando}: ${queSeEsperaba}`); };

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

async function deVisita(navegador, aventura) {
  const { tierra, niveles } = aventura;
  const abierta = await abrePagina(navegador, aventura.abre, { ancho: 1000, alto: 800 });
  const { pagina } = abierta;
  await pagina.waitForSelector('.av-parada.elegida');
  revisa(pagina.url().startsWith(`${ORIGEN}/${aventura.pagina}`), 'de visita, la página de la Aventura se queda abierta');
  revisa((await pagina.getAttribute('.invita-visita a.btn', 'href')) === `entrar.html?volver=${encodeURIComponent(aventura.pagina)}`, 'la página invita a crear cuenta y volver a ella');

  const alLlegar = await sendero(pagina);
  const sinPedir = niveles.map((nivel, i) => (nivel.pide === 0 ? i + 1 : 0)).filter(Boolean);
  revisa(alLlegar.length === niveles.length, `el sendero tiene ${niveles.length} paradas`);
  revisa(JSON.stringify(abiertas(alLlegar)) === JSON.stringify(sinPedir), 'al empezar están abiertos los niveles que no piden estrellas: ' + abiertas(alLlegar));
  revisa(elegida(alLlegar) === 1, 'al empezar está elegido el nivel 1');
  revisa((await texto(pagina, '#av-titulo')) === `Nivel 1 · ${niveles[0].titulo}`, 'la ficha dice el nivel elegido: ' + await texto(pagina, '#av-titulo'));
  revisa((await texto(pagina, '#av-meta')) === niveles[0].di, 'la ficha dice la meta del nivel');
  revisa(await pagina.locator('#av-marco').isHidden(), 'el juego no se ve hasta pulsar «Jugar»');
  revisa((await texto(pagina, '#av-juntas')) === `0 de ${aventura.estrellas} estrellas`, 'el avance empieza en cero: ' + await texto(pagina, '#av-juntas'));

  const cerrado = niveles.findIndex((nivel) => nivel.pide > 0) + 1;
  await pagina.click(`.av-parada[data-nivel="${cerrado}"]`);
  revisa(new RegExp(`Se abre con ${niveles[cerrado - 1].pide} estrellas`).test(await texto(pagina, '#av-estado')), 'un nivel cerrado dice con cuántas estrellas se abre: ' + await texto(pagina, '#av-estado'));
  revisa(await pagina.locator('#jugar').isHidden(), 'un nivel cerrado no se puede jugar');
  const duelo = await sendero(pagina).then((paradas) => paradas[niveles.length - 1]);
  revisa(duelo.cerrada && duelo.dice.includes(`Se abre con ${niveles[niveles.length - 1].pide} estrellas`), 'el duelo dice lo que pide: ' + duelo.dice);

  await pagina.click('.av-parada[data-nivel="1"]');
  const marco = await empiezaAJugar(pagina);
  const pedido = await marco.evaluate(() => { const { visita, aventura, juego } = window.__mj.J.datos; return { visita, aventura, juego }; });
  revisa(pedido.visita === true && pedido.juego === niveles[0].juego, 'el juego del nivel se abre de visita: ' + JSON.stringify(pedido));
  revisa(pedido.aventura && pedido.aventura.tierra === tierra && pedido.aventura.nivel === 1, 'el juego recibe qué nivel es: ' + JSON.stringify(pedido.aventura));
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

async function conCuenta(navegador, aventura) {
  const { tierra, niveles, guardian } = aventura;
  const abierta = await abrePagina(navegador, aventura.abre, { estado: cuentaDePrueba(), ancho: 1000, alto: 800 });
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
  revisa(JSON.stringify(trasGanar.clasico.aventuras[tierra]) === JSON.stringify(niveles.map((nivel, i) => (i === 0 ? ganadas : 0))), 'las estrellas se guardan con la partida: ' + JSON.stringify(trasGanar.clasico.aventuras));
  revisa(subioDeNivel || trasGanar.coins === antes.coins + ganadas * PREMIOS.porEstrella, `cada estrella nueva paga ${PREMIOS.porEstrella} Mitopuntos: de ${antes.coins} a ${trasGanar.coins} con ${ganadas}`);
  revisa(trasGanar.stats.games === (antes.stats.games | 0) + partidas.length, 'cada partida de un nivel cuenta como partida jugada');
  revisa(new RegExp(`\\+${(ganadas * PREMIOS.porEstrella).toLocaleString('es-MX')} Mitopuntos`).test(await texto(pagina, '#aviso')), 'el aviso dice el premio: ' + await texto(pagina, '#aviso'));
  revisa((await texto(pagina, '#av-juntas')) === `${ganadas} de ${aventura.estrellas} estrellas`, 'el avance cuenta las estrellas: ' + await texto(pagina, '#av-juntas'));

  // El mismo nivel otra vez: solo paga lo que mejore.
  await marco.evaluate(() => { window.__sinRecargar = true; });
  await marco.click('#otra');
  await marco.waitForFunction(() => window.__mj.estado === 'jugando' && !window.__mj.fin, null, { timeout: 60000 });
  const otraVez = await juegaElNivel(pagina, marco);
  await pagina.waitForFunction((jugadas) => window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).stats.games === jugadas, trasGanar.stats.games + 1, { timeout: 10000 });
  const trasRepetir = await partida(pagina), mejora = Math.max(0, otraVez.estrellas - ganadas);
  revisa(await marco.evaluate(() => window.__sinRecargar === true), '«Jugar otra vez» repite el nivel sin recargar');
  revisa(trasRepetir.clasico.aventuras[tierra][0] === ganadas + mejora, 'repetir un nivel nunca baja sus estrellas: ' + JSON.stringify(trasRepetir.clasico.aventuras[tierra]));
  revisa(trasRepetir.level !== trasGanar.level || trasRepetir.coins === trasGanar.coins + mejora * PREMIOS.porEstrella, `repetir solo paga las estrellas que mejoran (${mejora}): de ${trasGanar.coins} a ${trasRepetir.coins}`);

  // Al volver, las estrellas siguen ahí y toca el nivel que sigue.
  await pagina.reload();
  await pagina.waitForSelector('.av-parada.elegida');
  await apartaLosAvisos(pagina);
  const alVolver = await sendero(pagina);
  revisa(alVolver[0].estrellas === ganadas + mejora && alVolver[0].ganada, 'al volver, la parada 1 conserva sus estrellas');
  revisa(elegida(alVolver) === 2, 'al volver está elegido el nivel que sigue: ' + elegida(alVolver));

  // Con las estrellas que pide, el duelo se abre; vencer al guardián paga su premio una sola vez.
  await ponEstrellas(pagina, tierra, niveles.map((nivel, i) => (i < niveles.length - 1 ? 2 : 0)));
  const casiTodo = await sendero(pagina);
  revisa(abiertas(casiTodo).length === niveles.length, 'con 2 estrellas en cada nivel se abre todo el camino: ' + abiertas(casiTodo));
  revisa(elegida(casiTodo) === niveles.length, 'toca el duelo, que es el único sin estrellas');
  revisa((await texto(pagina, '#av-de')) === `El duelo con ${guardian}`, 'la ficha presenta el duelo: ' + await texto(pagina, '#av-de'));
  revisa(new RegExp(`El duelo con ${guardian} ya está abierto`).test(await texto(pagina, '#av-falta')), 'el avance avisa que el duelo ya está abierto: ' + await texto(pagina, '#av-falta'));
  const antesDelDuelo = await partida(pagina);
  const marcoDelDuelo = await empiezaAJugar(pagina);
  const duelos = await juegaHastaGanar(pagina, marcoDelDuelo), delDuelo = duelos[duelos.length - 1].estrellas;
  revisa(delDuelo > 0, `el bot vence a ${guardian} en ${INTENTOS} intentos: ` + JSON.stringify(duelos));
  await esperaElAviso(pagina, new RegExp(`Venciste a ${guardian}`));
  const trasElDuelo = await partida(pagina);
  revisa(trasElDuelo.level !== antesDelDuelo.level || trasElDuelo.coins === antesDelDuelo.coins + delDuelo * PREMIOS.porEstrella + PREMIOS.porGuardian,
    `vencer al guardián paga sus estrellas y ${PREMIOS.porGuardian} más: de ${antesDelDuelo.coins} a ${trasElDuelo.coins} con ${delDuelo}`);
  revisa(new RegExp(`Venciste a ${guardian}`).test(await texto(pagina, '#av-falta')), 'el avance celebra el duelo ganado: ' + await texto(pagina, '#av-falta'));

  revisa(abierta.errores.length === 0, 'Aventura con cuenta sin errores: ' + abierta.errores.join(' | '));
  await abierta.cierra();
}

/**
 * Deja guardadas las estrellas de cada nivel, como si ya se hubieran ganado, y abre la página otra vez. Al salir de una
 * página el portal guarda la partida que tiene en memoria, y a veces lo hace encima de esto: entonces se repite.
 */
async function ponEstrellas(pagina, tierra, estrellas) {
  for (let vez = 1; vez <= VECES_QUE_GUARDA; vez++) {
    await pagina.evaluate(({ tierra, estrellas }) => {
      const cuenta = localStorage.getItem('mitopia_sesion'), guardada = window.MITOPIA_CLASICA.lee(cuenta);
      guardada.clasico.aventuras = { ...guardada.clasico.aventuras, [tierra]: estrellas };
      window.MITOPIA_CLASICA.escribe(cuenta, guardada);
    }, { tierra, estrellas });
    await pagina.reload();
    await pagina.waitForSelector('.av-parada.elegida');
    const guardadas = (await partida(pagina)).clasico.aventuras;
    if (JSON.stringify(guardadas && guardadas[tierra]) === JSON.stringify(estrellas)) { await apartaLosAvisos(pagina); return; }
  }
  throw new Error(`No se pudieron guardar las estrellas de ${tierra}`);
}

// Una parada es un círculo; sus estrellas, un renglón.
const centroDe = (caja) => ({ x: caja.x + caja.ancho / 2, y: caja.y + caja.alto / 2 });
const distanciaDelCentro = (parada, punto) => Math.hypot(centroDe(parada).x - punto.x, centroDe(parada).y - punto.y);
const seTocan = (una, otra) => una.x < otra.x + otra.ancho && otra.x < una.x + una.ancho && una.y < otra.y + otra.alto && otra.y < una.y + una.alto;

/** En un celular el sendero ocupa todo el ancho y las paradas, con sus estrellas, no se enciman ni se salen del mapa. */
async function enCelular(navegador, { abre, tierra, niveles }) {
  const abierta = await abrePagina(navegador, abre, { estado: cuentaDePrueba(), ancho: 360, alto: 740, celular: true });
  const { pagina } = abierta;
  await pagina.waitForSelector('.av-parada.elegida');
  // Una parada cerrada no enseña estrellas: con todo el camino ganado se ven las diez hileras.
  await ponEstrellas(pagina, tierra, niveles.map(() => ESTRELLAS_POR_NIVEL));
  const medidas = await pagina.evaluate(() => {
    const caja = (elemento) => { const r = elemento.getBoundingClientRect(); return { x: r.left, y: r.top, ancho: r.width, alto: r.height }; };
    return {
      mapa: caja(document.querySelector('.av-sendero>img')), paradas: Array.from(document.querySelectorAll('.av-parada')).map(caja),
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
    medidas.paradas.forEach((otra, j) => {
      if (j === i) return;
      if (j > i) {
        revisa(distanciaDelCentro(parada, centroDe(otra)) >= (parada.ancho + otra.ancho) / 2, `en celular las paradas ${i + 1} y ${j + 1} no se enciman`);
        revisa(!seTocan(medidas.estrellas[i], medidas.estrellas[j]), `en celular las estrellas de las paradas ${i + 1} y ${j + 1} no se enciman`);
      }
      const { x, y, ancho, alto } = medidas.estrellas[j], centro = centroDe(parada);
      const masCercano = { x: Math.min(Math.max(centro.x, x), x + ancho), y: Math.min(Math.max(centro.y, y), y + alto) };
      revisa(distanciaDelCentro(parada, masCercano) >= parada.ancho / 2, `en celular las estrellas de la parada ${j + 1} no tapan la parada ${i + 1}`);
    });
  });
  revisa(abierta.errores.length === 0, 'Aventura en celular sin errores: ' + abierta.errores.join(' | '));
  await abierta.cierra();
}

/** El Salón de juegos y el mapa de la tierra llevan a su Aventura; con el camino andado, el duelo abre su juego. */
async function llevaASuDuelo(navegador, aventura) {
  const { tierra, niveles, guardian } = aventura, duelo = niveles[niveles.length - 1];
  const abierta = await abrePagina(navegador, aventura.abre, { estado: cuentaDePrueba(), ancho: 1000, alto: 800 });
  const { pagina } = abierta;
  await pagina.waitForSelector('.av-parada.elegida');
  revisa((await sendero(pagina)).length === niveles.length, `el sendero tiene ${niveles.length} paradas`);
  const rotas = await pagina.evaluate(() => Array.from(document.images).filter((imagen) => imagen.complete && !imagen.naturalWidth).map((imagen) => imagen.src));
  revisa(rotas.length === 0, 'todas las imágenes de la página cargan: ' + rotas.join(', '));

  await ponEstrellas(pagina, tierra, niveles.map((nivel, i) => (i < niveles.length - 1 ? ESTRELLAS_POR_NIVEL : 0)));
  revisa((await texto(pagina, '#av-de')) === `El duelo con ${guardian}`, 'la ficha presenta el duelo: ' + await texto(pagina, '#av-de'));
  const marco = await empiezaAJugar(pagina);
  const pedido = await marco.evaluate(() => { const { aventura: nivel, juego } = window.__mj.J.datos; return { nivel, juego }; });
  revisa(pedido.juego === duelo.juego && pedido.nivel && pedido.nivel.tierra === tierra && pedido.nivel.nivel === niveles.length, 'el duelo abre su juego: ' + JSON.stringify(pedido));

  for (const desde of ['juegos.html', aventura.enElMapa]) {
    await pagina.goto(`${ORIGEN}/${desde}`);
    await apartaLosAvisos(pagina);
    // la página se muestra entera cuando los tesoros ya pintaron, un momento después de cargar
    const entrada = pagina.locator(`:is(#aventuras, .av-entrada) a[href="${aventura.pagina}"]`);
    const aLaVista = await entrada.waitFor({ state: 'visible', timeout: ESPERA_DE_LA_ENTRADA }).then(() => true, () => false);
    revisa(aLaVista, `${desde} lleva a la Aventura`);
  }
  revisa(abierta.errores.length === 0, 'sin errores: ' + abierta.errores.join(' | '));
  await abierta.cierra();
}

(async () => {
  const pedidas = process.argv.slice(2), tierras = pedidas.length ? pedidas : Object.keys(AVENTURAS.tierras);
  const navegador = await abreNavegador();
  try {
    for (const [i, tierra] of tierras.entries()) {
      const aventura = aventuraDe(tierra), antes = fallas.length;
      revisando = tierra;
      if (i === 0) {
        await deVisita(navegador, aventura);
        await conCuenta(navegador, aventura);
      }
      await llevaASuDuelo(navegador, aventura);
      await enCelular(navegador, aventura);
      console.log(`${tierra}: ${fallas.length === antes ? 'bien' : 'con fallas'}`);
    }
  } catch (error) {
    fallas.push(`${revisando}: ${String(error).slice(0, 400)}`);
  } finally {
    await navegador.close();
  }
  console.log(fallas.length ? 'MAL\n · ' + fallas.join('\n · ') : `OK: ${tierras.length} Aventuras de visita, con cuenta y en celular`);
  process.exit(fallas.length ? 1 : 0);
})();
