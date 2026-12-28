/* Cómo se llama cada página: { 'mochila': 'Mochila' }, tal como lo dice su pestaña en el navegador. */
import { readdirSync, readFileSync } from 'node:fs';

const SITIO = new URL('../../../../', import.meta.url);

function tituloDe(archivo) {
  const [, titulo] = readFileSync(new URL(archivo, SITIO), 'utf8').match(/<title>(.*?)<\/title>/);
  return titulo.replace(/ · Mitopía$/, '').replaceAll('&amp;', '&');
}

const paginas = readdirSync(SITIO).filter(archivo => archivo.endsWith('.html'));

export default {
  ...Object.fromEntries(paginas.map(archivo => [archivo.replace('.html', ''), tituloDe(archivo)])),
  index: 'Portada',
};
