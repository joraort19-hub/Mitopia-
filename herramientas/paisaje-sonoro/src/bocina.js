// Mitopía · paisaje sonoro: cómo suena una nota, un soplo de ruido y un fondo que no para, con Web Audio y sin archivos.
//
// Lo usan el reproductor y el ambientador del portal, y el sonido de los juegos: así el mismo tema suena igual en los
// dos lados. Reciben sus datos uno por uno y no guardan nada: el que llama decide a dónde va el sonido y cuándo.

const ATAQUE = 0.012;        // segundos que tarda una nota en llegar a su volumen
const SILENCIO = 0.0001;     // una rampa exponencial no puede llegar a cero
const FRECUENCIA_MINIMA = 30;
const COLA = 0.05;           // lo que se deja correr el oscilador después de apagarse
const FONDO = 5;             // segundos de ruido que trae un fondo antes de repetirse
const EMPALME = 0.4;         // y cuántos de su final se funden con su principio, para que la vuelta no se note
const FUERZA_DEL_FONDO = 0.2;   // todos los colores de ruido se dejan con esta fuerza media: así sus volúmenes se comparan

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

/**
 * Un soplo de ruido: `corte` es hasta qué frecuencia se deja pasar (bajo suena a golpe, alto suena a sonaja). Con el
 * filtro 'bandpass' se oye solo alrededor del corte (suena a papel) y con 'highpass', de ahí para arriba (a vapor).
 */
export function suenaRuido(contexto, destino, cuando, ruido, volumen, corte, filtrado = 'lowpass') {
  const fuente = contexto.createBufferSource(), filtro = contexto.createBiquadFilter(), ganancia = contexto.createGain();
  fuente.buffer = ruido;
  filtro.type = filtrado;
  filtro.frequency.value = corte;
  ganancia.gain.value = volumen;
  fuente.connect(filtro);
  filtro.connect(ganancia);
  ganancia.connect(destino);
  fuente.start(cuando);
}

// Los colores del ruido. Cada uno recibe el ruido blanco de cada instante y devuelve el suyo.
const COLORES = Object.freeze({
  /** Parejo, como un siseo. */
  blanco: () => (blanco) => blanco,
  /** Más grave y redondo, como un arroyo o gente que platica lejos (el filtro económico de Paul Kellet). */
  rosa: () => {
    let grave = 0, medio = 0, agudo = 0;
    return (blanco) => {
      grave = 0.99765 * grave + blanco * 0.099046;
      medio = 0.963 * medio + blanco * 0.2965164;
      agudo = 0.57 * agudo + blanco * 1.0526913;
      return grave + medio + agudo + blanco * 0.1848;
    };
  },
  /** Casi puro grave, como viento o fuego. */
  cafe: () => {
    let ultimo = 0;
    return (blanco) => (ultimo = (ultimo + 0.02 * blanco) / 1.02);
  },
});

/** Un trozo de ruido de ese color que se puede repetir sin que se note la vuelta. Se genera una vez y se guarda. */
export function ruidoDeFondo(contexto, guardados, color) {
  let ruido = guardados.get(color);
  if (ruido) return ruido;
  const largo = Math.floor(contexto.sampleRate * FONDO), empalme = Math.floor(contexto.sampleRate * EMPALME);
  const pinta = COLORES[color](), crudo = new Float32Array(largo + empalme);
  for (let i = 0; i < crudo.length; i++) crudo[i] = pinta(Math.random() * 2 - 1);
  ruido = contexto.createBuffer(1, largo, contexto.sampleRate);
  const datos = ruido.getChannelData(0);
  let energia = 0;
  for (let i = 0; i < largo; i++) {
    const entra = Math.min(1, i / empalme);       // lo que sobra del final se apaga encima del principio
    datos[i] = i < empalme ? crudo[i] * Math.sqrt(entra) + crudo[largo + i] * Math.sqrt(1 - entra) : crudo[i];
    energia += datos[i] ** 2;
  }
  const ajuste = FUERZA_DEL_FONDO / Math.sqrt(energia / largo);
  for (let i = 0; i < largo; i++) datos[i] *= ajuste;
  guardados.set(color, ruido);
  return ruido;
}

/** Lleva una ganancia, desde donde esté, a ese volumen en esos segundos. */
export function desvanece(contexto, ganancia, volumen, segundos) {
  const ahora = contexto.currentTime;
  ganancia.cancelScheduledValues(ahora);
  ganancia.setValueAtTime(ganancia.value, ahora);
  ganancia.linearRampToValueAtTime(volumen, ahora + segundos);
}
