// Mitopía · Los Anillos del Gran Árbol: la pestaña «El árbol»: la frase que va diciendo y sus anillos por época.
import { ANILLOS, EPOCAS } from './anillos.js';
import { fechaDicha } from './piezas.js';

const eraDe = ({ v }) => v.split('.')[0];

export function pinta(comun, panel) {
  const { escapa } = comun.portal, eras = [...new Set(ANILLOS.map(eraDe))].reverse();
  const renglon = (anillo, cual) => `<li><button type="button" data-anillo="${cual}"><span class="an-marca">${cual + 1}</span><span><b>${escapa(anillo.t)}</b><small>${anillo.v}${anillo.f ? ` · ${fechaDicha(anillo.f)}` : ''}</small><span>${escapa(anillo.c)}</span></span></button></li>`;
  panel.innerHTML = `
    <div class="caja an-lo-que-dice"><h2>Lo que va diciendo</h2><div class="in"><p>El Gran Árbol habla tan despacio que solo le cabe una palabra en cada anillo. Los Oyentes esperaban un año por cada una. Nosotros, lo que tarda en salir una versión.</p>
      <p class="an-frase-entera">${ANILLOS.map(({ p }, cual) => (p ? `<button type="button" data-anillo="${cual}"${cual === ANILLOS.length - 1 ? ' class="an-la-nueva"' : ''} aria-label="${escapa(p)}: anillo ${cual + 1}">${escapa(p)}</button>` : '')).join(' ')}…</p>
      <p class="an-nota">Va a la mitad. La palabra que sigue llega con la próxima actualización.</p></div></div>
    <h2 class="an-sub">Anillo por anillo</h2>
    ${eras.map((era, cual) => `<details class="caja an-era"${cual ? '' : ' open'}><summary>${escapa(EPOCAS[era] || `Versión ${era}`)} <small>versión ${era}</small></summary><ol class="in an-lista-de-anillos">${ANILLOS.map((anillo, lugar) => [anillo, lugar]).filter(([anillo]) => eraDe(anillo) === era).reverse().map(([anillo, lugar]) => renglon(anillo, lugar)).join('')}</ol></details>`).join('')}`;
  panel.onclick = (toque) => {
    const boton = toque.target.closest('[data-anillo]');
    if (boton) comun.eligeElAnillo(Number(boton.dataset.anillo));
  };
}
