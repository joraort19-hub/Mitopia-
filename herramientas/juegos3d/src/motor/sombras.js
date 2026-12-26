// Mitopía · sombra de contacto: la mancha suave que va en el suelo bajo lo que no proyecta sombra de verdad
// (el Mitpet y los recortes del teatro de papel). Deja leer a qué distancia y a qué altura está cada cosa.
import * as THREE from 'three/webgpu';
import { comparte } from './recursos.js';

const LADO = 64;
let mancha = null;

/** Mancha blanca que se desvanece hacia la orilla. El color y la fuerza los pone el material de quien la usa. */
export function texturaDeMancha() {
  if (mancha) return mancha;
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = LADO;
  const g = lienzo.getContext('2d');
  const centro = LADO / 2;
  const degradado = g.createRadialGradient(centro, centro, 2, centro, centro, centro - 2);
  degradado.addColorStop(0, 'rgba(255,255,255,1)');
  degradado.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = degradado;
  g.fillRect(0, 0, LADO, LADO);
  mancha = comparte(new THREE.CanvasTexture(lienzo));
  return mancha;
}
