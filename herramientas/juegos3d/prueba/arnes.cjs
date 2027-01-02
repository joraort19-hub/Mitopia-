// Arnés de las pruebas de los juegos 3D: sirve el sitio desde el disco y abre en Chromium un juego o una página.
//
// No hace falta servidor ni tarjeta gráfica: las páginas se sirven por intercepción y el 3D corre por software
// (SwiftShader), así que las pruebas pasan igual en una computadora que en la nube.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ORIGEN = 'https://mitopia.test';
const SITIO = path.resolve(__dirname, '..', '..', '..');
const TIPOS = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
};
const BANDERAS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'];

// Con estas, Chromium ofrece WebGPU sobre Vulkan por software: sirve para probar el camino que usan los navegadores nuevos.
const BANDERAS_DE_WEBGPU = ['--enable-unsafe-webgpu', '--enable-features=Vulkan,WebGPU', '--use-vulkan=swiftshader', '--disable-vulkan-surface'];

/** @param {{webgpu?: boolean}} opciones con `webgpu`, el navegador ofrece WebGPU; sin él, los juegos caen a WebGL2 */
const abreNavegador = ({ webgpu = false, banderas = [] } = {}) => chromium.launch({ args: [...BANDERAS, ...(webgpu ? BANDERAS_DE_WEBGPU : []), ...banderas] });

/** Una petición que saldría del sitio (la nube, por ejemplo): las pruebas no salen a la red. */
const esDeAfuera = (direccion) => /^(https?|wss?):/.test(direccion.protocol) && direccion.origin !== ORIGEN;

/** Cuenta de prueba («Prueba224», con tres criaturas) como estado guardado del navegador, puesta en este origen. */
function cuentaDePrueba() {
  const estado = JSON.parse(fs.readFileSync(path.join(SITIO, 'herramientas', 'mejoras', 'v249_estado.json'), 'utf8'));
  for (const guardado of estado.origins) guardado.origin = ORIGEN;
  return estado;
}

// Lo dice el navegador cuando se deja una página a media transición (`@view-transition` es solo CSS: el sitio no lo puede
// atajar, ni a quien juega le pasa nada).
const DEL_NAVEGADOR = /^AbortError: Transition was skipped/;

/** ¿Es la dirección de una página que cambió de lugar? A quien la abre, 404.html lo lleva a la de hoy: no es una falla. */
const seMudo = (() => {
  const yo = {};
  new Function('self', fs.readFileSync(path.join(SITIO, 'direcciones.js'), 'utf8'))(yo);
  return (direccion) => Boolean(yo.MITOPIA_MUDADA(direccion));
})();

// Los sucesos sorpresa llegan cuando quieren y taparían lo que una prueba está tocando.
const SIN_SUCESOS = { 'sucesos/sorpresa.js': () => 'export const empieza = () => {};' };

/**
 * Contesta cada petición con el archivo del sitio y, si la página no está, con 404.html, igual que el servidor;
 * `compilado` reemplaza la carpeta juegos3d/ (para probar sin publicar) y `retoca` cambia el texto de un archivo antes de
 * servirlo (puede devolver una promesa). La prueba puede quitar o poner retoques a media corrida; `deFabrica` son los que
 * valen mientras ella no diga otra cosa.
 */
function sirve(compilado, retoca, deFabrica = {}) {
  return async (ruta) => {
    const relativa = decodeURIComponent(ruta.request().url().split('?')[0].slice(ORIGEN.length + 1));
    const enCompilado = compilado && relativa.startsWith('juegos3d/');
    const archivo = enCompilado ? path.join(compilado, relativa.slice('juegos3d/'.length)) : path.join(SITIO, relativa);
    if (!archivo.startsWith(enCompilado ? compilado : SITIO) || !fs.existsSync(archivo) || !fs.statSync(archivo).isFile()) {
      return ruta.fulfill({ status: 404, ...(relativa.endsWith('.html') ? { path: path.join(SITIO, '404.html') } : { body: '' }) });
    }
    const cambia = retoca[relativa] || deFabrica[relativa];
    const cuerpo = cambia ? await cambia(fs.readFileSync(archivo, 'utf8')) : fs.readFileSync(archivo);
    return ruta.fulfill({ status: 200, body: cuerpo, headers: { 'content-type': TIPOS[path.extname(archivo)] || 'application/octet-stream' } });
  };
}

/**
 * Abre una página del sitio en un contexto nuevo (sin cuenta ni nada guardado).
 * @param {import('playwright').Browser} navegador
 * @param {string} ruta la página, con sus parámetros: «juegos.html», «juegos3d/juego.html?j=trineo»
 * @param {object} opciones compilado (carpeta que reemplaza a juegos3d/), ancho, alto, celular (pantalla táctil),
 *   estado (lo guardado en el navegador, por ejemplo `cuentaDePrueba()`), densidad (pixeles por punto: 2 para
 *   capturas que verá una persona), antes (función, o lista de funciones, que corre en cada página antes que el
 *   código del sitio), retoca ({ archivo: (texto) => texto }: lo que se cambia de un archivo del sitio al servirlo),
 *   prepara ((contexto) => promesa: lo último antes de abrir la página, por ejemplo para cortarle una petición),
 *   sucesos (true para que salgan los sucesos sorpresa; los prueba herramientas/sucesos/pruebas),
 *   hasta (qué se espera de la página antes de devolverla; «commit» para mirarla mientras carga)
 * @returns {Promise<{pagina, errores: string[], cierra: () => Promise<void>}>}
 */
async function abrePagina(navegador, ruta, { compilado = null, ancho = 800, alto = 600, celular = false, estado = undefined, densidad = 1, antes = null, retoca = {}, prepara = null, sucesos = false, hasta = 'load' } = {}) {
  const contexto = await navegador.newContext({
    viewport: { width: ancho, height: alto }, deviceScaleFactor: densidad, hasTouch: celular, isMobile: celular,
    storageState: estado, serviceWorkers: 'block',
  });
  await contexto.route(esDeAfuera, (peticion) => peticion.abort());
  await contexto.route(ORIGEN + '/**', sirve(compilado && path.resolve(compilado), retoca, sucesos ? {} : SIN_SUCESOS));
  for (const guion of [].concat(antes || [])) await contexto.addInitScript(guion);
  if (prepara) await prepara(contexto);
  const pagina = await contexto.newPage();
  const errores = [];
  pagina.on('console', (mensaje) => {
    const origen = mensaje.location().url;      // de una petición que no salió a la red no hay nada que anotar
    if (mensaje.type() === 'error' && !(origen && (esDeAfuera(new URL(origen)) || seMudo(origen)))) errores.push(mensaje.text().slice(0, 300));
  });
  pagina.on('pageerror', (error) => { if (!DEL_NAVEGADOR.test(String(error))) errores.push('ERROR DE PÁGINA ' + String(error).slice(0, 400)); });
  await pagina.goto(`${ORIGEN}/${ruta}`, { waitUntil: hasta });
  return { pagina, errores, cierra: () => contexto.close() };
}

/**
 * Con cuenta, al llegar salen cartas y tarjetitas de premio que tapan la página: se apartan para tocar lo de abajo. En el
 * rincón de avisos (v27.4) las tarjetas hacen fila y esperan a que no haya cartas, así que se quitan hasta que no salga otra.
 */
async function apartaLosAvisos(pagina) {
  const LA_SIGUIENTE = 760, VUELTAS = 8;      // milisegundos: la carta de un Mitpet espera 700 a que se cierre la de antes
  const quita = () => pagina.evaluate(() => {
    const cartas = document.querySelectorAll('.dlg'), tarjetas = document.querySelectorAll('.avisos236 > *');
    cartas.forEach((carta) => carta.remove());
    tarjetas.forEach((tarjeta) => window.MITOPIA_AVISOS.quita(tarjeta));
    return cartas.length + tarjetas.length;
  });
  await pagina.waitForSelector('.dlg, .avisos236 > *', { timeout: 4000 }).catch(() => { /* hoy no salió ninguno */ });
  for (let vuelta = 0; vuelta < VUELTAS && await quita(); vuelta++) await pagina.waitForTimeout(LA_SIGUIENTE);
}

/**
 * Deja la página de paso para que solo la prueba cambie la partida guardada: el portal la guarda varias veces al
 * arrancar (y los usos de los objetos, al descargarse) y pisaría lo que la prueba escriba con MITOPIA_CLASICA.
 */
async function soloGuardaLaPrueba(pagina) {
  await pagina.waitForFunction(() => window.MITOPIA_CLASICA && window.MITOPIA_CLASICA.escribe, null, { timeout: 15000 });
  await pagina.evaluate(() => {
    const deSiempre = Storage.prototype.setItem, nada = () => {}, escribe = window.MITOPIA_CLASICA.escribe;
    Storage.prototype.setItem = nada;
    window.MITOPIA_CLASICA.escribe = (...partida) => {
      Storage.prototype.setItem = deSiempre;
      try { return escribe(...partida); } finally { Storage.prototype.setItem = nada; }
    };
  });
}

/** El juego ya se puede jugar (o falló al arrancar). `marco` es la página del juego o el marco donde vive. */
const esperaElJuego = (marco) => marco.waitForFunction(() => window.__mj && (window.__mj.estado === 'jugando' || window.__mj.error), null, { timeout: 90000 });

/**
 * Abre un juego suelto (sin portal) y espera a que se pueda jugar.
 * @param {object} opciones juego, parametros (del URL) y las de `abrePagina`
 */
async function abreJuego(navegador, { juego, parametros = 'demo&rapido&mudo&gl', ...opciones }) {
  const abierta = await abrePagina(navegador, `juegos3d/juego.html?j=${juego}&${parametros}`, opciones);
  await esperaElJuego(abierta.pagina);
  return abierta;
}

// ------------------------------------------------------------ lo que se oye

/**
 * Para pasar en `antes`: todo lo que la página manda a las bocinas pasa también por un medidor, y `window.__oido()`
 * dice el pico de la onda que está saliendo (0 es silencio; 1, el tope, donde el sonido se rompe).
 */
function ponElOido() {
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

/** Lo más fuerte que sonó durante ese rato, en una página abierta con `ponElOido`. `mientras` se llama entre una escucha y otra. */
async function escucha(pagina, milisegundos = 1500, mientras = null) {
  let pico = 0;
  for (const hasta = Date.now() + milisegundos; Date.now() < hasta; await pagina.waitForTimeout(40)) {
    pico = Math.max(pico, await pagina.evaluate(() => window.__oido()));
    if (mientras) await mientras();
  }
  return pico;
}

// ------------------------------------------------------------ el jugador automático

/** Lo que contesta `PREGUNTA_AL_BOT` cuando el juego no trae jugador automático. */
const SIN_BOT = 'sin bot';

/**
 * Corre dentro de la página del juego: lo que su bot (`J.bot`) propone hacer ahora, con los lugares del mundo ya
 * pasados a puntos de la pantalla. Da null si no hay partida o no hay nada que hacer, y `SIN_BOT` si no hay bot.
 */
const PREGUNTA_AL_BOT = () => {
  const J = window.__mj && window.__mj.J;
  if (!J || !J.jugando) return null;
  if (!J.bot) return 'sin bot';
  const jugada = J.bot();
  if (!jugada) return null;
  if (jugada.p) { const enPantalla = J.m.aPantalla(jugada.p); return { x: enPantalla.x, y: enPantalla.y, manten: !!jugada.manten }; }
  return jugada;
};

/** El rectángulo que ocupa el juego en la página: toda ella, o su marco cuando el juego va dentro del portal. */
async function lugarDelJuego(pagina, marco) {
  if (marco !== pagina) return (await marco.frameElement()).boundingBox();
  const { width, height } = pagina.viewportSize();
  return { x: 0, y: 0, width, height };
}

/**
 * Le pregunta al bot del juego qué hacer y lo hace con el ratón o el teclado, como lo haría una persona.
 * @param {import('playwright').Page} pagina la página, que es quien tiene el ratón y el teclado
 * @param {import('playwright').Page | import('playwright').Frame} marco donde corre el juego: la misma página o,
 *   dentro del portal, su marco
 * @returns {Promise<object | string | null>} la jugada que se hizo, null si no había, o `SIN_BOT`
 */
async function juegaElBot(pagina, marco = pagina) {
  const jugada = await marco.evaluate(PREGUNTA_AL_BOT);
  if (!jugada || jugada === SIN_BOT) return jugada;
  if (jugada.k) { await pagina.keyboard.press('Space'); return jugada; }
  if (jugada.sube) { await pagina.mouse.up(); return jugada; }
  const lugar = await lugarDelJuego(pagina, marco);
  const x = lugar.x + (jugada.x != null ? jugada.x : lugar.width / 2), y = lugar.y + (jugada.y != null ? jugada.y : lugar.height / 2);
  if (jugada.manten || jugada.baja) { await pagina.mouse.move(x, y); await pagina.mouse.down(); }
  else await pagina.mouse.click(x, y);
  return jugada;
}

/**
 * Corre dentro de la página: juega la partida en curso hasta que termina, cuadro por cuadro y sin dibujar, así que un
 * nivel de un minuto toma un par de segundos. El motor, el juego y la entrada son los de siempre: solo se cambian el
 * reloj (lo adelanta esta función) y el dibujo (no se hace). Se queda así: la página ya no sirve para capturas.
 */
const JUEGA_SIN_DIBUJAR = async ({ reaccion, limite }) => {
  const mj = window.__mj, motor = mj.J.m, lienzo = motor.canvas, PASO = 1000 / 60;
  if (!window.__reloj) {
    let ahora = performance.now();
    motor.render.setAnimationLoop(null);
    motor.render.render = () => {};
    performance.now = () => ahora;
    const { port1, port2 } = new MessageChannel();
    window.__reloj = {
      /** Un cuadro más; al volver ya se cumplieron las promesas que el juego tenía a medias. */
      cuadro: () => new Promise((resuelve) => { ahora += PASO; motor._cuadro(); port1.onmessage = resuelve; port2.postMessage(0); }),
    };
  }
  let abajo = false;
  const apunta = (tipo, x, y) => {
    const caja = lienzo.getBoundingClientRect();
    lienzo.dispatchEvent(new PointerEvent(tipo, { pointerId: 1, clientX: caja.left + x, clientY: caja.top + y, bubbles: true }));
  };
  const teclea = (tipo) => dispatchEvent(new KeyboardEvent(tipo, { code: 'Space' }));
  const hace = (jugada) => {
    if (jugada.k) { teclea('keydown'); teclea('keyup'); return; }
    if (jugada.sube) { apunta('pointerup', 0, 0); abajo = false; return; }
    const lugar = jugada.p ? motor.aPantalla(jugada.p) : jugada, x = lugar.x ?? motor.ancho / 2, y = lugar.y ?? motor.alto / 2;
    if (jugada.manten || jugada.baja) { apunta(abajo ? 'pointermove' : 'pointerdown', x, y); abajo = true; return; }
    apunta('pointerdown', x, y);
    apunta('pointerup', x, y);
  };
  let falta = 0;
  for (let cuadros = limite * 60; cuadros > 0 && !mj.fin && !mj.error && !mj.errorJs; cuadros--) {
    falta -= PASO / 1000;
    if (falta <= 0 && mj.J.jugando) { const jugada = mj.J.bot && mj.J.bot(); if (jugada) { hace(jugada); falta = reaccion; } }
    await window.__reloj.cuadro();
  }
  if (abajo) apunta('pointerup', 0, 0);
  const cierre = { fin: mj.fin, error: mj.error || mj.errorJs || (mj.fin ? null : 'el juego no terminó a tiempo'), reglas: { ...mj.J.reglas } };
  while (mj.fin && !document.querySelector('#otra')) { await window.__reloj.cuadro(); await new Promise((resuelve) => setTimeout(resuelve, 5)); }
  return cierre;
};

/**
 * Juega sin dibujar la partida que está en curso y espera su tarjeta final. Sirve para medir muchas partidas seguidas;
 * lo que se ve y las llamadas de dibujo se prueban dibujando (ver `juegaElBot`).
 * @param {object} opciones reaccion: segundos de juego entre una jugada del bot y la siguiente (una persona anda por
 *   0.3; con 0.06 casi no falla) · limite: segundos de juego antes de darla por atorada
 * @returns {Promise<{fin: object|null, error: string|null, reglas: object}>}
 */
const juegaSinDibujar = (pagina, { reaccion = 0.3, limite = 150 } = {}) => pagina.evaluate(JUEGA_SIN_DIBUJAR, { reaccion, limite });

/** Un guion para `antes`: pone el reloj de la página en ese momento (AAAA-MM-DDTHH:MM:SS) y lo deja correr. */
const enElDia = (momento) => `(() => {
  const DeVerdad = Date, corre = new DeVerdad('${momento}').getTime() - DeVerdad.now();
  window.Date = class extends DeVerdad {
    constructor(...partes) { if (partes.length) super(...partes); else super(DeVerdad.now() + corre); }
    static now() { return DeVerdad.now() + corre; }
  };
})()`;

/**
 * Todo lo que se puede visitar: cada página y, si vive con otras en un archivo, cada una de sus hojas (herramientas/hojas).
 * @returns {string[]} «rueda.html», «comedor.html», «comedor.html?hoja=sopa»…
 */
const lasPaginas = () => fs.readdirSync(SITIO).filter((archivo) => archivo.endsWith('.html')).sort().flatMap((archivo) => {
  const pagina = fs.readFileSync(path.join(SITIO, archivo), 'utf8');
  const hojas = [...pagina.matchAll(/<meta name="hoja" content="([\w-]+)"/g)].map(([, clave]) => clave);
  const conPortada = !pagina.includes('<meta name="sin-portada"');
  return hojas.length ? hojas.map((clave, lugar) => (lugar === 0 && conPortada ? archivo : `${archivo}?hoja=${clave}`)) : [archivo];
});

/** Lo que abre cada lugar de los mapas (`lugares.js`): «tiendas.html?hoja=pastel&en=dulce-villa-dulce». */
function losLugares() {
  const tabla = JSON.parse(/LUGARES = (\{.*?\});\s/.exec(fs.readFileSync(path.join(SITIO, 'lugares.js'), 'utf8'))[1]);
  return Object.entries(tabla).filter(([, [abre]]) => abre).map(([lugar, [abre]]) => `${abre}${abre.includes('?') ? '&' : '?'}en=${lugar}`);
}

/** Los 27 juegos, tal como los conoce el motor. El Gran Tablero se prueba aparte (tablero.cjs). */
const JUEGOS = [
  'vuelohada', 'memoplaza', 'rebotecoco', 'trineo', 'patinaje', 'juguetes', 'lava', 'vagoneta', 'meteoritos', 'nado', 'coro', 'rebotelago',
  'calaveritas', 'fantasmas', 'espiritus', 'guardianes', 'ascenso', 'luciernagas', 'petalos', 'ritmo', 'torre', 'pelota', 'saltos', 'coco',
  'memorama', 'asteroides', 'dunas',
];

module.exports = {
  ORIGEN, SITIO, JUEGOS, SIN_BOT, lasPaginas, losLugares, abreNavegador, abrePagina, abreJuego, esperaElJuego, soloGuardaLaPrueba, juegaElBot, cuentaDePrueba, apartaLosAvisos, enElDia,
  ponElOido, escucha, juegaSinDibujar,
};
