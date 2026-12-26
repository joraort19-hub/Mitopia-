// Mitopía · La Escalada del Gran Árbol: los letreros entre piso y piso.
//
// Todo se pinta en el centro de la interfaz del juego (`hud.centro`). Los textos salen de las reglas y de la tabla
// de pisos, que son del sitio: aquí no llega nada escrito por el jugador.
import { MEJORAS, REGLAS, ritmoDelPiso } from './reglas.js';

const numero = (n) => Math.floor(n).toLocaleString('es-MX');
const cuantosPisos = (n) => (n === 1 ? '1 piso' : n + ' pisos');
const ficha = (clase, texto) => '<span class="esc-ficha ' + clase + '">' + texto + '</span>';

/** Los fallos que van, de los que caben: ✖ llenas y ✖ vacías. */
function marcasDeFallos(fallos) {
  return '✖'.repeat(fallos) + '<s>' + '✖'.repeat(REGLAS.fallosParaTerminar - fallos) + '</s>';
}

/** Lo que el jugador lleva encima al llegar a un piso: puntos, fallos, mejoras activas y qué tan rápido va todo. */
function fichasDeEstado(escalada) {
  const fichas = [ficha('puntos', '★ ' + numero(escalada.puntos)), ficha('fallos', marcasDeFallos(escalada.fallos))];
  if (escalada.escudos > 0) fichas.push(ficha('escudo', 'Escudo' + (escalada.escudos > 1 ? ' ×' + escalada.escudos : '')));
  if (escalada.pisosConTiempoExtra > 0) fichas.push(ficha('tiempo', 'Tiempo extra · ' + cuantosPisos(escalada.pisosConTiempoExtra)));
  if (escalada.pisosConDoble > 0) fichas.push(ficha('doble', 'Doble premio · ' + cuantosPisos(escalada.pisosConDoble)));
  const ritmo = ritmoDelPiso(escalada.piso);
  if (ritmo > 1) fichas.push(ficha('ritmo', 'Ritmo ×' + ritmo.toFixed(2)));
  return '<p class="esc-estado">' + fichas.join('') + '</p>';
}

/** Lo que se ve arriba mientras se juega un piso: el piso, los fallos y los puntos de la escalada. */
export function letreroDeArriba(escalada) {
  return '<i>▲</i><b>Piso ' + escalada.piso + '</b><span class="esc-fallos">' + marcasDeFallos(escalada.fallos) + '</span><b>★ ' + numero(escalada.puntos) + '</b>';
}

const TELON = '<div class="esc-telon"></div>';

/** El telón solo: tapa el escenario mientras se carga lo que sigue. */
export function bajaElTelon(hud) {
  hud.centro(TELON);
}

/**
 * El letrero de un piso: sale antes de jugarlo. Con telón, tapa el escenario mientras se arma.
 * @param {object} hud la interfaz del juego
 * @param {{titulo: string, di: string, escalada: object, telon: boolean}} piso el juego que toca, su meta y cómo va la escalada
 */
export function anunciaElPiso(hud, { titulo, di, escalada, telon }) {
  hud.centro((telon ? TELON : '') + '<div class="tarjeta esc-piso"><small>Piso ' + escalada.piso + '</small><b>' + titulo
    + '</b><p class="esc-meta">' + di + '</p>' + fichasDeEstado(escalada) + '</div>');
}

/** El escenario ya está armado: el telón se abre y el letrero queda un momento sobre el juego vivo. */
export function abreElTelon(hud) {
  const telon = hud.$('.esc-telon');
  if (telon) telon.classList.add('abierto');
}

/** Cómo salió el piso que se acaba de jugar. */
export function diElResultado(hud, { logrado, puntos, conEscudo, escalada }) {
  const frase = logrado ? '¡Piso superado!' : conEscudo ? '¡El escudo te salvó!' : 'Fallo ' + escalada.fallos + ' de ' + REGLAS.fallosParaTerminar;
  const detalle = logrado ? '+' + numero(puntos) : conEscudo ? 'Ese fallo no cuenta' : escalada.terminada ? 'Hasta aquí llegó la escalada' : 'Sigue subiendo';
  hud.centro('<div class="esc-resultado ' + (logrado ? 'bien' : conEscudo ? 'escudo' : 'mal') + '"><b>' + frase + '</b><span>' + detalle + '</span></div>');
}

/**
 * Pide elegir una de las tres mejoras.
 * @returns {Promise<string>} la mejora elegida ('escudo', 'tiempo' o 'doble')
 */
export function pideUnaMejora(hud, escalada) {
  const botones = Object.entries(MEJORAS).map(([id, mejora]) => '<button data-mejora="' + id + '" class="esc-opcion ' + id + '"><b>' + mejora.nombre
    + '</b><span>' + mejora.di + '</span></button>').join('');
  hud.centro(TELON + '<div class="tarjeta esc-mejoras"><small>Llegaste al piso ' + escalada.piso + '</small><b>Elige una mejora</b>'
    + '<div class="esc-opciones">' + botones + '</div>' + fichasDeEstado(escalada) + '</div>');
  return new Promise((resuelve) => {
    for (const boton of hud.raiz.querySelectorAll('.esc-opcion')) {
      boton.onclick = () => { hud.centro(''); resuelve(boton.dataset.mejora); };
    }
  });
}
