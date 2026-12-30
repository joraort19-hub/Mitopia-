/* Lo último que se le pone al marco de cada página: la versión en el pie. */
import { VERSION } from '../version.js';

export function terminaElMarco() {
  setTimeout(() => {
    const texto = document.querySelector('.copy')?.firstChild;
    if (texto?.nodeValue) texto.nodeValue = texto.nodeValue.replace(/v\d+\.\d+/, `v${VERSION}`);
  }, 0);
}
