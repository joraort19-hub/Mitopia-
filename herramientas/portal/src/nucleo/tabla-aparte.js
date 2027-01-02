/* Las tablas que casi nadie necesita no van en portal.js: cada una es un archivo (portal-<nombre>.js) que se pide al usarla.
   Se arman desde src/aparte/. */
import { pideGuion } from './guiones.js';

/** Promesa de la tabla `nombre`. Si no llega, falla: quien la pide decide qué hacer sin ella. */
export async function traeLaTabla(nombre) {
  const yaEsta = () => (window.MITOPIA_TABLAS || {})[nombre];
  if (!yaEsta()) await pideGuion(`portal-${nombre}.js`);
  return yaEsta();
}
