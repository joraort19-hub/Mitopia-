// Mitopía · recorridos: una pista fija, escrita a mano, para el molde de carrera (corredor.js).
//
// Una partida normal arma su pista al azar. Un nivel de Aventura trae la suya: una lista de filas que siempre es la
// misma, con la meta al final. Cada fila se escribe como se ve la pista de frente, de izquierda a derecha:
//
//   '1.*'            en el suelo: un obstáculo a la izquierda, nada en el centro y premios a la derecha
//   '... .o. 2..'    volando o nadando: tres alturas (abajo, en medio y arriba), cada una con sus tres carriles
//
//   .        nada
//   1 a 9    el obstáculo con ese número, en el orden en que el juego los declara
//   *        una hilera de premios
//   o        un aro
//   x        la pieza especial del juego (una rampa, un imán)
//
// Este archivo no depende del motor: lo cargan igual el molde y las pruebas de Node.

export const CARRILES = 3;
export const DISTANCIA_A_LA_PRIMERA_FILA = 30;   // unidades: al empezar hay un respiro antes de lo primero
const ALTURAS_POSIBLES = [1, 3];           // en el suelo o por el aire
const NADA = '.', PREMIOS = '*', ARO = 'o', ESPECIAL = 'x';
const PASOS_ENTRE_FILAS = 1;               // carriles (y alturas) que da tiempo de cambiar entre una fila y la siguiente

/**
 * Lo que hay en una fila.
 * @param {string} texto la fila, como se escribe arriba
 * @param {number} alturas 1 en el suelo, 3 por el aire
 * @returns {{carril: number, altura: number, tipo: 'obstaculo'|'premio'|'aro'|'especial', numero?: number}[]}
 *   `numero`: cuál obstáculo, desde 0
 */
export function leeFila(texto, alturas) {
  const grupos = String(texto).split(' ');
  if (grupos.length !== alturas || grupos.some((grupo) => grupo.length !== CARRILES)) {
    throw new Error('Fila mal escrita: «' + texto + '» (van ' + alturas + ' grupos de ' + CARRILES + ' casillas)');
  }
  const cosas = [];
  grupos.forEach((grupo, altura) => {
    [...grupo].forEach((casilla, carril) => {
      if (casilla === NADA) return;
      if (casilla === PREMIOS) cosas.push({ carril, altura, tipo: 'premio' });
      else if (casilla === ARO) cosas.push({ carril, altura, tipo: 'aro' });
      else if (casilla === ESPECIAL) cosas.push({ carril, altura, tipo: 'especial' });
      else if (casilla >= '1' && casilla <= '9') cosas.push({ carril, altura, tipo: 'obstaculo', numero: +casilla - 1 });
      else throw new Error('Casilla desconocida «' + casilla + '» en la fila «' + texto + '»');
    });
  });
  return cosas;
}

/**
 * Un recorrido listo para usarse.
 * @param {{rapidez: number, cada: number, filas: string[]}} recorrido
 *   rapidez: unidades por segundo, fija de principio a fin · cada: unidades entre una fila y la siguiente
 * @param {{alturas: number, obstaculos: number}} pista lo que admite el juego: alturas (1 o 3) y cuántos obstáculos declara
 * @returns {{rapidez: number, cada: number, filas: object[][]}}
 */
export function leeRecorrido(recorrido, pista) {
  if (!ALTURAS_POSIBLES.includes(pista.alturas)) throw new Error('Una pista tiene 1 o 3 alturas');
  if (!(recorrido.rapidez > 0) || !(recorrido.cada > 0)) throw new Error('El recorrido pide rapidez y distancia entre filas mayores que cero');
  if (!Array.isArray(recorrido.filas) || !recorrido.filas.length) throw new Error('El recorrido no trae filas');
  const filas = recorrido.filas.map((texto) => leeFila(texto, pista.alturas));
  for (const cosa of filas.flat()) {
    if (cosa.tipo === 'obstaculo' && cosa.numero >= pista.obstaculos) throw new Error('El juego no tiene un obstáculo número ' + (cosa.numero + 1));
  }
  return { rapidez: recorrido.rapidez, cada: recorrido.cada, filas };
}

/** Unidades de la salida al arco de meta, que va una fila después de la última. */
export function largoDelRecorrido(recorrido) {
  return DISTANCIA_A_LA_PRIMERA_FILA + recorrido.filas.length * recorrido.cada;
}

/** Segundos que tarda en recorrerse, a su rapidez, de la salida a la meta. */
export function segundosDelRecorrido(recorrido) {
  return largoDelRecorrido(recorrido) / recorrido.rapidez;
}

/**
 * Lo más que se puede juntar en un recorrido sin tocar ningún obstáculo, cambiando como mucho un carril y una
 * altura entre fila y fila. Sirve para comprobar que una pista se puede pasar y que su meta se puede lograr.
 * @param {object[][]} filas las de `leeRecorrido`
 * @param {number} alturas 1 o 3
 * @param {(cosa: object) => number} valor lo que vale recoger cada premio o aro
 * @returns {number|null} el mejor total, o null si no hay forma de pasar sin chocar
 */
export function mejorCamino(filas, alturas, valor) {
  const casillas = CARRILES * alturas, indice = (carril, altura) => altura * CARRILES + carril;
  const centro = indice(Math.floor(CARRILES / 2), Math.floor(alturas / 2));   // donde empieza quien juega
  let mejor = new Array(casillas).fill(null);
  mejor[centro] = 0;
  for (const fila of filas) {
    const cerrada = new Array(casillas).fill(false), gana = new Array(casillas).fill(0);
    for (const cosa of fila) {
      if (cosa.tipo === 'obstaculo') cerrada[indice(cosa.carril, cosa.altura)] = true;
      else gana[indice(cosa.carril, cosa.altura)] += valor(cosa);
    }
    const siguiente = new Array(casillas).fill(null);
    for (let altura = 0; altura < alturas; altura++) {
      for (let carril = 0; carril < CARRILES; carril++) {
        const aqui = indice(carril, altura);
        if (cerrada[aqui]) continue;
        for (let deAltura = Math.max(0, altura - PASOS_ENTRE_FILAS); deAltura <= Math.min(alturas - 1, altura + PASOS_ENTRE_FILAS); deAltura++) {
          for (let deCarril = Math.max(0, carril - PASOS_ENTRE_FILAS); deCarril <= Math.min(CARRILES - 1, carril + PASOS_ENTRE_FILAS); deCarril++) {
            const antes = mejor[indice(deCarril, deAltura)];
            if (antes != null && (siguiente[aqui] == null || antes + gana[aqui] > siguiente[aqui])) siguiente[aqui] = antes + gana[aqui];
          }
        }
      }
    }
    mejor = siguiente;
  }
  const posibles = mejor.filter((total) => total != null);
  return posibles.length ? Math.max(...posibles) : null;
}
