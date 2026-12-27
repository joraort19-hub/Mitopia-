// Mitopía · sorteo: el azar que decide lo que pasa en una partida (qué sale, dónde y cuándo).
//
// Una partida normal se sortea de verdad. Un nivel de Aventura y la escalada de cada día usan una semilla: con la
// misma semilla sale siempre la misma serie de números, así que todos juegan lo mismo.
//
// Lo que solo adorna (un árbol más alto, hacia dónde salta una chispa) no pasa por aquí: usa `azar` y `elige` de
// kit.js. Mezclarlos haría que la serie de un nivel dependiera de cuántos adornos pinta cada equipo.
//
// Este archivo no depende del motor: lo cargan igual el juego y las pruebas de Node.

/** Número entero a partir de un texto (FNV-1a de 32 bits): la semilla de un nivel o la de un día. */
export function semillaDe(texto) {
  let semilla = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) semilla = Math.imul(semilla ^ texto.charCodeAt(i), 0x01000193);
  return semilla >>> 0;
}

/** Generador de números al azar repetible, de 0 a 1 (mulberry32): con la misma semilla da siempre la misma serie. */
export function azarCon(semilla) {
  let estado = semilla;
  return () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Las preguntas que un juego le hace al azar. Cada una gasta un solo número de la serie.
 * @param {number|null} semilla la de un nivel; sin ella, el azar es de verdad
 * @returns {{
 *   azar: (desde: number, hasta: number) => number, entero: (cuantos: number) => number,
 *   elige: <T>(lista: T[]) => T, probable: (probabilidad: number) => boolean,
 * }} entero(n) da de 0 a n − 1; probable(p) es verdadero p de cada vez (0.25: una de cada cuatro)
 */
export function creaSorteo(semilla = null) {
  const siguiente = semilla == null ? Math.random : azarCon(semilla);
  const entero = (cuantos) => Math.floor(siguiente() * cuantos);
  return {
    azar: (desde, hasta) => desde + siguiente() * (hasta - desde),
    entero,
    elige: (lista) => lista[entero(lista.length)],
    probable: (probabilidad) => siguiente() < probabilidad,
  };
}
