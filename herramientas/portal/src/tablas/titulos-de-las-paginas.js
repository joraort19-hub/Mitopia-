/* Cómo se llama cada página, por el nombre con que la conocen los conteos: { 'mochila': 'Mochila', 'comedor-sopa': 'Valle de
   la Sopa' }, tal como lo dice su pestaña en el navegador. */
import { nombreDe, vistasDelSitio } from '../../vistas.mjs';

export default {
  ...Object.fromEntries(vistasDelSitio().map(({ direccion, titulo }) => [nombreDe(direccion), titulo])),
  index: 'Portada',
};
