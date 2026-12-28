/* El dibujo del Gran Árbol por dentro: lo que se toca en él. El de antes trae sus lugares en arbol.html; el nuevo se
   ilustra con la guía de herramientas/taller y estos son los lugares que la guía pide. */
import { dibujoNuevo } from '../nucleo/dibujos.js';
import { busca, escapa } from '../nucleo/dom.js';

const DIBUJO = 'img/arbol-dentro.webp';
/* Lo que mide el dibujo nuevo en la página; los lugares van en estas medidas: [izquierda, arriba, derecha, abajo]. */
const ANCHO = 640;
const ALTO = 853;
const LUGARES = [
  [[166, 631, 251, 761], 'isla.html', 'Salir al Centro de Mitopía'],
  [[269, 676, 367, 761], 'regalo.html', 'La mesa del regalo diario'],
  [[279, 565, 363, 649], '#susurro', 'El corazón del árbol · su susurro de hoy'],
  [[171, 546, 250, 608], 'reglamento.html', 'El Reglamento, tallado en el tronco'],
  [[171, 329, 397, 516], '#rama', 'Tu rama y tus listones'],
  [[326, 190, 420, 273], 'mirador.html', 'El catalejo · subir al mirador'],
  [[192, 196, 271, 271], 'cielo.html', 'La ventana del cielo · constelaciones'],
];

/** Si ya hay dibujo nuevo, pone sus lugares donde los pide la guía. Corre antes de que los mapas pongan sus rótulos. */
export function acomodaElArbolNuevo() {
  const dibujo = busca('.arbol-m img[usemap]');
  if (!dibujo || !dibujoNuevo(DIBUJO)) {
    return;
  }
  dibujo.width = ANCHO;
  dibujo.height = ALTO;
  busca('map[name="m-arbol"]').innerHTML = LUGARES.map(
    ([caja, direccion, nombre]) =>
      `<area shape="rect" coords="${caja.join(',')}" href="${direccion}" alt="${escapa(nombre)}">`,
  ).join('');
}
