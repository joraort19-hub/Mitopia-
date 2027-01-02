// Cuánto tarda en verse cada página la primera vez, medido en el navegador con la señal y la máquina de tres aparatos.
//   node carga.cjs [--aparato celular|bueno|laptop] [--cuenta] [--otra-vez] [--sitio <carpeta>] [--dice <archivo.json>] [mapa.html banco.html …]
//     --otra-vez   también la segunda visita, con todo lo guardado
//     --sitio      otra copia del sitio, para comparar antes y después
// Sin páginas, las cinco de todos los días. Falla si alguna pasa de su tope en el celular lento. Los topes son para una máquina sin otra carga.
const fs = require('node:fs'), path = require('node:path');
const { abreNavegador, cuentaDePrueba } = require('../../juegos3d/prueba/arnes.cjs');
const { sirve } = require('./como_en_linea.cjs');

// La señal en bytes por segundo y el retraso de cada pedido en milisegundos; «lento», cuántas veces más lenta es la máquina.
const APARATOS = {
  celular: { ancho: 390, alto: 780, densidad: 3, movil: true, baja: 200e3, retraso: 150, lento: 4 },      // 3G, celular sencillo
  bueno: { ancho: 390, alto: 780, densidad: 3, movil: true, baja: 1125e3, retraso: 60, lento: 2 },       // 4G, celular de gama media
  laptop: { ancho: 1366, alto: 768, densidad: 1, movil: false, baja: 1250e3, retraso: 40, lento: 1 },    // internet de casa
};
const DE_TODOS_LOS_DIAS = ['index.html', 'mapa.html', 'criatura.html', 'comedor.html?hoja=sopa', 'aventura.html?hoja=isla'];
// La nube tarda distinto cada vez: no se mide aquí. Se corta con una bandera, porque `route` apaga lo guardado y la segunda visita saldría falsa.
const SIN_LA_NUBE = '--host-resolver-rules=MAP *.supabase.co ~NOTFOUND';
const TOPES = { primero: 3000, completa: 5200, brinco: 0.1 };       // en el celular lento; milisegundos, y cuánto se mueve la página sola

const opciones = { paginas: [] };
for (let i = 2; i < process.argv.length; i += 1) {
  const una = process.argv[i];
  if (!una.startsWith('--')) opciones.paginas.push(una);
  else if (['--cuenta', '--otra-vez'].includes(una)) opciones[una.slice(2)] = true;
  else opciones[una.slice(2)] = process.argv[i += 1];
}

/** Corre en la página antes que nada: cuándo se pinta algo, cuándo se quita el telón y cuánto brinca. */
function cronometro() {
  const mide = window.medido = { primero: 0, grande: 0, completa: 0, brinco: 0 };
  const mira = (type, anota) => new PerformanceObserver((lista) => lista.getEntries().forEach(anota)).observe({ type, buffered: true });
  mira('paint', (una) => { if (una.name === 'first-contentful-paint') mide.primero = una.startTime; });
  mira('largest-contentful-paint', (una) => { mide.grande = una.startTime; });
  mira('layout-shift', (una) => { if (!una.hadRecentInput) mide.brinco += una.value; });
  let estuvoTapada = false;
  new MutationObserver(() => {
    const tapada = document.documentElement?.classList.contains('cargando245');
    if (tapada) estuvoTapada = true;
    else if (estuvoTapada && !mide.completa) mide.completa = performance.now();
  }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
}

async function visita(contexto, direccion, aparato, salio) {
  const pagina = await contexto.newPage(), red = await contexto.newCDPSession(pagina);
  Object.assign(salio, { bytes: 0, pedidos: 0 });
  await red.send('Emulation.setCPUThrottlingRate', { rate: aparato.lento });
  await pagina.goto(direccion, { waitUntil: 'load', timeout: 90000 });
  await pagina.waitForFunction(() => window.medido.completa, null, { timeout: 20000 });
  await pagina.waitForTimeout(1200);                      // lo que llegue tarde también cuenta para los brincos
  const medido = await pagina.evaluate(() => ({ ...window.medido, termina: performance.getEntriesByType('navigation')[0].loadEventEnd }));
  await pagina.close();
  return { ...medido, kb: Math.round(salio.bytes / 1024), pedidos: salio.pedidos };
}

/** El ayudante sin conexión guarda lo suyo con calma después de la primera visita: se le espera. */
async function guardaLaCopia(contexto, origen) {
  const pagina = await contexto.newPage();
  await pagina.goto(`${origen}/acerca.html`);
  await pagina.evaluate(() => Promise.race([navigator.serviceWorker.ready, new Promise((listo) => { setTimeout(listo, 15000); })]));
  await pagina.waitForTimeout(500);
  await pagina.close();
}

async function mide(navegador, { origen, salio }, ruta, aparato) {
  const estado = opciones.cuenta ? cuentaDePrueba() : undefined;
  estado?.origins.forEach((uno) => { uno.origin = origen; });
  const contexto = await navegador.newContext({
    viewport: { width: aparato.ancho, height: aparato.alto }, deviceScaleFactor: aparato.densidad, isMobile: aparato.movil, hasTouch: aparato.movil,
    storageState: estado, serviceWorkers: opciones['otra-vez'] ? 'allow' : 'block',
  });
  await contexto.addInitScript(cronometro);
  const veces = [await visita(contexto, `${origen}/${ruta}`, aparato, salio)];
  if (opciones['otra-vez']) {
    await guardaLaCopia(contexto, origen);
    veces.push(await visita(contexto, `${origen}/${ruta}`, aparato, salio));
  }
  await contexto.close();
  return veces;
}

const dilo = ({ primero, grande, completa, termina, brinco, kb, pedidos }) =>
  `se ve algo ${Math.round(primero)} · lo más grande ${Math.round(grande)} · completa ${Math.round(completa)} · termina ${Math.round(termina)} ms · brinca ${brinco.toFixed(3)} · ${kb} KB en ${pedidos}`;

(async () => {
  const cual = opciones.aparato || 'celular', aparato = APARATOS[cual], medidas = {}, fallas = [];
  const servidor = await sirve(opciones.sitio || path.resolve(__dirname, '../../..'), aparato);
  const navegador = await abreNavegador({ banderas: [...servidor.banderas, SIN_LA_NUBE] });
  for (const ruta of opciones.paginas.length ? opciones.paginas : DE_TODOS_LOS_DIAS) {      // una por una: juntas se estorban
    medidas[ruta] = await mide(navegador, servidor, ruta, aparato);
    medidas[ruta].forEach((una, vez) => console.log(`${ruta}${vez ? ' (otra vez)' : ''}: ${dilo(una)}`));
    if (cual === 'celular') for (const [que, tope] of Object.entries(TOPES)) if (medidas[ruta][0][que] > tope) fallas.push(`${ruta}: ${que} ${medidas[ruta][0][que].toFixed(que === 'brinco' ? 3 : 0)}, y el tope es ${tope}`);
  }
  await navegador.close();
  servidor.cierra();
  if (opciones.dice) fs.writeFileSync(opciones.dice, JSON.stringify(medidas, null, 1));
  fallas.forEach((falla) => console.error(`✗ ${falla}`));
  console.log(`${fallas.length ? '✗' : '✓'} carga (${cual}) · ${Object.keys(medidas).length} páginas`);
  process.exit(fallas.length ? 1 : 0);
})();
