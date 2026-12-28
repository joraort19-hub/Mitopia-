// Mitopía · secretos de los interiores: la repisa de los tesoros, al principio del álbum.
//
// Cada historia completa deja un tesoro. Una vez al día, cada uno le hace un bien al Mitpet que te acompaña.
import { BIEN_DEL_TESORO, apunta, yaHizoBienHoy } from './reglas.js';
import { elTesoro, ic } from './piezas.js';
import { TIERRAS } from './tablas.js';

const NECESIDAD = { h: 'Hambre', e: 'Energía', f: 'Felicidad', l: 'Limpieza' };

/** La caja con los nueve lugares de la repisa, lista para ponerse en el álbum. `mio` salió de `guardadoDe`. */
export function laRepisa(portal, mio) {
  const caja = document.createElement('div'), { escapa } = portal;
  let dice = '';

  function lugarDelTesoro(tierra) {
    const { nombre, tesoro } = TIERRAS[tierra];
    if (!mio.tesoros[tierra]) return `<li><a class="sc-casilla" href="#secretos-${tierra}">${elTesoro(tierra, 72, false)}<b>${escapa(nombre)}</b><small>Historia sin completar</small></a></li>`;
    const descansa = yaHizoBienHoy(mio, tierra, portal.hoy());
    return `<li><button type="button" class="sc-casilla sc-llena" data-tesoro="${tierra}">${elTesoro(tierra, 72)}<b>${escapa(tesoro.nombre)}</b><small>${descansa ? 'Vuelve mañana' : `+${BIEN_DEL_TESORO} de ${NECESIDAD[tesoro.necesidad]}`}</small></button></li>`;
  }

  function pinta() {
    caja.innerHTML = `<h2>${ic('estrella')} La repisa de los tesoros</h2><div class="in">` +
      '<p class="centro">Completa la historia de una tierra y su tesoro se queda aquí. Una vez al día, cada uno le hace un bien a tu Mitpet.</p>' +
      `<p class="sc-dice-repisa" role="status">${dice}</p><ul class="sc-casillas">${Object.keys(TIERRAS).map(lugarDelTesoro).join('')}</ul></div>`;
  }

  function usaElTesoro(tierra) {
    const { tesoro } = TIERRAS[tierra], mitpet = portal.mitpet();
    if (yaHizoBienHoy(mio, tierra, portal.hoy())) dice = `${escapa(tesoro.nombre)} ya hizo lo suyo por hoy. Mañana otra vez.`;
    else if (mitpet && portal.hazleBien(tesoro.necesidad, BIEN_DEL_TESORO)) {
      mio.gestos[tierra] = portal.hoy();
      apunta(portal, mio);
      dice = `${escapa(tesoro.gesto.replace('{mitpet}', mitpet.name))} <b>+${BIEN_DEL_TESORO} de ${NECESIDAD[tesoro.necesidad]}</b>`;
    } else dice = 'Los tesoros le hacen bien a tu Mitpet. <a href="adoptar.html">Adopta uno</a> y vuelve.';
    pinta();
  }

  caja.className = 'caja sc-repisa';
  caja.id = 'tesoros';
  caja.addEventListener('click', (toque) => {
    const tesoro = toque.target.closest('[data-tesoro]');
    if (!tesoro) return;
    usaElTesoro(tesoro.dataset.tesoro);
    // Al pintar de nuevo, el botón tocado se sustituye: el foco vuelve a él para quien usa teclado.
    caja.querySelector(`[data-tesoro="${tesoro.dataset.tesoro}"]`).focus({ preventScroll: true });
  });
  pinta();
  return caja;
}
