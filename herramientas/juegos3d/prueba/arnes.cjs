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
const abreNavegador = ({ webgpu = false } = {}) => chromium.launch({ args: webgpu ? [...BANDERAS, ...BANDERAS_DE_WEBGPU] : BANDERAS });

/** Una petición que saldría del sitio (la nube, por ejemplo): las pruebas no salen a la red. */
const esDeAfuera = (direccion) => /^(https?|wss?):/.test(direccion.protocol) && direccion.origin !== ORIGEN;

/** Cuenta de prueba («Prueba224», con tres criaturas) como estado guardado del navegador, puesta en este origen. */
function cuentaDePrueba() {
  const estado = JSON.parse(fs.readFileSync(path.join(SITIO, 'herramientas', 'mejoras', 'v249_estado.json'), 'utf8'));
  for (const guardado of estado.origins) guardado.origin = ORIGEN;
  return estado;
}

/** Contesta cada petición con el archivo del sitio; `compilado` reemplaza la carpeta juegos3d/ (para probar sin publicar). */
function sirve(compilado) {
  return (ruta) => {
    const relativa = decodeURIComponent(ruta.request().url().split('?')[0].slice(ORIGEN.length + 1));
    const enCompilado = compilado && relativa.startsWith('juegos3d/');
    const archivo = enCompilado ? path.join(compilado, relativa.slice('juegos3d/'.length)) : path.join(SITIO, relativa);
    if (!archivo.startsWith(enCompilado ? compilado : SITIO) || !fs.existsSync(archivo) || !fs.statSync(archivo).isFile()) {
      return ruta.fulfill({ status: 404, body: '' });
    }
    return ruta.fulfill({ status: 200, body: fs.readFileSync(archivo), headers: { 'content-type': TIPOS[path.extname(archivo)] || 'application/octet-stream' } });
  };
}

/**
 * Abre una página del sitio en un contexto nuevo (sin cuenta ni nada guardado).
 * @param {import('playwright').Browser} navegador
 * @param {string} ruta la página, con sus parámetros: «juegos.html», «juegos3d/juego.html?j=trineo»
 * @param {object} opciones compilado (carpeta que reemplaza a juegos3d/), ancho, alto, celular (pantalla táctil),
 *   estado (lo guardado en el navegador, por ejemplo `cuentaDePrueba()`), densidad (pixeles por punto: 2 para
 *   capturas que verá una persona)
 * @returns {Promise<{pagina, errores: string[], cierra: () => Promise<void>}>}
 */
async function abrePagina(navegador, ruta, { compilado = null, ancho = 800, alto = 600, celular = false, estado = undefined, densidad = 1 } = {}) {
  const contexto = await navegador.newContext({
    viewport: { width: ancho, height: alto }, deviceScaleFactor: densidad, hasTouch: celular, isMobile: celular,
    storageState: estado, serviceWorkers: 'block',
  });
  await contexto.route(esDeAfuera, (peticion) => peticion.abort());
  await contexto.route(ORIGEN + '/**', sirve(compilado && path.resolve(compilado)));
  const pagina = await contexto.newPage();
  const errores = [];
  pagina.on('console', (mensaje) => {
    const origen = mensaje.location().url;      // de una petición que no salió a la red no hay nada que anotar
    if (mensaje.type() === 'error' && !(origen && esDeAfuera(new URL(origen)))) errores.push(mensaje.text().slice(0, 300));
  });
  pagina.on('pageerror', (error) => errores.push('ERROR DE PÁGINA ' + String(error).slice(0, 400)));
  await pagina.goto(`${ORIGEN}/${ruta}`);
  return { pagina, errores, cierra: () => contexto.close() };
}

/** Con cuenta, al llegar salen cartas y tarjetitas de premio que tapan la página: se apartan para tocar lo de abajo. */
async function apartaLosAvisos(pagina) {
  await pagina.waitForSelector('.dlg, .avisos236', { timeout: 4000 }).catch(() => { /* hoy no salió ninguno */ });
  await pagina.evaluate(() => document.querySelectorAll('.dlg, .avisos236').forEach((aviso) => aviso.remove()));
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

/** Los 27 juegos, tal como los conoce el motor. El Gran Tablero se prueba aparte (tablero.cjs). */
const JUEGOS = [
  'vuelohada', 'memoplaza', 'rebotecoco', 'trineo', 'patinaje', 'juguetes', 'lava', 'vagoneta', 'meteoritos', 'nado', 'coro', 'rebotelago',
  'calaveritas', 'fantasmas', 'espiritus', 'guardianes', 'ascenso', 'luciernagas', 'petalos', 'ritmo', 'torre', 'pelota', 'saltos', 'coco',
  'memorama', 'asteroides', 'dunas',
];

module.exports = { ORIGEN, SITIO, JUEGOS, abreNavegador, abrePagina, abreJuego, esperaElJuego, cuentaDePrueba, apartaLosAvisos };
