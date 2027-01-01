/* Los diseños que puede llevar tu tienda: cada uno toma su nombre y su dibujo de una tierra o de una aldea. Los colores y los
   Mitpets que lo decoran vienen con los datos del sitio (MDAT.temas, con la clave «d-<diseño>»). */
import { DATOS } from '../nucleo/pagina.js';
import { tieneLaClave } from '../nucleo/tablas.js';

const DE_SIEMPRE = 'clasica';
const NOMBRE_Y_DIBUJO = {
  clasica: ['Clásica Mitopía', 'img/isla-3x2-480.webp'],
  marea: ['Ciudad Coralina', 'img/ciudad-coralina-3x2-480.webp'],
  corsaria: ['Valle de la Sopa', 'img/aldeas/sopa-480.webp'],
  sombras: ['Colina del Omurice', 'img/aldeas/omelette-480.webp'],
  peluche: ['Villa Dulce', 'img/ciudad-dulce-480.webp'],
  faroles: ['Pueblo Cempasúchil', 'img/ciudad-cempasuchil-480.webp'],
  sierpe: ['Aldea Aurora', 'img/ciudad-aurora-480.webp'],
  embrujado: ['Isla Draco', 'img/ciudad-draco-480.webp'],
  hadas: ['Reino de Gelatina', 'img/aldeas/gelatina-480.webp'],
  ciudadela: ['Caldera de Engranes', 'img/ciudad-caldera-480.webp'],
  escudos: ['Ciudad de los Héroes', 'img/ciudad-heroes-480.webp'],
  desierto: ['Oasis Espejismo', 'img/ciudad-oasis-480.webp'],
  nevada: ['Villa del Pan', 'img/aldeas/pan-480.webp'],
};

export function existeElDiseno(diseno) {
  return tieneLaClave(NOMBRE_Y_DIBUJO, diseno) && Boolean(DATOS.temas[`d-${diseno}`]);
}

/* El diseño que se usa de verdad: si el guardado ya no existe, el de siempre. */
export function disenoVigente(diseno) {
  return existeElDiseno(diseno) ? diseno : DE_SIEMPRE;
}

export function nombreDelDiseno(diseno) {
  return NOMBRE_Y_DIBUJO[disenoVigente(diseno)][0];
}

export function dibujoDelDiseno(diseno) {
  return NOMBRE_Y_DIBUJO[disenoVigente(diseno)][1];
}

export function todosLosDisenos() {
  return Object.keys(DATOS.temas)
    .map(clave => clave.slice(2))
    .filter(existeElDiseno);
}
