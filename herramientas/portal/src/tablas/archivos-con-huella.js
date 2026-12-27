/* El nombre que tienen hoy en el sitio los archivos que llevan su huella en el nombre y que el portal pide mientras se usa. */
import { readdirSync } from 'node:fs';

const SITIO = new URL('../../../../', import.meta.url);

function elUnico(patron) {
  const hallados = readdirSync(SITIO).filter(archivo => patron.test(archivo));
  if (hallados.length !== 1) throw new Error(`se esperaba un solo ${patron} en el sitio y hay ${hallados.length}`);
  return hallados[0];
}

export default { catalogo: elUnico(/^datos-obj\.[0-9a-f]+\.js$/) };
