// Prueba de punta a punta de la v25.7, con el sitio tal como se publica (portal + juego dentro de su marco):
//   · de visita: el Salón de juegos y un juego se abren sin cuenta, se juega con un Mitpet de muestra, el final
//     invita a crear cuenta, no se guarda nada y el Gran Tablero manda a crear la cuenta;
//   · con cuenta: la partida paga sus Mitopuntos, cuenta como partida con premio y «Jugar otra vez» no recarga.
//
//   NODE_PATH=<donde esté playwright> node portal.cjs
const { ORIGEN, abreNavegador, abrePagina, esperaElJuego, cuentaDePrueba } = require('../../juegos3d/prueba/arnes.cjs');

const JUEGO = 'trineo';
// Lo que el portal le pasa al juego (?j3d=…): sin cuenta atrás, sin sonido, por WebGL2 y con partidas de 5 segundos.
const PAGINA_DEL_JUEGO = `juego-${JUEGO}.html?j3d=${encodeURIComponent('rapido&mudo&gl&dur=5')}`;
const ESPERA_DEL_FIN = 120000;

const fallas = [];
const revisa = (condicion, queSeEsperaba) => { if (!condicion) fallas.push(queSeEsperaba); };

const marcoDelJuego = async (pagina) => (await (await pagina.waitForSelector('#applet iframe')).contentFrame());
const texto = (pagina, selector) => pagina.evaluate((s) => { const e = document.querySelector(s); return e && !e.hidden ? e.textContent : ''; }, selector);

/** Con cuenta, al llegar salen cartas y tarjetitas de premio que tapan la página: se apartan para tocar lo de abajo. */
async function apartaLosAvisos(pagina) {
  await pagina.waitForSelector('.dlg, .avisos236', { timeout: 4000 }).catch(() => { /* hoy no salió ninguno */ });
  await pagina.evaluate(() => document.querySelectorAll('.dlg, .avisos236').forEach((aviso) => aviso.remove()));
}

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
  revisa((await salon.pagina.getAttribute('.invita-visita a.btn', 'href')) === 'entrar.html?volver=juegos.html', 'el Salón invita a crear cuenta y volver a él');
  revisa(salon.errores.length === 0, 'Salón de visita sin errores: ' + salon.errores.join(' | '));
  await salon.cierra();

  const juego = await abrePagina(navegador, PAGINA_DEL_JUEGO);
  const { pagina } = juego;
  await pagina.waitForSelector('.invita-visita');
  revisa((await texto(pagina, '#premios-hoy')) === 'Los premios piden cuenta', 'la página del juego dice que los premios piden cuenta');
  const marco = await empiezaAJugar(pagina);
  const quienJuega = await marco.evaluate(() => { const { visita, pet } = window.__mj.J.datos; return { visita, especie: pet.species, nombre: pet.name }; });
  const especies = await pagina.evaluate(() => Object.keys(window.MDAT.esp));
  revisa(quienJuega.visita === true, 'el juego sabe que se juega de visita');
  revisa(especies.includes(quienJuega.especie) && quienJuega.nombre, 'el Mitpet de muestra es una especie de Mitopía: ' + JSON.stringify(quienJuega));
  await terminaLaPartida(marco);
  revisa(/de visita/.test(await marco.textContent('.tarjeta.fin .nota')), 'la tarjeta final dice que se jugó de visita');
  revisa((await marco.locator('.tarjeta.fin .mp').count()) === 0, 'de visita la tarjeta final no anuncia Mitopuntos');
  revisa(await pagina.locator('#aviso').isHidden(), 'al terminar, la página no pone otro aviso encima de la tarjeta final');
  const guardado = await pagina.evaluate(() => Object.keys(localStorage).filter((clave) => /^mitopia_(v1:|sesion|cuentas)/.test(clave)));
  revisa(guardado.length === 0, 'de visita no se guarda cuenta ni partida: ' + guardado.join(', '));
  revisa(juego.errores.length === 0, 'juego de visita sin errores: ' + juego.errores.join(' | '));
  await juego.cierra();

  const tablero = await abrePagina(navegador, 'juego-tablero.html');
  await tablero.pagina.waitForSelector('.invita-visita');
  await Promise.all([tablero.pagina.waitForURL('**/entrar.html?volver=juego-tablero.html'), tablero.pagina.click('#jugar')]);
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
  revisa((await marco.evaluate(() => window.__mj.J.datos.visita)) !== true, 'con cuenta el juego no se juega de visita');
  await terminaLaPartida(marco);
  const premio = await marco.evaluate(() => window.__mj.fin.mitopuntos);
  await pagina.waitForFunction(() => /ganaste/.test(document.querySelector('#aviso').textContent), null, { timeout: 10000 });
  revisa(premio > 0 && (await mitopuntos()) === antes + premio, `la partida paga sus ${premio} Mitopuntos`);
  revisa(/Te quedan 2 partidas con premio/.test(await texto(pagina, '#premios-hoy')), 'cuenta como una de las tres partidas con premio');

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
