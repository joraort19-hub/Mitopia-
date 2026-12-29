/* El Mirador de la copa: las nueve tierras a lo lejos, desde lo más alto del Gran Árbol. Va por capas (la vista, las tierras
   y el barandal) y cada una se mueve un poco distinto con el ratón, para que se sienta la distancia. */
import { clasico } from '../cuenta/diario.js';
import { busca, escapa, signo } from '../nucleo/dom.js';
import { paginaDeTierra, sinMovimiento, TIERRAS } from '../nucleo/pagina.js';

/* Dónde queda cada tierra: en el mismo orden que en el mapa del mundo, y de lejos a cerca. */
const FILAS = [
  ['draco', 'aurora', 'dulce'],
  ['cempasuchil', 'isla', 'caldera'],
  ['coralina', 'heroes', 'oasis'],
];
const NUBES = 3;
const EN_CELULAR = '(max-width:640px)';

function tierraALoLejos(clave, fila, columna) {
  const lugar = `mir-tierra f${fila} c${columna}`;
  if (!((clasico()?.visTie || {})[clave] | 0)) {
    const nube = ((fila + columna) % NUBES) + 1;
    return `<span class="${lugar} lejos" title="Una tierra que aún no visitas"><img src="img/particulas/nube-${nube}.webp" width="120" height="80" alt=""><b>¿?</b></span>`;
  }
  return `<a class="${lugar}" href="${paginaDeTierra(clave)}"><img src="img/mirador/lejos-${clave}.webp" width="480" height="300" alt=""><b>${escapa(TIERRAS[clave])}</b></a>`;
}

function sigueAlRaton(mirador) {
  if (sinMovimiento() || !matchMedia('(hover: hover)').matches) {
    return;
  }
  mirador.addEventListener('pointermove', evento => {
    const marco = mirador.getBoundingClientRect();
    mirador.style.setProperty('--mira', (((evento.clientX - marco.left) / marco.width) * 2 - 1).toFixed(3));
  });
  mirador.addEventListener('pointerleave', () => mirador.style.setProperty('--mira', 0));
}

export function pintaMirador() {
  const zona = busca('#mirador-dyn');
  if (!zona) {
    return;
  }
  const tierras = FILAS.flat().filter(clave => TIERRAS[clave]);
  const visitadas = tierras.filter(clave => (clasico()?.visTie || {})[clave]).length;
  const aLoLejos = FILAS.flatMap((fila, lejos) =>
    fila.map((clave, columna) => (TIERRAS[clave] ? tierraALoLejos(clave, lejos + 1, columna + 1) : '')),
  ).join('');
  zona.innerHTML = `<div class="mirador"><picture class="mir-vista"><source media="${EN_CELULAR}" srcset="img/mirador/cielo-alto.webp"><img src="img/mirador/cielo-ancho.webp" width="1920" height="1080" alt="" fetchpriority="high"></picture><div class="mir-tierras">${aLoLejos}</div><picture class="mir-baranda"><source media="${EN_CELULAR}" srcset="img/mirador/baranda.webp"><img src="img/mirador/baranda-doble.webp" width="2200" height="475" alt=""></picture></div><p class="centro">Desde aquí distingues <b>${visitadas}</b> de ${tierras.length} tierras. Las que aún no visitas se pierden en la bruma: viaja a ellas desde el <a href="mapa.html">mapa del mundo</a>.</p><p class="fila"><a class="btn" href="cielo.html">${signo('estrella')} Mirar el cielo</a><a class="btn gris" href="arbol.html">Bajar</a></p>`;
  sigueAlRaton(busca('.mirador', zona));
}
