/* Todo lo que se puede abrir en el sitio: las páginas que están solas y las hojas de las que se juntaron
   («comedor.html?hoja=sopa»; ver herramientas/hojas). Lo usan las tablas que se calculan al armar y las pruebas. */
import { readdirSync, readFileSync } from 'node:fs';

const SITIO = new URL('../../', import.meta.url);

const atributosDe = etiqueta => Object.fromEntries([...etiqueta.matchAll(/([\w-]+)="([^"]*)"/g)].map(par => par.slice(1)));
const comoSeLee = texto => texto.replace(/ · Mitopía$/, '').replaceAll('&amp;', '&');

function lasDe(archivo) {
  const html = readFileSync(new URL(archivo, SITIO), 'utf8');
  const hojas = [...html.matchAll(/<meta name="hoja" [^>]*>/g)].map(([etiqueta]) => atributosDe(etiqueta));
  if (!hojas.length) {
    const cuerpo = atributosDe(html.match(/<body[^>]*>/)[0]);
    const titulo = comoSeLee(html.match(/<title>(.*?)<\/title>/)[1]);
    return [{ direccion: archivo, archivo, titulo, pagina: cuerpo['data-pagina'] ?? '', id: cuerpo['data-id'] ?? '' }];
  }
  const sinPortada = html.includes('<meta name="sin-portada"');
  return hojas.map((hoja, lugar) => ({
    direccion: lugar || sinPortada ? `${archivo}?hoja=${hoja.content}` : archivo,
    archivo,
    titulo: comoSeLee(hoja['data-titulo']),
    pagina: hoja['data-pagina'],
    id: hoja['data-id'] ?? '',
  }));
}

/** [{ direccion, archivo, titulo, pagina, id }], con lo que dice el <body> de cada una en `pagina` e `id`. */
export const vistasDelSitio = () =>
  readdirSync(SITIO)
    .filter(archivo => archivo.endsWith('.html'))
    .flatMap(lasDe);

/** «comedor.html?hoja=sopa» → «comedor-sopa», como la conocen los conteos (MITOPIA_HOJA.nombre, en pref.js). */
export const nombreDe = direccion => direccion.replace('?hoja=', '-').replace('.html', '');
