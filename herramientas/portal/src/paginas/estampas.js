/* El álbum de estampas de las tierras. */
import { cuentaId } from '../cuenta/sesion.js';
import { busca, escapa } from '../nucleo/dom.js';
import { conLugar, paginaDeTierra, TIERRAS, vistaDeTierra } from '../nucleo/pagina.js';
import { partida } from '../partida/partida.js';

export function pintaEstampas() {
  const estampasDyn = busca('#estampas-dyn');
  if (estampasDyn) {
    if (!cuentaId) {
      MITOPIA_ESTADO.faltaCuenta(estampasDyn, 'ver tus estampas');
      return;
    }
    const estampas = partida.clasico.estampas || {};
    const claves = Object.keys(TIERRAS);
    let cuenta = 0;
    claves.forEach(clave => {
      cuenta += (estampas[clave] || []).length;
    });
    estampasDyn.innerHTML = `<p class="centro">Tienes <b>${cuenta}</b> de ${claves.length * 4} estampas. Cada día que visitas una tierra encuentras una estampa nueva de ella.</p>${claves
      .map(clave => {
        const estampa = estampas[clave] || [];
        return `<div class="hoja-album"><h3><a href="${paginaDeTierra(clave)}">${escapa(TIERRAS[clave])}</a> <small>${estampa.length}/4</small></h3><div class="estampas">${[
          1, 2, 3, 4,
        ]
          .map(cada => {
            if (estampa.indexOf(cada) >= 0) {
              return `<span class="estampa" style="background-image:url(${vistaDeTierra(clave)});background-position:${((cada - 1) % 2) * 100}% ${cada > 2 ? 100 : 0}%" role="img" aria-label="Estampa ${cada} ${escapa(conLugar('de', clave))}"><i>${cada}</i></span>`;
            } else {
              return `<span class="estampa falta" aria-label="Estampa ${cada} sin encontrar">${cada}</span>`;
            }
          })
          .join('')}</div></div>`;
      })
      .join('')}`;
  }
}
