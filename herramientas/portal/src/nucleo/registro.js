/* Busca en las tablas de páginas y de acciones, y las hace. */
import { ACCIONES } from '../acciones.js';
import { PAGINAS } from '../paginas.js';
import { intenta } from './intenta.js';
import { esDeCualquierObjeto, tieneLaClave } from './tablas.js';

export function hayPagina(pagina) {
  return tieneLaClave(PAGINAS, pagina);
}

export function pintaLaPagina(pagina) {
  if (hayPagina(pagina)) PAGINAS[pagina].forEach(paso => paso());
}

export function existeLaAccion(nombre) {
  return tieneLaClave(ACCIONES, nombre);
}

/* Lo que va antes puede impedir la acción: si contesta algo, esa es la respuesta. Lo que va después solo corre si salió bien. */
export function hazAccion(nombre, consulta, mensajes) {
  const { antes = [], hace, siSaleBien = [] } = ACCIONES[nombre];
  if ([...consulta.values()].some(esDeCualquierObjeto)) return ['Eso no existe en Mitopía.', 1];
  for (const paso of antes) {
    const alto = paso(consulta, mensajes, nombre);
    if (alto) return alto;
  }
  const respuesta = hace(consulta, mensajes) || ['Listo.'];
  siSaleBien.forEach(paso => {
    if (!respuesta[1]) intenta(() => paso(respuesta, consulta, mensajes, nombre));
  });
  return respuesta;
}

export function alCargar(paso) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', paso);
  } else {
    paso();
  }
}
