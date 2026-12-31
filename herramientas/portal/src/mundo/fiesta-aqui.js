/* La fiesta en la tierra que la celebra: mientras dura, su mapa se viste por fuera y debajo se cuenta de qué se trata. */
import { cuentaId } from '../cuenta/sesion.js';
import { busca, caja, escapa, signo } from '../nucleo/dom.js';
import { conLugar, cuerpo, enEstaPagina, paginaDeTierra, TIERRA } from '../nucleo/pagina.js';
import { mesYDia } from '../nucleo/tiempo.js';
import { nombreDeComida, tiene } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { alPieDelMapa } from './al-pie.js';
import { estaDentro, fechasDeFiesta, FIESTAS, letreroDeFiesta, yaTieneElRegalo } from './fiestas.js';

/* La cinta de papel picado, con el recorte de cada fiesta. */
const cinta = ({ id }) =>
  `<span class="cinta-fiesta" style="--cinta:url(img/fiestas/cinta-${id}.svg)" aria-hidden="true"></span>`;

/* El objeto de la fiesta y si ya está en tu colección. Las páginas de las tierras no cargan el catálogo: su nombre viene en la lista. */
function elObjeto({ objeto: { id, nombre } }) {
  const suyo = cuentaId && partida && tiene(partida, `acc:${id}`);
  return `<div class="objeto-fiesta"><img src="img/objetos/arte/${id}.webp" width="72" height="72" alt="" loading="lazy" decoding="async"><p><small>Su objeto</small><b>${escapa(nombre)}</b>${suyo ? '<span class="ok240">Ya es tuyo</span>' : ''}</p></div>`;
}

const elCuento = ({ cuento }) => cuento.map(parrafo => `<p>${escapa(parrafo)}</p>`).join('');

/** El botón para recibir el regalo, o por qué no está. ``direccion``: a dónde manda. */
export function botonDelRegalo(fiesta, direccion) {
  if (!cuentaId || !partida) {
    return '<a class="btn verde-b" href="adoptar.html">Adopta un Mitpet y recibe el regalo</a>';
  }
  return yaTieneElRegalo(fiesta)
    ? '<span class="ok240">Regalo recibido</span>'
    : `<a class="btn verde-b" href="${direccion}">Recibir el regalo de la fiesta</a>`;
}

/** Las doce, para el Calendario: cada una con sus fechas, su tierra, su objeto y su cuento. */
export function lasDoceFiestas() {
  const hoy = mesYDia();
  const una = fiesta => {
    const ahora = estaDentro(hoy, fiesta);
    return `<li id="fiesta-${fiesta.id}"${ahora ? ' class="ahora"' : ''}>${cinta(fiesta)}${letreroDeFiesta(fiesta)}<p class="cuando-fiesta">${ahora ? '<span class="ok240">¡Es hoy!</span> ' : ''}${escapa(fechasDeFiesta(fiesta))}, <a href="${paginaDeTierra(fiesta.tierra)}">${escapa(conLugar('en', fiesta.tierra))}</a></p><p>${escapa(fiesta.resumen)}</p>${elObjeto(fiesta)}<details><summary>Leer su cuento</summary>${elCuento(fiesta)}</details></li>`;
  };
  return `${caja('Las doce fiestas', 'regalo')}<p class="nota">Una cada mes. Mientras dura, la tierra que la celebra se viste, su fama vale el doble y ahí te dan el regalo: el objeto de la fiesta, 2 comidas y 5,000 MP.</p><ul class="doce-fiestas">${FIESTAS.map(una).join('')}</ul></div></div>`;
}

/** En la página de la tierra que está de fiesta. */
export function vistelaTierra() {
  const fiesta = FIESTAS.find(cada => cada.tierra === TIERRA && estaDentro(mesYDia(), cada));
  const mapa = fiesta && busca('.mapa');
  if (!mapa || busca('.fiesta-aqui')) return;
  cuerpo.dataset.fiesta = fiesta.id;
  fiesta.colores.forEach((color, cual) => cuerpo.style.setProperty(`--fiesta${cual + 1}`, color));
  if (!busca('.cinta-fiesta')) mapa.insertAdjacentHTML('beforebegin', cinta(fiesta));
  alPieDelMapa().insertAdjacentHTML(
    'afterend',
    `<section class="caja fiesta-aqui"><h2>${signo('regalo')} Hoy es ${escapa(fiesta.nombre)}</h2><div class="in"><div class="lado-fiesta">${letreroDeFiesta(fiesta)}${elObjeto(fiesta)}</div><div class="cuento-fiesta">${elCuento(fiesta)}<p class="nota">La fiesta es ${escapa(fechasDeFiesta(fiesta))}. El regalo trae el objeto, 2 × ${escapa(nombreDeComida(fiesta.comida))} y 5,000 MP.</p><p>${botonDelRegalo(fiesta, enEstaPagina('accion=fiesta240'))} <a class="btn" href="mundo.html?hoja=calendario">Las doce fiestas</a></p></div></div></section>`,
  );
}
