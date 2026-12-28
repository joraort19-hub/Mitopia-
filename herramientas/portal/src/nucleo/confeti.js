/* Confeti de papel: sale de un punto de una escena, vuela, cae y se quita solo. */
import { sinMovimiento } from './pagina.js';

const PAPELES = 4;

/* x, y: de dónde sale, en % de la escena. Con el movimiento apagado no sale nada. */
export function lanzaConfeti(escena, cuantos, x, y) {
  if (sinMovimiento()) {
    return;
  }
  for (let cuenta = 0; cuenta < cuantos; cuenta++) {
    const papel = document.createElement('i');
    const rumbo = Math.random() * Math.PI * 2;
    const fuerza = 8 + Math.random() * 26;
    papel.className = `papel282 d-confeti-${(cuenta % PAPELES) + 1}`;
    papel.setAttribute('aria-hidden', 'true');
    papel.style.cssText = `left:${x}%;top:${y}%;--x:${(Math.cos(rumbo) * fuerza * 5).toFixed(0)}px;--y:${(-Math.abs(Math.sin(rumbo)) * fuerza * 5).toFixed(0)}px;--g:${(Math.random() * 900 - 450).toFixed(0)}deg;--d:${(1.1 + Math.random() * 0.9).toFixed(2)}s`;
    papel.addEventListener('animationend', () => papel.remove());
    escena.appendChild(papel);
  }
}
