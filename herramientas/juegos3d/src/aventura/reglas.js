// Mitopía · Aventuras por tierra: las reglas del juego, sin motor.
//
// Cada tierra tiene un camino de 10 niveles: 9 con los tres juegos de la tierra y, al final, el duelo con su
// guardián. Cada nivel tiene una pista fija y una meta (ver reto.js). Lograr la meta da 1 estrella; con más puntos
// se ganan la segunda y la tercera. Por eso un nivel no se corta al lograr la meta: se juega hasta el final de su
// pista o de su reloj, y todos tienen el mismo trecho para juntar puntos. Cada nivel dice cuántas estrellas de la
// tierra pide para abrirse (`pide`).
//
// Aquí va lo que decide el juego: cuántas estrellas da una partida. Lo que se guarda (las mejores estrellas de
// cada nivel, qué niveles están abiertos y los Mitopuntos por estrella nueva) lo lleva el portal, que es quien
// tiene la partida guardada: herramientas/v261/recursos/aventura.portal.js.
//
// Los niveles están en datos/aventuras.json. Este archivo no depende del motor: lo cargan igual el juego y las
// pruebas de Node.

export const ESTRELLAS_POR_NIVEL = 3;

/**
 * Estrellas que da una partida de ese nivel.
 * @param {{estrellas: [number, number]}} nivel `estrellas`: puntos que piden la segunda y la tercera
 * @param {{logrado: boolean, puntos: number}} resultado
 * @returns {number} de 0 a 3
 */
export function estrellasDe(nivel, { logrado, puntos }) {
  if (!logrado) return 0;
  return 1 + nivel.estrellas.filter((pide) => puntos >= pide).length;
}

/**
 * Puntos que pide la estrella que sigue a las que se ganaron, o null si no la decide el marcador: la primera es
 * por lograr la meta y después de la tercera no hay más.
 * @param {{estrellas: [number, number]}} nivel
 * @param {number} ganadas de 0 a 3
 * @returns {number|null}
 */
export function puntosDeLaSiguiente(nivel, ganadas) {
  return ganadas >= 1 && ganadas < ESTRELLAS_POR_NIVEL ? nivel.estrellas[ganadas - 1] : null;
}

/**
 * Lanza un error si la tabla de una tierra no se puede jugar de principio a fin.
 * @param {{niveles: {pide: number, estrellas: [number, number]}[]}} tierra
 */
export function revisaLaTierra(tierra) {
  tierra.niveles.forEach((nivel, i) => {
    const numero = i + 1, alcanzables = i * ESTRELLAS_POR_NIVEL, anterior = i > 0 ? tierra.niveles[i - 1].pide : 0;
    if (!Number.isInteger(nivel.pide) || nivel.pide < 0) throw new Error('El nivel ' + numero + ' no dice cuántas estrellas pide');
    if (i === 0 && nivel.pide !== 0) throw new Error('El nivel 1 tiene que estar abierto desde el principio');
    if (nivel.pide > alcanzables) throw new Error('El nivel ' + numero + ' pide ' + nivel.pide + ' estrellas y antes solo hay ' + alcanzables);
    if (nivel.pide < anterior) throw new Error('El nivel ' + numero + ' pide menos estrellas que el anterior');
    const [dos, tres] = nivel.estrellas;
    if (!(dos > 0 && tres > dos)) throw new Error('El nivel ' + numero + ' pide más puntos para la tercera estrella que para la segunda');
  });
}
