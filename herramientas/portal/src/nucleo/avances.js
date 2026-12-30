/* Las fichas con avance del Cuaderno y del Álbum: cuánto llevas de cada cosa y a dónde se va por lo que falta. */
import { barraDeAvance, escapa, signo } from './dom.js';
import { miles } from './numeros.js';

/* Lo que dice el avance: «3 de 36», «12» si no hay total, o que todavía no llega. */
function cuantoLleva(van, total) {
  if (van == null) return 'cargando…';
  return total ? `${miles(van)} de ${miles(total)}` : miles(van);
}

/** Una ficha: { nombre, icono, van, total, pagina, dice }. `van` nulo es «cargando»; sin `total` no lleva barra. */
export function fichaDeAvance({ nombre, icono, van, total, pagina, dice }) {
  const barra = van == null || !total ? '' : barraDeAvance(van, total);
  return `<a class="col240-f${total && van >= total ? ' completa' : ''}" href="${pagina}">${signo(icono)}<b>${escapa(nombre)}</b><span>${cuantoLleva(van, total)}</span>${barra}${dice ? `<small>${escapa(dice)}</small>` : ''}</a>`;
}

export const fichasDeAvance = lista => `<div class="col240">${lista.map(fichaDeAvance).join('')}</div>`;
