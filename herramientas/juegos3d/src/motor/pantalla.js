// Mitopía · pantalla: que un juego compuesto para una pantalla 4:3 se vea entero en cualquier otra.
//
// Los 27 juegos se compusieron mirando una pantalla 4:3 (la del marco del portal). En pantalla completa la
// pantalla es la del aparato: en una computadora es más ancha y solo se ve más a los lados, pero en un celular
// de pie es mucho más angosta y lo de los lados se quedaba fuera (los tableros de memoria salían cortados).
// Dos remedios, que se suman:
//   · al pedir pantalla completa, el celular se acuesta si el navegador lo permite;
//   · donde la pantalla sigue angosta, la cámara abre su campo de visión hasta mostrar el mismo ancho.

export const ASPECTO_DE_DISENO = 4 / 3;
// Tope de la apertura, en grados. Un celular de pie pide hasta unos 117; con menos tope, lo que está en las orillas
// (un blanco, un carril) quedaría fuera y no se podría tocar. El tope solo frena ventanas absurdamente angostas.
const CAMPO_MAXIMO = 120;
const ACOSTADA = 'landscape';

const aRadianes = (grados) => grados * Math.PI / 180;
const aGrados = (radianes) => radianes * 180 / Math.PI;

/**
 * El campo de visión (vertical, en grados) con el que una pantalla de ese `aspecto` muestra a lo ancho lo mismo
 * que la pantalla de diseño con `campo`. En pantallas iguales o más anchas no cambia.
 */
export function campoParaPantalla(campo, aspecto) {
  if (aspecto >= ASPECTO_DE_DISENO) return campo;
  const mitad = Math.atan(Math.tan(aRadianes(campo) / 2) * ASPECTO_DE_DISENO / aspecto);
  return Math.min(CAMPO_MAXIMO, aGrados(mitad) * 2);
}

/** Cuánto se ve hacia cada lado del centro, en unidades del mundo, a esa `distancia` de la cámara y en esa pantalla. */
export function medioAnchoALaVista({ fov, aspect }, distancia) {
  return distancia * Math.tan(aRadianes(campoParaPantalla(fov, aspect)) / 2) * aspect;
}

/**
 * Entra a pantalla completa o sale de ella. Al entrar pide acostar la pantalla: un celular gira solo y una
 * computadora lo rechaza sin que pase nada. Al salir, el navegador suelta el giro por su cuenta.
 * @param {Document} documento
 * @param {Screen} pantalla
 */
export async function alternaPantallaCompleta(documento, pantalla) {
  if (documento.fullscreenElement) {
    await documento.exitFullscreen();
    return;
  }
  const raiz = documento.documentElement;
  if (!raiz.requestFullscreen) return;
  try {
    await raiz.requestFullscreen();
    if (pantalla.orientation && pantalla.orientation.lock) await pantalla.orientation.lock(ACOSTADA);
  } catch (error) { /* el navegador no lo permite aquí: el juego sigue en la pantalla que tenía */ }
}
