// Mitopía · reglas del Gran Tablero: lo que da cada casilla, cuánto cabe en la bolsa y qué guarda el cofre.
//
// No depende del motor ni de la página, así que se prueba sola (prueba/tablero.test.mjs). Todo lo que se sortea
// recibe su azar (una función como Math.random): las pruebas le pasan uno fijo.
//
// El premio del cofre lo sortea el portal (con cuenta, el servidor) con estos mismos pesos y lleva la cuenta de
// un premio por día; aquí solo se sortea cuando el juego corre suelto, de demostración.

export const PREMIOS_DEL_COFRE = Object.freeze([10000, 20000, 50000, 80000, 100000]);

/** Cuánto pesa cada premio según el lugar en que se llegó a la meta: quien llega antes abre un cofre mejor. */
export const PESOS_DEL_COFRE = Object.freeze({
  1: [30, 30, 22, 12, 6],
  2: [42, 30, 16, 8, 4],
  3: [48, 30, 13, 6, 3],
  4: [52, 30, 11, 5, 2],
});
const ULTIMO_LUGAR = 4;

/** Rareza del accesorio de una casilla Objeto, con su peso. Los nombres son los que el portal reconoce. */
export const RAREZAS = Object.freeze([['Normal', 60], ['Poco común', 25], ['Raro', 10], ['Muy raro', 4], ['Legendario', 1]]);

export const BOLSA_MAXIMA = 30000;
export const GANANCIAS = Object.freeze([500, 1000, 1000, 1500, 2000, 3000]);
export const PERDIDAS = Object.freeze([300, 500, 800, 1000, 1500]);
export const DUELO = Object.freeze({ gana: 2000, pierde: 1000 });
export const CARAS_DEL_DADO = 6;
/** Con casillas Estrella se vuelve a tirar, pero a lo más tres veces en un turno. */
export const TIROS_POR_TURNO = 3;
/** Lo que puede salir en la ruleta: el tipo de casilla que se juega enseguida. La rueda las trae dos veces. */
export const OPCIONES_DE_LA_RULETA = Object.freeze(['mas', 'objeto', 'avanza', 'retrocede', 'regalo', 'tormenta']);

const AVANCE = Object.freeze({ minimo: 2, maximo: 4 });
const RETROCESO = Object.freeze({ minimo: 2, maximo: 3 });

/** Sortea un lugar de la lista de pesos: lo que pesa más, sale más. Devuelve el índice. */
export function sortea(pesos, azar = Math.random) {
  let resto = azar() * pesos.reduce((suma, peso) => suma + peso, 0);
  for (let i = 0; i < pesos.length; i++) {
    resto -= pesos[i];
    if (resto < 0) return i;
  }
  return pesos.length - 1;
}

export const eligeDe = (lista, azar = Math.random) => lista[Math.floor(azar() * lista.length)];

const enteroEntre = ({ minimo, maximo }, azar) => minimo + Math.floor(azar() * (maximo - minimo + 1));

export const tiraElDado = (azar = Math.random) => enteroEntre({ minimo: 1, maximo: CARAS_DEL_DADO }, azar);

/** Los dos dados de un duelo: [el de quien cayó en la casilla, el de su rival]. Nunca empatan. */
export function tiraElDuelo(azar = Math.random) {
  let retador, rival;
  do { retador = tiraElDado(azar); rival = tiraElDado(azar); } while (retador === rival);
  return [retador, rival];
}

export const pasosDeAvance = (azar = Math.random) => enteroEntre(AVANCE, azar);
export const pasosDeRetroceso = (azar = Math.random) => enteroEntre(RETROCESO, azar);

/** El premio del cofre para quien llegó en ese lugar (1 a 4; cualquier otro cuenta como el último). */
export function premioDelCofre(lugar, azar = Math.random) {
  return PREMIOS_DEL_COFRE[sortea(PESOS_DEL_COFRE[lugar] || PESOS_DEL_COFRE[ULTIMO_LUGAR], azar)];
}

export function rarezaDeUnObjeto(azar = Math.random) {
  return RAREZAS[sortea(RAREZAS.map(([, peso]) => peso), azar)][0];
}

/** La bolsa después de ganar o perder `cambio`: ni baja de cero ni pasa de su tope. */
export const conBolsa = (bolsa, cambio) => Math.max(0, Math.min(BOLSA_MAXIMA, bolsa + cambio));
