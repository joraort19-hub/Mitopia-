// Prueba de punta a punta de los talentos de especie (v25.9), con el sitio tal como se publica:
//   · de visita: la página del juego explica el talento que conviene y se juega sin talento;
//   · con cuenta: la página dice quién entra y cómo le va, se puede entrar con otra criatura o sin talento, el juego
//     recibe el vínculo y arranca con el talento en su grado, y los récords se guardan aparte con y sin talento;
//   · el Salón de juegos, la ficha de la criatura, el Salón de la fama del dispositivo y el Refugio muestran lo suyo.
//
//   NODE_PATH=<donde esté playwright> node talentos.cjs
const { abreNavegador, abrePagina, esperaElJuego, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');
const TABLA = require('../../juegos3d/src/datos/talentos.json');

// La cuenta de prueba tiene a Grifito (pelusi, Suerte), Ziggy (zig, Zancada) y Pipo (pipin, Aletas); acompaña Grifito.
const JUEGO = 'lava';                              // le conviene Zancada: el talento de Ziggy
const ZIGGY = 1;
const VINCULO_DE_NIVEL_3 = 120;                    // puntos de vínculo: el nivel 2 pide 30 y el 3 pide 100
// Lo que el portal le pasa al juego (?j3d=…): sin cuenta atrás, sin sonido, por WebGL2 y con partidas de 5 segundos.
const PARA_EL_JUEGO = `j3d=${encodeURIComponent('rapido&mudo&gl&dur=5')}`;
const PAGINA_DEL_JUEGO = `juego.html?hoja=${JUEGO}&${PARA_EL_JUEGO}`;
const ESPERA_DEL_FIN = 120000;
const JUEGOS_DE_ZANCADA = Object.keys(TABLA.juegos).filter((juego) => TABLA.juegos[juego].talento === 'zancada').sort();

const fallas = [];
const revisa = (condicion, queSeEsperaba) => { if (!condicion) fallas.push(queSeEsperaba); };

const texto = (pagina, selector) => pagina.evaluate((s) => { const e = document.querySelector(s); return e && !e.hidden ? e.textContent : ''; }, selector);
const partida = (pagina) => pagina.evaluate(() => window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')));

/** Deja a una criatura de la cuenta con esos puntos de vínculo y vuelve a cargar la página. */
async function ponVinculo(pagina, criatura, puntos) {
  await pagina.evaluate(([i, vin]) => {
    const cuenta = localStorage.getItem('mitopia_sesion'), guardada = window.MITOPIA_CLASICA.lee(cuenta);
    guardada.pets[i].vin = vin;
    window.MITOPIA_CLASICA.escribe(cuenta, guardada);
  }, [criatura, puntos]);
  await pagina.reload();
  await apartaLosAvisos(pagina);
}

/** Pulsa «Jugar», espera a que el juego arranque y devuelve su marco. */
async function empiezaAJugar(pagina) {
  await pagina.click('#jugar');
  const marco = await (await pagina.waitForSelector('#applet iframe')).contentFrame();
  await esperaElJuego(marco);
  return marco;
}

const terminaLaPartida = (marco) => marco.waitForFunction(() => window.__mj.fin && document.querySelector('#otra'), null, { timeout: ESPERA_DEL_FIN });

/** Con qué entró la criatura al juego: lo que el portal mandó y lo que el juego hizo con eso. */
const comoEntro = (marco) => marco.evaluate(() => {
  const { J } = window.__mj, chip = document.querySelector('#h-talento');
  return { vinculo: J.datos.vinculo, sinTalento: J.datos.sinTalento, grado: J.talento.grado, chip: chip.hidden ? '' : chip.textContent.trim() };
});

async function deVisita(navegador) {
  const juego = await abrePagina(navegador, PAGINA_DEL_JUEGO);
  const { pagina } = juego;
  await pagina.waitForSelector('.invita-visita');
  revisa(/Talento que conviene: Zancada/.test(await texto(pagina, '.talento259 h2')), 'de visita, la página dice qué talento conviene');
  revisa(/Entra con un Mitpet de este talento/.test(await texto(pagina, '#talento-dyn')), 'de visita, explica cómo se consigue el talento');
  const entro = await comoEntro(await empiezaAJugar(pagina));
  revisa(entro.grado === 0 && entro.chip === '', 'de visita se juega sin talento: ' + JSON.stringify(entro));
  revisa(juego.errores.length === 0, 'juego de visita sin errores: ' + juego.errores.join(' | '));
  await juego.cierra();
}

/** La página del juego antes de jugar: quién entra, cómo le va y con quién más se puede entrar. */
async function eligeConQuienEntrar(pagina) {
  revisa(/Grifito entra a jugar/.test(await texto(pagina, '#talento-dyn')), 'la página dice que entra la criatura que acompaña');
  revisa(/su talento no cuenta en este juego/.test(await texto(pagina, '.tal-entra')), 'a Grifito (Suerte) su talento no le cuenta en un juego de Zancada');
  revisa((await pagina.locator('#entra-sin-talento').count()) === 0, 'sin talento que cuente no se ofrece «Entrar sin talento»');
  const otras = await pagina.$$eval('.tal-opc', (opciones) => opciones.map((opcion) => opcion.getAttribute('href')));
  revisa(JSON.stringify(otras) === JSON.stringify([`juego.html?hoja=${JUEGO}&accion=activa&i=1`, `juego.html?hoja=${JUEGO}&accion=activa&i=2`]), 'ofrece entrar con las otras dos criaturas: ' + otras);
  revisa(/despierta con el vínculo en nivel 2 \(va en el 1\)/.test(await texto(pagina, `.tal-opc[href$="i=${ZIGGY}"]`)), 'a Ziggy, recién llegado, el talento todavía le duerme');

  await ponVinculo(pagina, ZIGGY, VINCULO_DE_NIVEL_3);
  revisa(await pagina.locator(`.tal-opc.cuenta[href$="i=${ZIGGY}"]`).count() === 1, 'con vínculo de nivel 3, Ziggy sale resaltado: su talento cuenta');
  await Promise.all([pagina.waitForNavigation(), pagina.click(`.tal-opc[href$="i=${ZIGGY}"]`)]);
  await apartaLosAvisos(pagina);
  revisa(/Ziggy entra a jugar/.test(await texto(pagina, '#talento-dyn')), 'al tocar a Ziggy, es quien entra');
  revisa(/su talento cuenta \(vínculo nivel 3; mejora en el 4\)/.test(await texto(pagina, '.tal-entra')), 'la página dice que el talento de Ziggy cuenta y cuándo mejora');
}

async function juegaConTalento(pagina) {
  await pagina.goto(pagina.url().split('?')[0] + '?' + PARA_EL_JUEGO);
  await apartaLosAvisos(pagina);
  const marco = await empiezaAJugar(pagina);
  const entro = await comoEntro(marco);
  revisa(entro.vinculo === 3 && entro.grado === 1 && entro.chip === 'Zancada', 'el juego recibe el vínculo y arranca con el talento activo: ' + JSON.stringify(entro));
  revisa(await pagina.locator('#entra-sin-talento').isDisabled(), 'ya jugando, la casilla «Entrar sin talento» queda fija');
  await terminaLaPartida(marco);
  await pagina.waitForFunction(() => /con talento:/.test(document.querySelector('#record').textContent), null, { timeout: 10000 });
  const { records, recordsTalento } = (await partida(pagina)).clasico;
  revisa(recordsTalento && recordsTalento[JUEGO] && !records[JUEGO], 'la marca queda en los récords con talento y no en los de sin talento');
  revisa(/sin talento: aún no/.test(await texto(pagina, '#record')), '«Tu récord» dice que sin talento todavía no hay marca');
  if (recordsTalento[JUEGO].p > 0) revisa(/récord personal con talento/.test(await texto(pagina, '#aviso')), 'el aviso dice que el récord fue con talento');
}

async function juegaSinTalento(pagina) {
  await pagina.reload();
  await apartaLosAvisos(pagina);
  await pagina.check('#entra-sin-talento');
  const marco = await empiezaAJugar(pagina);
  const entro = await comoEntro(marco);
  revisa(entro.sinTalento === true && entro.grado === 0 && entro.chip === '', 'con la casilla marcada se juega sin talento: ' + JSON.stringify(entro));
  await terminaLaPartida(marco);
  await pagina.waitForFunction((juego) => !!window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).clasico.records[juego], JUEGO, { timeout: 10000 });
  revisa(/puntos.*con talento: .*puntos/.test(await texto(pagina, '#record')), '«Tu récord» muestra las dos marcas: ' + await texto(pagina, '#record'));
}

/** Las páginas que no son la del juego, con Ziggy (Zancada, vínculo de nivel 3) como la criatura que acompaña. */
async function lasDemasPaginas(pagina) {
  await pagina.goto(new URL('juegos.html', pagina.url()).href);
  const resaltados = await pagina.$$eval('.tal-linea.cuenta', (lineas) => lineas.map((linea) => linea.dataset.j).sort());
  revisa(JSON.stringify(resaltados) === JSON.stringify(JUEGOS_DE_ZANCADA), 'el Salón resalta los juegos donde cuenta el talento de Ziggy: ' + resaltados);
  revisa((await pagina.locator('.tal-linea .tal-chip').count()) === Object.keys(TABLA.juegos).length, 'cada juego del Salón lleva su etiqueta de talento');

  await pagina.goto(new URL('criatura.html', pagina.url()).href);
  const ficha = await texto(pagina, '.tal-ficha');
  revisa(/Talento: Zancada/.test(ficha) && /activo; mejora con el vínculo en nivel 4/.test(ficha), 'la ficha de Ziggy dice su talento y cómo va: ' + ficha);
  revisa((await pagina.locator('.tal-ficha a').count()) === JUEGOS_DE_ZANCADA.length, 'la ficha enlaza los juegos donde le conviene');

  for (const [direccion, categoria] of [['records.html', 'sin talento'], ['records.html?talento=1', 'con talento']]) {
    await pagina.goto(new URL(direccion, pagina.url()).href);
    const campeon = await pagina.$eval(`#records-dyn a[href="juego.html?hoja=${JUEGO}"]`, (enlace) => enlace.closest('tr').children[1].textContent);
    revisa(campeon === 'Prueba224', `el Salón de la fama ${categoria} tiene la marca de esa categoría: ${campeon}`);
    revisa((await texto(pagina, '.tal-pestanas [aria-current="page"]')).toLowerCase() === categoria, `la pestaña marcada es «${categoria}»`);
  }

  await pagina.goto(new URL('adoptar.html', pagina.url()).href);
  revisa((await pagina.locator('.tarjeta.cuna .tal-chip').count()) === Object.keys(TABLA.especies).length, 'cada especie del Refugio lleva su etiqueta de talento');
}

async function conCuenta(navegador) {
  const juego = await abrePagina(navegador, PAGINA_DEL_JUEGO, { estado: cuentaDePrueba(), ancho: 1000, alto: 800 });
  const { pagina } = juego;
  await pagina.waitForSelector('#jugar');
  await apartaLosAvisos(pagina);
  await eligeConQuienEntrar(pagina);
  await juegaConTalento(pagina);
  await juegaSinTalento(pagina);
  await lasDemasPaginas(pagina);
  revisa(juego.errores.length === 0, 'con cuenta, sin errores: ' + juego.errores.join(' | '));
  await juego.cierra();
}

(async () => {
  const navegador = await abreNavegador();
  try {
    await deVisita(navegador);
    await conCuenta(navegador);
  } catch (error) {
    fallas.push(String(error).slice(0, 400));
  } finally {
    await navegador.close();
  }
  console.log(fallas.length ? 'MAL\n · ' + fallas.join('\n · ') : 'OK: talentos de visita y con cuenta');
  process.exit(fallas.length ? 1 : 0);
})();
