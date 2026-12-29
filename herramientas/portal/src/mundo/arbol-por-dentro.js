/* El Gran Árbol por dentro: de la rama que pintó JROV cuelgan tus farolitos y tus listones de deseos. */
import { clasico } from '../cuenta/diario.js';
import { cuentaId } from '../cuenta/sesion.js';
import { busca } from '../nucleo/dom.js';
import { frutosDelArbol } from './isla.js';

/* De dónde cuelga cada uno, en % del dibujo: los farolitos, del tronco hacia la punta; los listones, de la ramita. */
const FAROLITOS = [
  [30, 55.8],
  [31.9, 55.2],
  [33.8, 54.5],
  [35.7, 53.8],
  [37.6, 52.8],
  [39.6, 52.4],
  [41.6, 52.4],
  [43.6, 52.5],
  [45.6, 52.5],
  [47.6, 52.8],
];
const LISTONES = [
  [49.3, 52.9],
  [50.6, 52.8],
  [51.9, 52.7],
  [53.2, 52.7],
  [54.5, 52.6],
  [55.8, 52.4],
];

const en = ([x, y]) => `left:${x}%;top:${y}%`;

export function cuelgaLoTuyo() {
  const lienzo = busca('.arbol-m .lienzo');
  if (!lienzo || !cuentaId) {
    return;
  }
  const farolitos = FAROLITOS.slice(0, frutosDelArbol()).map(lugar => `<i class="farolito" style="${en(lugar)}"></i>`);
  const listones = (clasico()?.listones || [])
    .slice(-LISTONES.length)
    .map(
      (liston, indice) =>
        `<i class="liston l${indice}${liston.ok ? ' ok' : ''}" style="${en(LISTONES[indice])}"></i>`,
    );
  lienzo.insertAdjacentHTML('beforeend', [...farolitos, ...listones].join(''));
}
