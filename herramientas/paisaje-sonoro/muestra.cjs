// Graba los temas o los ambientes del paisaje sonoro a archivos, para oírlos sin abrir el sitio.
//
//   NODE_PATH=<donde esté playwright> node muestra.cjs [--a <carpeta>] [tierras…]
//   NODE_PATH=<donde esté playwright> node muestra.cjs --ambientes [--a <carpeta>] [ambientes…]
//
// De cada tierra sale <tierra>.mp3 (o .wav si no hay ffmpeg): el tema crece como en el sitio. Primero la base sola,
// como en el mapa; luego entra la melodía, como dentro de un edificio; luego el ritmo, como en un juego; y al final
// los adornos de una racha. Con --ambientes sale un archivo por ambiente: «horno» es el ambiente solo y «horno@draco»,
// como suena en un lugar de esa tierra, con lo que se le cuela de ella. Sin nombres en la orden, se graban todos.
//
// De cada uno dice qué tan fuerte se oye en el sitio: con eso se empareja la `fuerza` de los ambientes.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { chromium } = require('playwright');
const esbuild = require('../juegos3d/node_modules/esbuild');

// Lo mismo que src/partitura.js (PROFUNDIDAD y ADORNOS), dicho en compases: qué se oye en cada tramo de la muestra.
const TRAMOS = [
  { compases: 4, profundidad: 1 },     // en el mapa: la base
  { compases: 8, profundidad: 2 },     // en un lugar: entra la melodía
  { compases: 8, profundidad: 3 },     // en un juego: entra el ritmo
  { compases: 4, profundidad: 6 },     // con racha: los tres adornos
];
const SEGUNDOS_DE_AMBIENTE = 45;       // lo que alcanza para que pase varias veces hasta lo que pasa poco

function opciones(orden) {
  const pedido = { destino: path.join(os.tmpdir(), 'paisaje-sonoro'), ambientes: false, nombres: [] };
  for (let i = 0; i < orden.length; i++) {
    if (orden[i] === '--a') pedido.destino = path.resolve(orden[++i]);
    else if (orden[i] === '--ambientes') pedido.ambientes = true;
    else pedido.nombres.push(orden[i]);
  }
  return pedido;
}

const hayFfmpeg = () => spawnSync('ffmpeg', ['-version']).status === 0;

/** Convierte el WAV a MP3 y borra el WAV. Devuelve el archivo que quedó. */
function aMp3(wav) {
  const mp3 = wav.replace(/\.wav$/, '.mp3');
  const hecho = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', wav, '-codec:a', 'libmp3lame', '-q:a', '4', mp3]);
  if (hecho.status !== 0) return wav;
  fs.unlinkSync(wav);
  return mp3;
}

const grabaTema = (pagina, tierra) => pagina.evaluate(([cual, tramos]) => window.grabaTema(cual, tramos), [tierra, TRAMOS]);

function grabaAmbiente(pagina, nombre) {
  const [cual, tierra] = nombre.split('@');
  return pagina.evaluate((que) => window.grabaAmbiente(...que), [cual, tierra || 'isla', tierra ? 'lugar' : 'mapa', SEGUNDOS_DE_AMBIENTE]);
}

(async () => {
  const { destino, ambientes, nombres } = opciones(process.argv.slice(2));
  fs.mkdirSync(destino, { recursive: true });
  const guion = esbuild.buildSync({ entryPoints: [path.join(__dirname, 'src', 'muestra.js')], bundle: true, format: 'iife', write: false }).outputFiles[0].text;
  const conMp3 = hayFfmpeg(), graba = ambientes ? grabaAmbiente : grabaTema;
  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    await pagina.addScriptTag({ content: guion });
    const todos = await pagina.evaluate((deAmbientes) => (deAmbientes ? window.AMBIENTES : window.TIERRAS), ambientes);
    for (const nombre of nombres.length ? nombres : todos) {
      const grabado = await graba(pagina, nombre), wav = path.join(destino, nombre + '.wav');
      fs.writeFileSync(wav, Buffer.from(grabado.wav, 'base64'));
      const archivo = conMp3 ? aMp3(wav) : wav;
      console.log(`${nombre.padEnd(20)} ${grabado.segundos.toFixed(0).padStart(3)} s · en el sitio se oye a ${grabado.seOye.toFixed(1)} dB, pico ${grabado.pico.toFixed(3)} · ${archivo}`);
    }
  } finally {
    await navegador.close();
  }
})();
