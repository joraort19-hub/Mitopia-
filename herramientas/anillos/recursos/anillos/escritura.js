// Mitopía · Los Anillos del Gran Árbol: la escritura de ramas.
//
// Los Oyentes tenían veintisiete letras y le dejaron tres a cada tierra. Cada letra es una rama derecha con ramitas a
// tres alturas, y a cada altura hay tres maneras de que esté: sin ramita, con una a la izquierda o con una a la derecha.
// Tres veces tres veces tres son veintisiete. Las dos alturas de arriba dicen de qué tierra es la letra, y la de abajo,
// cuál de sus tres: por eso las letras que se aprenden juntas se parecen. Este archivo solo dibuja.

const ALTURAS = [16, 32, 48];                // de arriba abajo; la letra mide 44 × 64
const HOJITA = 'c3 -5 9 -5 11 -1c-3 5 -9 5 -11 1z';

/** El lugar de cada letra: `reparto` es la lista de las tres letras de cada tierra, en orden («SER», «LUZ»…). */
export function elAlfabeto(reparto) {
  return Object.fromEntries(reparto.flatMap((letras, tierra) => [...letras].map((letra, cual) => [letra, tierra * 3 + cual])));
}

function ramita(altura, lado, conHoja) {
  const y = ALTURAS[altura], x = 22 + 13 * lado;
  const punta = conHoja ? `<path class="an-hoja" d="M${x} ${y - 11}${lado > 0 ? HOJITA : HOJITA.replace(/(-?\d+) (-?\d+)/g, (_, a, b) => `${-a} ${b}`)}"/>` : '';
  return `<path d="M22 ${y}Q${22 + 5 * lado} ${y - 3} ${x} ${y - 11}"/>${punta}`;
}

/** El dibujo (SVG) de la letra que ocupa el lugar `numero`, de 0 a 26. */
export function laRunica(numero) {
  const alturas = [Math.floor(numero / 9) % 3, Math.floor(numero / 3) % 3, numero % 3];
  const ramitas = alturas.map((cual, altura) => (cual ? ramita(altura, cual === 1 ? -1 : 1, altura === 0) : ''));
  return `<svg class="an-letra" viewBox="0 0 44 64" aria-hidden="true"><path class="an-tallo" d="M22 60Q${20 + numero % 5} 34 22 5"/>${ramitas.join('')}</svg>`;
}
