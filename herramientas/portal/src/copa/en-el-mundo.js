/* La campaña de la Copa del Gran Árbol: lo que se ve de ella fuera de sus páginas. */
import { enQueVa, seAnuncia } from './calendario.js';

/* El anuncio con la cuenta regresiva. `donde` dice en qué página va. */
export function anuncioDeLaCopa(donde) {
  if (!seAnuncia()) return '';
  return `<div class="copa-anuncio" data-donde="${donde}" data-fase="${enQueVa().fase}"></div>`;
}
