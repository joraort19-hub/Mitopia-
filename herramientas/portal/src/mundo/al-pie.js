import { busca } from '../nucleo/dom.js';

/** Lo que va debajo de un mapa se pone después de esto: en el Centro, su barra de botones se queda junto al mapa. */
export const alPieDelMapa = () => busca('#isla-dyn') || busca('.mapa');
