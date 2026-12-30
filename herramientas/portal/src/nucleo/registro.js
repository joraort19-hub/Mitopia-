/* Busca en las tablas de páginas y de acciones, y las hace. */
import { ACCIONES } from '../acciones.js';
import { PAGINAS } from '../paginas.js';
import { intenta } from './intenta.js';
import { tieneLaClave } from './tablas.js';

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

export const PAGINAS_SIN_CUENTA = {
  portada: 1,
  entrar: 1,
  ayuda: 1,
  reglamento: 1,
  privacidad: 1,
  carta: 1,
  terminos: 1,
  familias: 1,
  sitio: 1,
  especies: 1,
  noticias: 1,
  heraldo: 1,
  novedades: 1,
  acerca: 1,
  mando: 1,
  guia: 1,
  reabastecimiento: 1,
  calculadora: 1,
  buscar: 1,
  estadio: 1,
  estelar: 1,
  'los-diez': 1,
  campeones: 1,
  mapa: 1,
  tiendas: 1,
  puesto: 1,
  codice: 1,
  records: 1,
  juegos: 1,
  juego: 1,
  aventura: 1,
  404: 1,
  sinconexion: 1,
  colorear: 1,
  avatares: 1,
  calendario: 1,
  anillos: 1,
  trenza: 1,
};
