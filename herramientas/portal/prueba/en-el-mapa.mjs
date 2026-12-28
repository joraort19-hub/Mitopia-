/* Medidas de los mapas para las pruebas: qué se toca en cada uno y qué taparía una figura puesta encima. */
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import FIGURAS from '../src/datos/figuras.json' with { type: 'json' };

const SITIO = new URL('../../../', import.meta.url);

/* Lo que se toca en un mapa, en medidas de su dibujo: el letrero de cada edificio o, si no tiene, el edificio. */
export function loQueSeToca(pagina) {
  const { document } = new JSDOM(readFileSync(new URL(pagina, SITIO), 'utf8')).window;
  const dibujo = document.querySelector('.mapa img[usemap]');
  return {
    ancho: Number(dibujo.getAttribute('width')),
    alto: Number(dibujo.getAttribute('height')),
    zonas: [...document.querySelectorAll('.mapa area[shape=rect]')].map(({ dataset, coords, alt }) => {
      const [x, y, ancho, alto] = (dataset.etq || '').split('|').map(Number);
      const letrero = !!dataset.etq;
      return { alt, letrero, caja: letrero ? [x, y, x + ancho, y + alto] : coords.split(',').map(Number) };
    }),
  };
}

/* Lo que ocupa un personaje, con lo que se le suma para el dedo (personajes.css: 12 % del mapa). */
export function cajaDelPersonaje({ id, x, y }, { ancho, alto }) {
  const [suAncho, suAlto] = FIGURAS[id];
  const figura = (0.12 * ancho * suAncho) / 256;
  const altura = (figura * suAlto) / suAncho;
  const [centro, pies] = [(x / 100) * ancho, (y / 100) * alto];
  return [centro - figura * 0.6, pies - altura * 1.04, centro + figura * 0.6, pies + altura * 0.04];
}

/* Lo que ocupa el frasco de agua (herramientas/pociones/recursos/en-todas.css: 7 % del mapa, 8.5 % en un celular). */
export function cajaDelFrasco({ x, y }, { ancho, alto }) {
  const [suyo, centro, base] = [0.085 * ancho, (x / 100) * ancho, (y / 100) * alto];
  const altura = (suyo * 66) / 48;
  return [centro - suyo / 2, base - altura * 0.9, centro + suyo / 2, base + altura * 0.1];
}

/* Qué parte de una zona queda debajo de otra caja: de 0 a 1. */
export function loQueTapa(caja, [izquierda, arriba, derecha, abajo]) {
  const encima = (desde, hasta, inicio, fin) => Math.max(0, Math.min(hasta, fin) - Math.max(desde, inicio));
  const area = encima(izquierda, derecha, caja[0], caja[2]) * encima(arriba, abajo, caja[1], caja[3]);
  return area / ((derecha - izquierda) * (abajo - arriba));
}
