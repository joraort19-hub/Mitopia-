/* La sorpresa escondida de cada tierra: su dibujo, en el mapa donde se busca y en la vitrina del pasaporte. */
import { escapa } from '../nucleo/dom.js';
import { TIERRAS } from '../nucleo/pagina.js';

/* Las que ya dibujó JROV; las demás son todavía un huevo pintado. */
const DIBUJADAS = ['cempasuchil', 'draco', 'dulce', 'heroes', 'oasis'];

export function dibujoDeSorpresa(tierra) {
  return DIBUJADAS.indexOf(tierra) < 0
    ? '<i class="huevo282"></i>'
    : `<img src="img/sorpresas/${tierra}.webp" width="120" height="120" alt="" decoding="async">`;
}

export function vitrinaDeSorpresas(halladas) {
  return `<div class="vitrina-s">${Object.keys(TIERRAS)
    .map(tierra => {
      const hallada = halladas && halladas[tierra];
      return `<span class="${hallada ? 'hay' : ''}" title="${escapa(TIERRAS[tierra])}: ${hallada ? 'encontrada' : 'aún escondida'}">${dibujoDeSorpresa(tierra)}<small>${escapa(TIERRAS[tierra])}</small></span>`;
    })
    .join('')}</div>`;
}
