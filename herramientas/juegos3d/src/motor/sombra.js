// Mitopía · sombra: por dónde cae en el suelo la sombra de algo alto. Puro: hace cuentas, no toca la escena.
//
// Sirve para plantar lo que adorna (un árbol junto a la mesa de un memorama) donde su sombra no tape lo que el
// jugador tiene que leer.

const TRAMOS_DEL_TRONCO = 4;    // puntos del tronco, del pie a la copa, en que se revisa su sombra

/**
 * Dónde cae en el suelo la sombra de un punto que está a la altura `alto` sobre (x, z). `sol` es la posición del
 * sol, que alumbra hacia el centro de la escena.
 */
export function sombraEnElSuelo(sol, x, z, alto) {
  return { x: x - (sol.x / sol.y) * alto, z: z - (sol.z / sol.y) * alto };
}

/**
 * ¿La sombra de algo alto plantado en (x, z) toca la zona? Cuenta el tronco, del pie a la copa, y la copa entera:
 * abre a la altura `alto` y alcanza `alcance` a la redonda.
 * @param {{ medioAncho: number, medioFondo: number }} zona un rectángulo del suelo centrado en el origen
 * @param {{ x: number, y: number, z: number } | null} sol la posición del sol; sin sol no hay sombra
 */
export function daSombraEn(zona, sol, { x, z, alto, alcance }) {
  if (!sol) return false;
  for (let tramo = 0; tramo <= TRAMOS_DEL_TRONCO; tramo++) {
    const sombra = sombraEnElSuelo(sol, x, z, (alto * tramo) / TRAMOS_DEL_TRONCO);
    const holgura = tramo === TRAMOS_DEL_TRONCO ? alcance : 0;
    if (Math.abs(sombra.x) < zona.medioAncho + holgura && Math.abs(sombra.z) < zona.medioFondo + holgura) return true;
  }
  return false;
}
