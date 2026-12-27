// Mitopía · paisaje sonoro: graba un tema a un archivo de sonido, para oírlo sin abrir el sitio (lo usa muestra.cjs).
//
// Toca la misma partitura con las mismas bocinas que el portal y los juegos, pero sobre un contexto de audio que
// no suena: graba. La grabación se sube de volumen para oírla sola; en el sitio el tema va más bajito, de fondo.

import { ruidoDe, suenaNota, suenaRuido } from './bocina.js';
import { partituraDe } from './partitura.js';

const MUESTRAS_POR_SEGUNDO = 44100;
const VOLUMEN = 0.5;             // el del reproductor del portal
const COLA = 2;                  // segundos para que se apague la última nota
const PICO_AL_GRABAR = 0.85;     // a cuánto se sube la nota más fuerte (1 es el tope del archivo)
const PAQUETE = 0x8000;          // bytes que se pasan a texto de una vez

/** Graba los tramos uno tras otro: cada tramo es { compases, profundidad } y empieza al inicio del tema. */
async function graba(tierra, tramos) {
  const escrita = partituraDe(tierra), corcheas = tramos.reduce((suma, tramo) => suma + tramo.compases * escrita.porCompas, 0);
  const contexto = new OfflineAudioContext(1, Math.ceil((corcheas * escrita.paso + COLA) * MUESTRAS_POR_SEGUNDO), MUESTRAS_POR_SEGUNDO);
  const salida = contexto.createGain(), ruidos = new Map();
  salida.gain.value = VOLUMEN;
  salida.connect(contexto.destination);
  let corchea = 0;
  for (const tramo of tramos) {
    for (let i = 0; i < tramo.compases * escrita.porCompas; i++, corchea++) {
      const cuando = corchea * escrita.paso;
      for (const sonido of escrita.pasos[i % escrita.pasos.length]) {
        if (sonido.capa >= tramo.profundidad) continue;
        if (sonido.ruido) suenaRuido(contexto, salida, cuando, ruidoDe(contexto, ruidos, sonido.dura), sonido.volumen, sonido.corte);
        else suenaNota(contexto, salida, cuando, sonido.frecuencia, sonido.dura, sonido.onda, sonido.volumen, sonido.desliza);
      }
    }
  }
  return (await contexto.startRendering()).getChannelData(0);
}

/** La onda como archivo WAV de 16 bits y un canal. */
function comoWav(onda, pico) {
  const ENCABEZADO = 44, BYTES_POR_MUESTRA = 2, sube = pico > 0 ? PICO_AL_GRABAR / pico : 1;
  const vista = new DataView(new ArrayBuffer(ENCABEZADO + onda.length * BYTES_POR_MUESTRA));
  const letras = (donde, texto) => { for (let i = 0; i < texto.length; i++) vista.setUint8(donde + i, texto.charCodeAt(i)); };
  letras(0, 'RIFF'); vista.setUint32(4, vista.byteLength - 8, true); letras(8, 'WAVE');
  letras(12, 'fmt '); vista.setUint32(16, 16, true); vista.setUint16(20, 1, true); vista.setUint16(22, 1, true);
  vista.setUint32(24, MUESTRAS_POR_SEGUNDO, true); vista.setUint32(28, MUESTRAS_POR_SEGUNDO * BYTES_POR_MUESTRA, true);
  vista.setUint16(32, BYTES_POR_MUESTRA, true); vista.setUint16(34, 8 * BYTES_POR_MUESTRA, true);
  letras(36, 'data'); vista.setUint32(40, onda.length * BYTES_POR_MUESTRA, true);
  for (let i = 0; i < onda.length; i++) vista.setInt16(ENCABEZADO + i * BYTES_POR_MUESTRA, Math.round(Math.max(-1, Math.min(1, onda[i] * sube)) * 0x7fff), true);
  return new Uint8Array(vista.buffer);
}

function enBase64(bytes) {
  let texto = '';
  for (let i = 0; i < bytes.length; i += PAQUETE) texto += String.fromCharCode(...bytes.subarray(i, i + PAQUETE));
  return window.btoa(texto);
}

/** Lo que llama muestra.cjs: devuelve el WAV en base64, cuánto dura y el pico que tenía antes de subirle. */
window.grabaTema = async (tierra, tramos) => {
  const onda = await graba(tierra, tramos);
  let pico = 0;
  for (const valor of onda) pico = Math.max(pico, Math.abs(valor));
  return { wav: enBase64(comoWav(onda, pico)), segundos: onda.length / MUESTRAS_POR_SEGUNDO, pico };
};
