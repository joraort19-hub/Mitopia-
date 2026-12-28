/* La sorpresa escondida de cada tierra: su dibujo, en el mapa donde se busca y en la vitrina del pasaporte. */
import { dibujoNuevo, esLaMuestra } from '../nucleo/dibujos.js';
import { escapa } from '../nucleo/dom.js';
import { TIERRAS } from '../nucleo/pagina.js';

/* Las que ya dibujó JROV; las demás son todavía un huevo pintado. */
const DIBUJADAS = ['cempasuchil', 'draco', 'dulce', 'heroes', 'oasis'];

const HUEVO = '<i class="huevo282"></i>';

const archivoDe = tierra => `img/sorpresas/${tierra}.webp`;

export function dibujoDeSorpresa(tierra) {
  const dibujo = archivoDe(tierra);
  return DIBUJADAS.indexOf(tierra) >= 0 || dibujoNuevo(dibujo)
    ? `<img src="${dibujo}" width="120" height="120" alt="" decoding="async">`
    : HUEVO;
}

export function vitrinaDeSorpresas(halladas) {
  return `<div class="vitrina-s">${Object.keys(TIERRAS)
    .map(tierra => {
      const hallada = (halladas && halladas[tierra]) || esLaMuestra(archivoDe(tierra));
      return `<span class="${hallada ? 'hay' : ''}" title="${escapa(TIERRAS[tierra])}: ${hallada ? 'encontrada' : 'aún escondida'}">${hallada ? dibujoDeSorpresa(tierra) : HUEVO}<small>${escapa(TIERRAS[tierra])}</small></span>`;
    })
    .join('')}</div>`;
}
