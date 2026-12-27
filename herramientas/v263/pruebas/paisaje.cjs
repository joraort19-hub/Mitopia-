// Prueba de punta a punta del paisaje sonoro en el portal (v26.3), con el sitio tal como se publica:
//   · la música viene apagada: hay botón en cada página, pero no se descarga ni suena nada hasta encenderla;
//   · al encenderla suena de verdad (se mide lo que sale a las bocinas), se guarda la preferencia y el tema va con el reloj;
//   · cada página pide lo suyo: la base en un mapa, la melodía en un lugar, la última tierra en una página sin
//     tierra, y nada en un juego (ahí la música la lleva el juego);
//   · al apagarla calla y así se queda; en celular el botón cabe, no mueve el renglón y el dedo lo alcanza.
//
//   NODE_PATH=<donde esté playwright> node paisaje.cjs
const { abreNavegador, abrePagina, cuentaDePrueba, apartaLosAvisos } = require('../../juegos3d/prueba/arnes.cjs');

const MAPA = { pagina: 'isla.html', tierra: 'isla', sitio: 'mapa' };
const LUGAR = { pagina: 'cocina.html?en=aurora-chocolateria-alpina', tierra: 'aurora', sitio: 'lugar' };
const SIN_TIERRA = { pagina: 'mochila.html', tierra: 'aurora', sitio: 'lugar' };      // sigue la última tierra: la del lugar
const MUNDO = { pagina: 'mapa.html', tierra: 'central', sitio: 'mapa' };
const JUEGO = 'juego-trineo.html';
const BOTON = '.musica263', GUION = 'script[src="paisaje-sonoro.js"]';
const SE_OYE = 0.002, SILENCIO = 0.0005;      // pico de la onda que sale a las bocinas (1 sería el tope)
const DEDO = 40;                              // pixeles que debe medir lo que se toca en un celular

const fallas = [];
const revisa = (condicion, queSeEsperaba) => { if (!condicion) fallas.push(queSeEsperaba); };

/**
 * Corre en cada página antes que el sitio: todo lo que va a las bocinas pasa también por un medidor (window.__oido).
 * El mapa del mundo y el de la Isla traen su ambiente (olas, pájaros), que va por las mismas bocinas: aquí se apaga,
 * para que lo único que pueda sonar sea la música.
 */
function ponElOido() {
  const guardadas = JSON.parse(localStorage.getItem('mitopia_pref') || '{}');
  localStorage.setItem('mitopia_pref', JSON.stringify({ ...guardadas, ambiente: false }));
  const conecta = AudioNode.prototype.connect, medidores = new Map();
  AudioNode.prototype.connect = function (destino, ...resto) {
    if (destino instanceof AudioDestinationNode) {
      if (!medidores.has(destino.context)) medidores.set(destino.context, new AnalyserNode(destino.context, { fftSize: 2048 }));
      conecta.call(this, medidores.get(destino.context));
    }
    return conecta.call(this, destino, ...resto);
  };
  window.__oido = () => {
    const onda = new Float32Array(2048);
    let pico = 0;
    for (const medidor of medidores.values()) {
      medidor.getFloatTimeDomainData(onda);
      for (const valor of onda) pico = Math.max(pico, Math.abs(valor));
    }
    return pico;
  };
}

/** Lo más fuerte que sonó durante ese rato. */
async function escucha(pagina, milisegundos = 1500) {
  let pico = 0;
  for (const hasta = Date.now() + milisegundos; Date.now() < hasta; await pagina.waitForTimeout(40)) pico = Math.max(pico, await pagina.evaluate(() => window.__oido()));
  return pico;
}

const boton = (pagina) => pagina.evaluate((selector) => {
  const b = document.querySelector(selector);
  return b && { dice: b.textContent, encendido: b.getAttribute('aria-pressed') === 'true', enLasMigas: !!b.closest('.migas'), seVe: b.getClientRects().length > 0, ayuda: b.title };
}, BOTON);
const estado = (pagina) => pagina.evaluate(() => (window.MitopiaPaisaje ? window.MitopiaPaisaje.estado() : undefined));
const preferencia = (pagina) => pagina.evaluate(() => (JSON.parse(localStorage.getItem('mitopia_pref') || '{}')).musica);
const pidioElGuion = (pagina) => pagina.evaluate((selector) => !!document.querySelector(selector), GUION);
const suena = (pagina) => pagina.waitForFunction(() => window.MitopiaPaisaje && window.MitopiaPaisaje.estado(), null, { timeout: 8000 });

async function va(pagina, ruta) {
  await pagina.goto(new URL(ruta, pagina.url()).href);
  await apartaLosAvisos(pagina);
}

/** Con la música encendida, esa página toca el tema y las capas que le tocan, y conserva su botón encendido. */
async function revisaQueToca(pagina, { pagina: ruta, tierra, sitio }) {
  await va(pagina, ruta);
  await suena(pagina).catch(() => { /* lo dice la revisión de abajo */ });
  const toca = await estado(pagina), suBoton = await boton(pagina);
  revisa(toca && toca.tierra === tierra && toca.sitio === sitio, `${ruta} toca «${tierra}» como ${sitio}: ${JSON.stringify(toca)}`);
  revisa(suBoton && suBoton.encendido && suBoton.seVe && suBoton.dice === '♪ Música', `${ruta} conserva su botón encendido: ${JSON.stringify(suBoton)}`);
}

async function conCuenta(navegador) {
  const abierta = await abrePagina(navegador, MAPA.pagina, { ancho: 1000, alto: 800, estado: cuentaDePrueba(), antes: ponElOido });
  const { pagina } = abierta;
  await apartaLosAvisos(pagina);

  // Recién llegado: apagada, con su botón, sin descargar nada.
  let suBoton = await boton(pagina);
  revisa(suBoton && suBoton.seVe && suBoton.enLasMigas, `el mapa de la Isla trae el botón de la música en sus migas: ${JSON.stringify(suBoton)}`);
  revisa(suBoton && !suBoton.encendido && suBoton.dice === '♪ Música (apagada)', `la música viene apagada: ${JSON.stringify(suBoton)}`);
  revisa(suBoton && /Isla del Gran Árbol/.test(suBoton.ayuda), `el botón dice de qué tierra es el tema: ${suBoton && suBoton.ayuda}`);
  revisa(!(await pidioElGuion(pagina)) && (await estado(pagina)) === undefined, 'apagada, la música ni se descarga');
  const altos = await pagina.evaluate((selector) => {
    const migas = document.querySelector('.migas'), b = document.querySelector(selector), con = migas.getBoundingClientRect().height;
    b.style.display = 'none';
    const sin = migas.getBoundingClientRect().height;
    b.style.display = '';
    return { con, sin };
  }, BOTON);
  revisa(altos.con === altos.sin, `el botón no hace crecer el renglón de las migas: ${altos.con} con él y ${altos.sin} sin él`);

  // Se enciende: suena, se guarda y va con el reloj.
  await pagina.click(BOTON);
  await suena(pagina).catch(() => { /* lo dice la revisión de abajo */ });
  suBoton = await boton(pagina);
  let toca = await estado(pagina);
  revisa(suBoton.encendido && suBoton.dice === '♪ Música', `al tocarlo el botón queda encendido: ${JSON.stringify(suBoton)}`);
  revisa((await preferencia(pagina)) === true, 'la preferencia de música se guarda encendida');
  revisa(toca && toca.tierra === MAPA.tierra && toca.sitio === MAPA.sitio, `en el mapa de la Isla suena la base de su tema: ${JSON.stringify(toca)}`);
  const pico = await escucha(pagina, 3000);
  revisa(pico > SE_OYE, `la música sale a las bocinas (pico ${pico.toFixed(4)})`);
  const avance = await pagina.evaluate(async () => {
    const antes = window.MitopiaPaisaje.estado().corcheas;
    await new Promise((sigue) => setTimeout(sigue, 1500));
    return window.MitopiaPaisaje.estado().corcheas - antes;
  });
  revisa(avance >= 3 && avance <= 7, `el tema avanza con el reloj: ${avance} corcheas en segundo y medio`);

  // Cada página pide lo suyo.
  await revisaQueToca(pagina, LUGAR);
  await revisaQueToca(pagina, SIN_TIERRA);
  await revisaQueToca(pagina, MUNDO);

  await va(pagina, JUEGO);
  revisa((await boton(pagina)) === null && !(await pidioElGuion(pagina)), 'en la página de un juego el portal no pone música: la lleva el juego');

  await va(pagina, 'ajustes.html');
  const casilla = await pagina.evaluate(() => {
    const c = document.querySelector('#ajustes-dyn [type=checkbox][name=musica]');
    return c && { marcada: c.checked, dice: c.closest('label').textContent.trim(), deCaja: /Música de caja/.test(document.body.textContent) };
  });
  revisa(casilla && casilla.marcada && casilla.dice === 'Música de cada tierra' && !casilla.deCaja, `Ajustes trae la casilla de la música, marcada y con su nombre nuevo: ${JSON.stringify(casilla)}`);

  // Se apaga: calla y así se queda.
  await revisaQueToca(pagina, MAPA);
  await pagina.click(BOTON);
  suBoton = await boton(pagina);
  revisa(!suBoton.encendido && (await preferencia(pagina)) === false && (await estado(pagina)) === null, `al tocarlo otra vez se apaga y se guarda apagada: ${JSON.stringify(suBoton)}`);
  await pagina.waitForTimeout(1500);
  const resto = await escucha(pagina, 1000);
  revisa(resto < SILENCIO, `apagada ya no suena nada (pico ${resto.toFixed(4)})`);
  await pagina.reload();
  await apartaLosAvisos(pagina);
  suBoton = await boton(pagina);
  revisa(suBoton && !suBoton.encendido && !(await pidioElGuion(pagina)), 'al volver a la página sigue apagada y sin descargar nada');

  revisa(abierta.errores.length === 0, 'paisaje sonoro con cuenta sin errores: ' + abierta.errores.join(' | '));
  await abierta.cierra();
}

async function enCelularYDeVisita(navegador) {
  const abierta = await abrePagina(navegador, MUNDO.pagina, { ancho: 390, alto: 844, celular: true, antes: ponElOido });
  const { pagina } = abierta;
  // El portal pinta la página antes de mostrarla: hasta entonces nada de ella se puede tocar.
  await pagina.waitForSelector(BOTON, { state: 'visible', timeout: 8000 }).catch(() => { /* lo dice la revisión de abajo */ });
  const medidas = await pagina.evaluate((selector) => {
    const b = document.querySelector(selector);
    if (!b) return null;
    const caja = b.getBoundingClientRect(), alCentro = caja.x + caja.width / 2;
    const esElBoton = (y) => document.elementFromPoint(alCentro, y) === b;
    let arriba = caja.y, abajo = caja.bottom;
    while (esElBoton(arriba - 1)) arriba--;
    while (esElBoton(abajo)) abajo++;
    return { x: caja.x, derecha: caja.right, toque: abajo - arriba, ventana: innerWidth, pagina: document.documentElement.scrollWidth };
  }, BOTON);
  revisa(medidas, 'de visita y en celular, el mapa del mundo trae el botón de la música');
  if (medidas) {
    revisa(medidas.x >= 0 && medidas.derecha <= medidas.ventana, `en celular el botón cabe a lo ancho: de ${medidas.x} a ${medidas.derecha} en ${medidas.ventana}`);
    revisa(medidas.pagina <= medidas.ventana, `en celular la página no se desborda a lo ancho: ${medidas.pagina} de ${medidas.ventana}`);
    revisa(medidas.toque >= DEDO, `en celular el dedo alcanza el botón: ${medidas.toque} px de alto`);
    await pagina.tap(BOTON);
    await suena(pagina).catch(() => { /* lo dice la revisión de abajo */ });
    const toca = await estado(pagina);
    revisa(toca && toca.tierra === MUNDO.tierra && toca.sitio === MUNDO.sitio, `de visita también se enciende, con el tema del mapa del mundo: ${JSON.stringify(toca)}`);
    const pico = await escucha(pagina, 3000);
    revisa(pico > SE_OYE, `de visita la música sale a las bocinas (pico ${pico.toFixed(4)})`);
  }
  revisa(abierta.errores.length === 0, 'paisaje sonoro de visita y en celular sin errores: ' + abierta.errores.join(' | '));
  await abierta.cierra();
}

(async () => {
  const navegador = await abreNavegador();
  try {
    await conCuenta(navegador);
    await enCelularYDeVisita(navegador);
  } catch (error) {
    fallas.push(String(error).slice(0, 400));
  } finally {
    await navegador.close();
  }
  console.log(fallas.length ? 'MAL\n · ' + fallas.join('\n · ') : 'OK: el paisaje sonoro con cuenta, de visita y en celular');
  process.exit(fallas.length ? 1 : 0);
})();
