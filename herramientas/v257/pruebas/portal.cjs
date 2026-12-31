// Prueba de punta a punta de la v25.7, con el sitio tal como se publica (portal + juego dentro de su marco):
//   · de visita: el Salón y los juegos se abren sin cuenta, se juega con un Mitpet de muestra, la partida paga y se
//     guarda en el dispositivo, y el Gran Tablero también se abre;
//   · con cuenta: la partida paga sus Mitopuntos, cuenta como partida con premio y «Jugar otra vez» no recarga.
//
//   NODE_PATH=<donde esté playwright> node portal.cjs
const { ORIGEN, abreNavegador, abrePagina, esperaElJuego, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const JUEGO = 'trineo';
// Lo que el portal le pasa al juego (?j3d=…): sin cuenta atrás, sin sonido, por WebGL2 y con partidas de 5 segundos.
const PAGINA_DEL_JUEGO = `juego.html?hoja=${JUEGO}&j3d=${encodeURIComponent('rapido&mudo&gl&dur=5')}`;
const ESPERA_DEL_FIN = 120000;

const fallas = [];
const revisa = (condicion, queSeEsperaba) => { if (!condicion) fallas.push(queSeEsperaba); };

const marcoDelJuego = async (pagina) => (await (await pagina.waitForSelector('#applet iframe')).contentFrame());
const texto = (pagina, selector) => pagina.evaluate((s) => { const e = document.querySelector(s); return e && !e.hidden ? e.textContent : ''; }, selector);

/** Pulsa «Jugar», espera a que el juego arranque y devuelve su marco. */
async function empiezaAJugar(pagina) {
  await pagina.click('#jugar');
  const marco = await marcoDelJuego(pagina);
  await esperaElJuego(marco);
  return marco;
}

const terminaLaPartida = (marco) => marco.waitForFunction(() => window.__mj.fin && document.querySelector('#otra'), null, { timeout: ESPERA_DEL_FIN });

async function deVisita(navegador) {
  const salon = await abrePagina(navegador, 'juegos.html');
  await salon.pagina.waitForSelector('.invita-visita');
  revisa(salon.pagina.url() === `${ORIGEN}/juegos.html`, 'de visita, el Salón de juegos se queda abierto');
  revisa((await salon.pagina.getAttribute('.invita-visita a.btn', 'href')) === 'adoptar.html', 'el Salón invita a adoptar');
  revisa(salon.errores.length === 0, 'Salón de visita sin errores: ' + salon.errores.join(' | '));
  await salon.cierra();

  const juego = await abrePagina(navegador, PAGINA_DEL_JUEGO);
  const { pagina } = juego;
  await pagina.waitForSelector('.invita-visita');
  revisa(/Mitopuntos en tu medidor de hoy/.test(await texto(pagina, '#premios-hoy')), 'la página del juego dice cuánto se puede ganar hoy');
  const marco = await empiezaAJugar(pagina);
  const quienJuega = await marco.evaluate(() => { const { pet } = window.__mj.J.datos; return { especie: pet.species, nombre: pet.name }; });
  const especies = await pagina.evaluate(() => Object.keys(window.MDAT.esp));
  revisa(especies.includes(quienJuega.especie) && quienJuega.nombre, 'el Mitpet de muestra es una especie de Mitopía: ' + JSON.stringify(quienJuega));
  await terminaLaPartida(marco);
  const premio = await marco.evaluate(() => window.__mj.fin.mitopuntos);
  revisa(premio > 0 && (await marco.locator('.tarjeta.fin .mp').count()) === 1 && !/cuenta/i.test(await marco.textContent('.tarjeta.fin')), 'la tarjeta final anuncia los Mitopuntos y no pide una cuenta');
  await pagina.waitForFunction(() => /ganaste/.test(document.querySelector('#aviso').textContent), null, { timeout: 10000 });
  const suya = await pagina.evaluate(() => { const { coins, clasico } = window.MITOPIA_CLASICA.lee('visita'); return { coins, medidor: clasico.medidor.n }; });
  revisa(suya.coins >= premio && suya.medidor === premio, `lo que gana quien llega sin cuenta se guarda en su dispositivo: ${premio} y ${JSON.stringify(suya)}`);
  revisa(juego.errores.length === 0, 'juego de visita sin errores: ' + juego.errores.join(' | '));
  await juego.cierra();

  const tablero = await abrePagina(navegador, 'juego.html?hoja=tablero');
  await tablero.pagina.waitForSelector('.invita-visita');
  await tablero.pagina.click('#jugar');
  await marcoDelJuego(tablero.pagina);
  revisa(tablero.pagina.url() === `${ORIGEN}/juego.html?hoja=tablero`, 'de visita, el Gran Tablero también se abre');
  revisa(tablero.errores.length === 0, 'Gran Tablero de visita sin errores: ' + tablero.errores.join(' | '));
  await tablero.cierra();
}

async function conCuenta(navegador) {
  const juego = await abrePagina(navegador, PAGINA_DEL_JUEGO, { estado: cuentaDePrueba() });
  const { pagina } = juego;
  const mitopuntos = () => pagina.evaluate(() => window.MITOPIA_CLASICA.lee(localStorage.getItem('mitopia_sesion')).coins);
  await pagina.waitForSelector('#jugar');
  await apartaLosAvisos(pagina);
  revisa((await pagina.locator('.invita-visita').count()) === 0, 'con cuenta no sale la invitación de visita');
  const antes = await mitopuntos();
  const marco = await empiezaAJugar(pagina);
  await terminaLaPartida(marco);
  const premio = await marco.evaluate(() => window.__mj.fin.mitopuntos);
  await pagina.waitForFunction(() => /ganaste/.test(document.querySelector('#aviso').textContent), null, { timeout: 10000 });
  revisa(premio > 0 && (await mitopuntos()) === antes + premio, `la partida paga sus ${premio} Mitopuntos`);
  const tope = Number(await pagina.getAttribute('#medidor-dia .md-barra', 'aria-valuemax'));
  const quedan = (tope - premio).toLocaleString('es-MX');
  revisa((await texto(pagina, '#premios-hoy')).includes(`Te quedan ${quedan} Mitopuntos en tu medidor de hoy`), 'el premio entra al medidor del día');

  await marco.evaluate(() => { window.__sinRecargar = true; });
  await marco.click('#otra');
  await marco.waitForFunction(() => window.__mj.estado === 'jugando' && !window.__mj.fin, null, { timeout: 60000 });
  revisa(await marco.evaluate(() => window.__sinRecargar === true), '«Jugar otra vez» arranca sin recargar');
  revisa(juego.errores.length === 0, 'juego con cuenta sin errores: ' + juego.errores.join(' | '));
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
  console.log(fallas.length ? 'MAL\n · ' + fallas.join('\n · ') : 'OK: de visita y con cuenta');
  process.exit(fallas.length ? 1 : 0);
})();
