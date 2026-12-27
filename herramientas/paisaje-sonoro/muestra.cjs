// Graba cada tema del paisaje sonoro a un archivo, para oírlo sin abrir el sitio.
//
//   NODE_PATH=<donde esté playwright> node muestra.cjs [--a <carpeta>] [tierras…]
//
// De cada tierra sale <tierra>.mp3 (o .wav si no hay ffmpeg): el tema crece como en el sitio. Primero la base sola,
// como en el mapa; luego entra la melodía, como dentro de un edificio; luego el ritmo, como en un juego; y al final
// los adornos de una racha. Sin tierras en la orden, se graban todas.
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
const TIERRAS = ['central', 'isla', 'aurora', 'caldera', 'coralina', 'cempasuchil', 'draco', 'dulce', 'heroes', 'oasis'];

function opciones(orden) {
  const pedido = { destino: path.join(os.tmpdir(), 'paisaje-sonoro'), tierras: [] };
  for (let i = 0; i < orden.length; i++) {
    if (orden[i] === '--a') pedido.destino = path.resolve(orden[++i]);
    else pedido.tierras.push(orden[i]);
  }
  if (!pedido.tierras.length) pedido.tierras = TIERRAS;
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

(async () => {
  const { destino, tierras } = opciones(process.argv.slice(2));
  fs.mkdirSync(destino, { recursive: true });
  const guion = esbuild.buildSync({ entryPoints: [path.join(__dirname, 'src', 'muestra.js')], bundle: true, format: 'iife', write: false }).outputFiles[0].text;
  const conMp3 = hayFfmpeg();
  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    await pagina.addScriptTag({ content: guion });
    for (const tierra of tierras) {
      const grabado = await pagina.evaluate(([cual, tramos]) => window.grabaTema(cual, tramos), [tierra, TRAMOS]);
      const wav = path.join(destino, tierra + '.wav');
      fs.writeFileSync(wav, Buffer.from(grabado.wav, 'base64'));
      const archivo = conMp3 ? aMp3(wav) : wav;
      console.log(`${tierra.padEnd(12)} ${grabado.segundos.toFixed(0).padStart(3)} s · pico en el sitio ${grabado.pico.toFixed(3)} · ${archivo}`);
    }
  } finally {
    await navegador.close();
  }
})();
