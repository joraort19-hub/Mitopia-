// Mitopía · La Trenza: lo que se pide desde otras páginas.
//
// El papel de un objeto en su nudo (en la lupa y en el Códice) y el cabo suelto que hay que ir a recoger a un lugar.
import { NUDOS } from './indice.js';
import { conArticulo, elIcono, loGanado } from './piezas.js';
import { dondeEsta, guardadoDe, oyeLaMemoria, recogeElCabo, yaConto } from './reglas.js';

/** Pone en `hueco` de qué hilo es un objeto, en qué nudo estuvo y, si es de quien juega, lo que recuerda. */
export async function ponElPapel(portal, { id, hueco }) {
  const suyo = dondeEsta(NUDOS).get(id);
  if (!suyo) {
    hueco.remove();
    return;
  }
  const { nudo, hilo } = suyo, { escapa } = portal, historia = (await import(`./nudos/${nudo.id}.js`)).default;
  const enlace = `<a href="cuaderno.html?hoja=trenza#${nudo.id}">«${escapa(nudo.titulo)}»</a>`, tuyo = portal.tiene(id);

  function pintalo(hecho) {
    const oido = tuyo && yaConto(guardadoDe(portal.partida()), id);
    const recuerda = oido ? `<p class="tz-memoria">${escapa(historia.papeles[id])}</p>${hecho ? loGanado(portal, hecho) : ''}`
      : tuyo ? '<p><button type="button" class="btn chico verde-b" data-recuerda>Oír lo que recuerda</button></p>'
        : `<p>Cuando sea tuyo, te cuenta qué hacía ahí y abre la versión ${conArticulo(hilo, true)}.</p>`;
    hueco.innerHTML = `<p class="tz-de-que-hilo">${elIcono(hilo)}<span>Es ${conArticulo(hilo, true)} y estuvo en ${enlace}.</span></p>${recuerda}`;
    const boton = hueco.querySelector('[data-recuerda]');
    if (boton) boton.addEventListener('click', () => pintalo(oyeLaMemoria(portal, guardadoDe(portal.partida()), id)));
  }
  pintalo();
}

/** Recoge el cabo escondido en un lugar y dice en `hueco` lo que se ganó. */
export function recogeElEscondido(portal, hueco) {
  const hecho = recogeElCabo(portal, guardadoDe(portal.partida()), 'donde');
  hueco.innerHTML = `${loGanado(portal, hecho, hecho.hilito ? 'y un hilito' : '')}<p><b>Recogiste el cabo suelto.</b> ${hecho.hilito ? 'Con los tres de hoy hiciste un hilito.' : 'Los otros dos de hoy te esperan en la Trenza.'} <a href="cuaderno.html?hoja=trenza#hoy">Ver los cabos de hoy</a></p>`;
}
