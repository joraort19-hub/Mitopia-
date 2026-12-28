/* La Copa del Gran Árbol: los regalos que solo se ganan los días de la primera edición. */
import { escribeEnElDiario } from '../cuenta/diario.js';
import { partida } from '../partida/partida.js';
import { COPA } from './calendario.js';
import { apuntaEnLaCopa, copasGanadas, miCopa, miTorneo } from './estado.js';

/* Los trofeos que has ganado: van en tu vitrina y también son cartas del Duelo de tesoros. */
export function misTrofeos() {
  const { torneos, corona } = miCopa();
  const copas = COPA.torneos.filter(({ clave }) => (torneos[clave] || {}).ganada).map(({ trofeo }) => trofeo);
  return corona ? copas.concat(COPA.corona.trofeo) : copas;
}

/* Los títulos que dan la Copa y la Corona. */
export function titulosDeLaCopa() {
  const { corona } = miCopa();
  return [copasGanadas() ? COPA.titulos.copa : '', corona ? COPA.titulos.corona : ''].filter(Boolean);
}

/* Entrega lo de ganar un torneo: el trofeo y sus Mitopuntos, una sola vez, y la Corona al juntar las tres. Devuelve lo que
   se ganó: { trofeo, premio, corona }. No guarda la partida. */
export function entregaLaCopa(torneo, ahora = Date.now()) {
  const mio = miTorneo(torneo.clave);
  if (mio.ganada) return { trofeo: null, premio: 0, corona: false };
  mio.ganada = ahora;
  partida.coins += torneo.premio;
  escribeEnElDiario(`Gané la ${torneo.nombre} en la primera Copa del Gran Árbol.`);
  const corona = copasGanadas() === COPA.torneos.length;
  if (corona) {
    apuntaEnLaCopa().corona = ahora;
    partida.coins += COPA.corona.premio;
    escribeEnElDiario(`Gané las tres copas y la ${COPA.corona.trofeo.nombre}.`);
  }
  return { trofeo: torneo.trofeo, premio: torneo.premio, corona };
}

/* Da la estampa de alguien de Los Diez; la dorada no se cambia por la sencilla. Devuelve si es nueva. */
export function daLaEstampa(clave, dorada) {
  const { estampas } = apuntaEnLaCopa();
  const antes = estampas[clave] | 0;
  estampas[clave] = Math.max(antes, dorada ? 2 : 1);
  return estampas[clave] > antes;
}
