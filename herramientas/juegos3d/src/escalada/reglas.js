// Mitopía · La Escalada del Gran Árbol: las reglas, sin motor.
//
// Se sube el Gran Árbol piso por piso. Cada piso es un juego en versión relámpago con una meta (ver reto.js). Cada
// 3 pisos se elige una de tres mejoras y todo va un poco más rápido. La escalada termina al tercer fallo.
// Todos reciben la misma escalada cada día: el orden de los juegos sale de la fecha.
//
// El servidor repite estas mismas cuentas para validar el puntaje (supabase/v26.0-escalada.sql): si aquí cambia un
// número, allá también. Este archivo no depende del motor: lo cargan igual el juego y las pruebas de Node.

export const REGLAS = {
  fallosParaTerminar: 3,
  pisosPorTramo: 3,          // cada tantos pisos se elige una mejora y sube el ritmo
  puntosPorPiso: 100,
  puntosPorSegundo: 10,      // por cada segundo que sobra al lograr la meta
  topeDeSobra: 15,           // segundos que cuentan como mucho
  sobraPorAguantar: 5,       // lo que vale, en segundos, un piso de «sin chocar» (ahí nunca sobra tiempo)
  ritmoPorTramo: 0.08,       // cuánto más rápido corre el juego en cada tramo
  ritmoMaximo: 1.8,
  escudosMaximos: 2,
  pisosDeTiempoExtra: 3,
  segundosDeTiempoExtra: 4,
  pisosDeDoble: 3,
  pisosMaximos: 200,         // nadie llega; es el tope que también pone el servidor
};

/** Las tres mejoras entre las que se elige al terminar cada tramo. */
export const MEJORAS = {
  escudo: { nombre: 'Escudo', di: 'El próximo fallo no cuenta.' },
  tiempo: { nombre: 'Tiempo extra', di: REGLAS.segundosDeTiempoExtra + ' segundos más en los próximos ' + REGLAS.pisosDeTiempoExtra + ' pisos.' },
  doble: { nombre: 'Doble premio', di: 'Los próximos ' + REGLAS.pisosDeDoble + ' pisos valen el doble.' },
};

/** Una escalada recién empezada. `registro` es lo que se manda al servidor al terminar. */
export function nuevaEscalada() {
  return {
    piso: 1,                 // el piso que toca jugar
    logrados: 0,
    fallos: 0,
    escudos: 0,
    pisosConTiempoExtra: 0,
    pisosConDoble: 0,
    puntos: 0,
    terminada: false,
    registro: { pisos: [], mejoras: [] },
  };
}

/** Cuánto más rápido corre el juego en ese piso (1 = normal). */
export function ritmoDelPiso(piso) {
  const tramo = Math.floor((piso - 1) / REGLAS.pisosPorTramo);
  return Math.min(REGLAS.ritmoMaximo, 1 + REGLAS.ritmoPorTramo * tramo);
}

/** Segundos que dura el piso que toca: los del juego, más el tiempo extra si la mejora está activa. */
export function segundosDelPiso(escalada, pedido) {
  const extra = escalada.pisosConTiempoExtra > 0 && pedido.tipo !== 'sinChocar' ? REGLAS.segundosDeTiempoExtra : 0;
  return pedido.segundos + extra;
}

/** Puntos de un piso logrado al que le sobraron esos segundos. */
export function puntosDelPiso(sobra, conDoble) {
  const puntos = REGLAS.puntosPorPiso + REGLAS.puntosPorSegundo * sobra;
  return conDoble ? puntos * 2 : puntos;
}

/**
 * Anota el resultado del piso que se acaba de jugar y pasa al siguiente.
 * @param {object} escalada la de `nuevaEscalada`
 * @param {{logrado: boolean, sobra?: number}} resultado `sobra`: segundos de juego que quedaban al lograr la meta
 * @returns {{puntos: number, conEscudo: boolean}} lo que dio el piso y si un escudo paró el fallo
 */
export function anotaPiso(escalada, { logrado, sobra = 0 }) {
  if (escalada.terminada) throw new Error('La escalada ya terminó');
  const segundos = logrado ? Math.max(0, Math.min(REGLAS.topeDeSobra, Math.floor(sobra))) : 0;
  const puntos = logrado ? puntosDelPiso(segundos, escalada.pisosConDoble > 0) : 0;
  let conEscudo = false;
  if (logrado) escalada.logrados++;
  else if (escalada.escudos > 0) { escalada.escudos--; conEscudo = true; } else escalada.fallos++;
  escalada.puntos += puntos;
  escalada.registro.pisos.push([logrado ? 1 : 0, segundos]);
  if (escalada.pisosConTiempoExtra > 0) escalada.pisosConTiempoExtra--;
  if (escalada.pisosConDoble > 0) escalada.pisosConDoble--;
  escalada.terminada = escalada.fallos >= REGLAS.fallosParaTerminar || escalada.piso >= REGLAS.pisosMaximos;
  escalada.piso++;
  return { puntos, conEscudo };
}

/** Si antes del piso que toca hay que elegir mejora: al terminar cada tramo, mientras la escalada siga. */
export function tocaMejora(escalada) {
  const jugados = escalada.piso - 1;
  return !escalada.terminada && jugados > 0 && jugados % REGLAS.pisosPorTramo === 0 && escalada.registro.mejoras.length < jugados / REGLAS.pisosPorTramo;
}

/** Aplica la mejora elegida. */
export function eligeMejora(escalada, mejora) {
  if (!tocaMejora(escalada)) throw new Error('Ahora no toca elegir mejora');
  if (mejora === 'escudo') escalada.escudos = Math.min(REGLAS.escudosMaximos, escalada.escudos + 1);
  else if (mejora === 'tiempo') escalada.pisosConTiempoExtra = REGLAS.pisosDeTiempoExtra;
  else if (mejora === 'doble') escalada.pisosConDoble = REGLAS.pisosDeDoble;
  else throw new Error('Mejora desconocida: ' + mejora);
  escalada.registro.mejoras.push(mejora);
}

/**
 * Repite una escalada a partir de su registro, como hace el servidor, y devuelve cómo quedó.
 * Lanza un error si el registro no puede salir de una escalada jugada con estas reglas.
 */
export function repiteEscalada(registro) {
  const escalada = nuevaEscalada(), mejoras = [...registro.mejoras];
  for (const [logrado, sobra] of registro.pisos) {
    if (tocaMejora(escalada)) {
      if (!mejoras.length) throw new Error('Falta una mejora en el registro');
      eligeMejora(escalada, mejoras.shift());
    }
    anotaPiso(escalada, { logrado: logrado === 1, sobra });
  }
  if (mejoras.length) throw new Error('Sobran mejoras en el registro');
  return escalada;
}

// ------------------------------------------------------------ la escalada del día

const ZONA_DE_MITOPIA = 'America/Mexico_City'; // la misma con la que el servidor cambia de día (mitopia_hoy)

/** La fecha de Mitopía en ese momento, como '2026-12-26': es la misma para todos, estén donde estén. */
export function diaDeMitopia(momento = new Date()) {
  const partes = new Intl.DateTimeFormat('en-US', { timeZone: ZONA_DE_MITOPIA, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(momento);
  const parte = (tipo) => partes.find((p) => p.type === tipo).value;
  return parte('year') + '-' + parte('month') + '-' + parte('day');
}

/** Número entero a partir de un texto (FNV-1a de 32 bits): la semilla de un día. */
function semillaDe(texto) {
  let semilla = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) semilla = Math.imul(semilla ^ texto.charCodeAt(i), 0x01000193);
  return semilla >>> 0;
}

/** Generador de números al azar repetible (mulberry32): con la misma semilla da siempre la misma serie. */
function azarCon(semilla) {
  let estado = semilla;
  return () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Los juegos en un orden al azar que solo depende de la semilla. */
function baraja(juegos, semilla) {
  const azar = azarCon(semilla), orden = [...juegos];
  for (let i = orden.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [orden[i], orden[j]] = [orden[j], orden[i]];
  }
  return orden;
}

/**
 * La escalada de un día: qué juego toca en cada piso. Pasan todos los juegos antes de que alguno se repita, y el
 * mismo juego nunca sale dos pisos seguidos.
 * @param {string} dia la fecha, como '2026-12-26'
 * @param {string[]} juegos los juegos que pueden salir
 * @returns {(piso: number) => string} el juego de ese piso (desde 1)
 */
export function escaladaDelDia(dia, juegos) {
  const vueltas = [];        // cada vuelta es una baraja completa de los juegos
  const vuelta = (n) => {
    while (vueltas.length <= n) {
      const orden = baraja(juegos, semillaDe('escalada:' + dia + ':' + vueltas.length));
      const anterior = vueltas[vueltas.length - 1];
      if (anterior && orden.length > 1 && orden[0] === anterior[anterior.length - 1]) [orden[0], orden[1]] = [orden[1], orden[0]];
      vueltas.push(orden);
    }
    return vueltas[n];
  };
  return (piso) => vuelta(Math.floor((piso - 1) / juegos.length))[(piso - 1) % juegos.length];
}
