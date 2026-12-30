/* La sorpresa escondida de cada tierra: su dibujo, en el mapa donde se busca y en la vitrina del pasaporte. */
import { esLaMuestra } from '../nucleo/dibujos.js';
import { escapa } from '../nucleo/dom.js';
import { TIERRAS } from '../nucleo/pagina.js';

/* Lo que se ve en la vitrina mientras una sorpresa sigue escondida. */
const HUEVO = '<i class="huevo282"></i>';

const archivoDe = tierra => `img/sorpresas/${tierra}.webp`;

export function dibujoDeSorpresa(tierra) {
  return `<img src="${archivoDe(tierra)}" width="120" height="120" alt="" decoding="async">`;
}

export function vitrinaDeSorpresas(halladas) {
  return `<div class="vitrina-s">${Object.keys(TIERRAS)
    .map(tierra => {
      const hallada = (halladas && halladas[tierra]) || esLaMuestra(archivoDe(tierra));
      return `<span class="${hallada ? 'hay' : ''}" title="${escapa(TIERRAS[tierra])}: ${hallada ? 'encontrada' : 'aún escondida'}">${hallada ? dibujoDeSorpresa(tierra) : HUEVO}<small>${escapa(TIERRAS[tierra])}</small></span>`;
    })
    .join('')}</div>`;
}
