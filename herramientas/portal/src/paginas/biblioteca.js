/* La Biblioteca: las últimas páginas de tu diario. */
import { clasico } from '../cuenta/diario.js';
import { cuentaId } from '../cuenta/sesion.js';
import { busca, escapa } from '../nucleo/dom.js';

const DIAS_A_LA_VISTA = 5;

export function pintaBiblioteca() {
  const lugar = busca('#biblioteca-dyn');
  if (!lugar) return;
  if (!cuentaId) {
    MITOPIA_ESTADO.faltaCuenta(lugar, 'visitar la Biblioteca');
    return;
  }
  const dias = (clasico().diario || [])
    .slice(-DIAS_A_LA_VISTA)
    .reverse()
    .map(([dia, frases]) => `<p><b>${MITOPIA_VOZ.dia(dia)}</b> ${frases.map(escapa).join(' ')}</p>`);
  lugar.innerHTML = `<div class="caja"><h2>Tu diario</h2><div class="in">${
    dias.join('') || '<p class="mini">El diario se escribe solo con lo que hacen juntos cada día.</p>'
  }<p><a href="criatura.html">Ver el diario completo en la página de tu Mitpet</a></p></div></div>`;
}
