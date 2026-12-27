// Mitopía · retos: una meta concreta para una partida corta («junta 5 estrellas», «llega sin chocar»).
//
// Una partida normal no tiene reto: se juega por puntos hasta que se acaba el tiempo. Con reto, la partida termina
// en cuanto la meta se logra o se vuelve imposible. Lo usan los pisos de la Escalada del Gran Árbol y los niveles
// de Aventura; en un nivel, lograr la meta no termina la partida (ver partida.js).
//
// Este archivo no depende del motor: lo cargan igual el juego y las pruebas de Node.

/**
 * Tipos de reto. `cuanto` es la cantidad que pide cada uno.
 *   aciertos   lograr tantos aciertos (estrellas, parejas, notas…) antes de que se acabe el tiempo
 *   racha      lograr tantos aciertos seguidos, sin fallar entre uno y otro
 *   puntos     sumar tantos puntos antes de que se acabe el tiempo
 *   pasos      avanzar tanto en lo propio del juego (gelatinas apiladas, columnas saltadas, metros subidos…);
 *              cada juego dice qué cuenta como paso al llamar a `J.paso`
 *   sinChocar  aguantar hasta que se acabe el tiempo sin recibir un solo golpe (no usa `cuanto`)
 */
export const TIPOS_DE_RETO = ['aciertos', 'racha', 'puntos', 'pasos', 'sinChocar'];

/**
 * El reto de una partida: lleva la cuenta y dice cuándo se logró o se perdió.
 * @param {{tipo: string, cuanto?: number}} pedido
 * @returns {{
 *   tipo: string, cuanto: number, avance: number, logrado: boolean, perdido: boolean, decidido: boolean,
 *   alAcertar: () => void, alFallar: () => void, alSumar: (puntos: number) => void, alDarPasos: (cuantos: number) => void,
 *   alChocar: () => void, alAcabar: (motivo?: string) => void,
 * }}
 *   avance: de 0 a 1, lo que se lleva de la meta (en `sinChocar` lo pone quien lleva el reloj)
 *   decidido: ya se logró o ya se perdió; lo que pase después no cambia el resultado
 *   alSumar(puntos): recibe el marcador completo de la partida, no lo recién ganado
 *   alDarPasos(cuantos): recibe lo recién avanzado; puede ser una fracción (medio metro subido)
 *   alAcabar(motivo): la partida terminó: 'tiempo', 'meta' (el juego mismo se completó) o nada (el juego se perdió).
 *     Un reto de cuenta que no llegó a su cantidad se pierde, acabe como acabe; uno de `sinChocar` se logra al llegar
 *     al final sin golpes
 */
export function creaReto({ tipo, cuanto = 1 }) {
  if (!TIPOS_DE_RETO.includes(tipo)) throw new Error('Reto desconocido: ' + tipo);
  if (tipo !== 'sinChocar' && !(cuanto >= 1)) throw new Error('El reto «' + tipo + '» pide una cantidad de 1 o más');
  let cuenta = 0;
  const reto = {
    tipo, cuanto, avance: 0, logrado: false, perdido: false,
    get decidido() { return reto.logrado || reto.perdido; },

    alAcertar() {
      if (tipo === 'aciertos' || tipo === 'racha') lleva(cuenta + 1);
    },
    alFallar() {
      if (tipo === 'racha') lleva(0);
    },
    alSumar(puntos) {
      if (tipo === 'puntos') lleva(puntos);
    },
    alDarPasos(cuantos) {
      if (tipo === 'pasos') lleva(cuenta + cuantos);
    },
    alChocar() {
      if (tipo === 'sinChocar' && !reto.decidido) reto.perdido = true;
    },
    alAcabar(motivo) {
      if (reto.decidido) return;
      const aguanto = tipo === 'sinChocar' && (motivo === 'tiempo' || motivo === 'meta');
      if (aguanto) { reto.avance = 1; reto.logrado = true; } else reto.perdido = true;
    },
  };

  function lleva(nueva) {
    if (reto.decidido) return;
    cuenta = nueva;
    reto.avance = Math.max(0, Math.min(1, cuenta / cuanto));
    if (cuenta >= cuanto) reto.logrado = true;
  }
  return reto;
}
