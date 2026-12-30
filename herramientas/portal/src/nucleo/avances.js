/* Las fichas con avance del Cuaderno y del Álbum: cuánto llevas de cada cosa y a dónde se va por lo que falta. */
import { barraDeAvance, escapa, signo } from './dom.js';
import { miles } from './numeros.js';

/* Lo que dice el avance: «3 de 36», «12» o «Ninguna todavía» si no hay total, o que apenas se está cargando. */
function cuantoLleva(van, total) {
  if (van == null) return 'cargando…';
  if (total) return `${miles(van)} de ${miles(total)}`;
  return van ? miles(van) : 'Ninguna todavía';
}

/** Una ficha: { nombre, icono, van, total, pagina, dice }. `van` nulo es «cargando»; sin `total` no lleva barra. */
export function fichaDeAvance({ nombre, icono, van, total, pagina, dice }) {
  const barra = van == null || !total ? '' : barraDeAvance(van, total);
  return `<a class="col240-f${total && van >= total ? ' completa' : ''}" href="${pagina}">${signo(icono)}<b>${escapa(nombre)}</b><span>${cuantoLleva(van, total)}</span>${barra}${dice ? `<small>${escapa(dice)}</small>` : ''}</a>`;
}

export const fichasDeAvance = lista => `<div class="col240">${lista.map(fichaDeAvance).join('')}</div>`;
