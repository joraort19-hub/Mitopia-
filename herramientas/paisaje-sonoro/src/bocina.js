// Mitopía · paisaje sonoro: cómo suena una nota y cómo suena un soplo de ruido, con Web Audio y sin archivos.
//
// Lo usan el reproductor del portal y el sonido de los juegos: así el mismo tema suena igual en los dos lados.
// Reciben sus datos uno por uno y no guardan nada: el que llama decide a dónde va el sonido y en qué instante.

const ATAQUE = 0.012;        // segundos que tarda una nota en llegar a su volumen
const SILENCIO = 0.0001;     // una rampa exponencial no puede llegar a cero
const FRECUENCIA_MINIMA = 30;
const COLA = 0.05;           // lo que se deja correr el oscilador después de apagarse

/** Una nota: sube en un instante y se apaga sola al final de su duración. `desliza` la lleva a esa fracción de su altura. */
export function suenaNota(contexto, destino, cuando, frecuencia, dura, onda, volumen, desliza) {
  const oscilador = contexto.createOscillator(), ganancia = contexto.createGain();
  oscilador.type = onda;
  oscilador.frequency.setValueAtTime(frecuencia, cuando);
  if (desliza) oscilador.frequency.exponentialRampToValueAtTime(Math.max(FRECUENCIA_MINIMA, frecuencia * desliza), cuando + dura);
  ganancia.gain.setValueAtTime(SILENCIO, cuando);
  ganancia.gain.exponentialRampToValueAtTime(volumen, cuando + ATAQUE);
  ganancia.gain.exponentialRampToValueAtTime(SILENCIO, cuando + dura);
  oscilador.connect(ganancia);
  ganancia.connect(destino);
  oscilador.start(cuando);
  oscilador.stop(cuando + dura + COLA);
}

/** El ruido de una duración: blanco y cada vez más bajito hasta callar. Se genera una vez y se guarda en `guardados`. */
export function ruidoDe(contexto, guardados, dura) {
  const clave = Math.round(dura * 1000);
  let ruido = guardados.get(clave);
  if (!ruido) {
    const muestras = Math.floor(contexto.sampleRate * dura);
    ruido = contexto.createBuffer(1, muestras, contexto.sampleRate);
    const datos = ruido.getChannelData(0);
    for (let i = 0; i < muestras; i++) datos[i] = (Math.random() * 2 - 1) * (1 - i / muestras);
    guardados.set(clave, ruido);
  }
  return ruido;
}

/** Un soplo de ruido: `corte` es hasta qué frecuencia se deja pasar (bajo suena a golpe, alto suena a sonaja). */
export function suenaRuido(contexto, destino, cuando, ruido, volumen, corte) {
  const fuente = contexto.createBufferSource(), filtro = contexto.createBiquadFilter(), ganancia = contexto.createGain();
  fuente.buffer = ruido;
  filtro.type = 'lowpass';
  filtro.frequency.value = corte;
  ganancia.gain.value = volumen;
  fuente.connect(filtro);
  filtro.connect(ganancia);
  ganancia.connect(destino);
  fuente.start(cuando);
}
