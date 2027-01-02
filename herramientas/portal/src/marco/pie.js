/* Lo último que se le pone al marco de cada página: la versión y el año en el pie. */
import { VERSION } from '../version.js';

const PRIMER_ANO = 2026;

/** «2026» o «2026-2027»: desde cuándo es de JROV lo que se hizo para Mitopía. */
export function losAnos(ahora = new Date()) {
  const este = ahora.getFullYear();
  return este > PRIMER_ANO ? `${PRIMER_ANO}-${este}` : `${PRIMER_ANO}`;
}

export function terminaElMarco() {
  setTimeout(() => {
    const texto = document.querySelector('.copy')?.firstChild;
    if (texto?.nodeValue) {
      texto.nodeValue = texto.nodeValue.replace(/v\d+\.\d+/, `v${VERSION}`).replace(/© \d{4}/, `© ${losAnos()}`);
    }
  }, 0);
}
