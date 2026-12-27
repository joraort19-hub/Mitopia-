// Mitopía · secretos de los interiores: la repisa del Cuarto.
//
// Los tesoros de cada tierra se guardan aquí. Una vez al día, cada uno le hace un bien al Mitpet que vive en el Cuarto.
// También se eligen los recuerdos que cuelgan en la pared.
import { BIEN_DEL_TESORO, RECUERDOS_EN_LA_PARED, apunta, cuelga, guardadoDe, yaHizoBienHoy } from './reglas.js';
import { elMedallon, elTesoro, ic } from './piezas.js';
import { LUGARES, TIERRAS } from './tablas.js';

const NECESIDAD = { h: 'Hambre', e: 'Energía', f: 'Felicidad', l: 'Limpieza' };

export function pintaLaRepisa(portal) {
  const zona = portal.uno('#cuarto-dyn'), cuarto = portal.uno('#cuarto-dyn .cuarto');
  if (!zona || !cuarto) return;               // todavía no tiene un Mitpet: no hay cuarto que decorar
  const mio = guardadoDe(portal.partida()), escapa = portal.escapa;
  const caja = document.createElement('div'), pared = document.createElement('div');
  let dice = '';

  function pintaLaPared() {
    pared.innerHTML = mio.pared.filter((clave) => LUGARES[clave]).map((clave) => `<span title="${escapa(LUGARES[clave].nombre)}">${elMedallon(clave, 72)}</span>`).join('');
  }

  function lugarDelTesoro(tierra) {
    const { nombre, tesoro } = TIERRAS[tierra];
    if (!mio.tesoros[tierra]) return `<li><a class="sc-casilla" href="secretos.html#secretos-${tierra}">${elTesoro(tierra, 72, false)}<b>${escapa(nombre)}</b><small>Historia sin completar</small></a></li>`;
    const descansa = yaHizoBienHoy(mio, tierra, portal.hoy());
    return `<li><button type="button" class="sc-casilla sc-llena" data-tesoro="${tierra}">${elTesoro(tierra, 72)}<b>${escapa(tesoro.nombre)}</b><small>${descansa ? 'Vuelve mañana' : `+${BIEN_DEL_TESORO} de ${NECESIDAD[tesoro.necesidad]}`}</small></button></li>`;
  }

  function pinta() {
    const recuerdos = Object.keys(LUGARES).filter((clave) => mio.hallados[clave]);
    caja.innerHTML = `<h2>${ic('estrella')} La repisa de los secretos</h2><div class="in">` +
      '<p>Aquí viven los tesoros que ganas al completar la historia de cada tierra. Una vez al día, cada uno le hace un bien a tu Mitpet.</p>' +
      `<p class="sc-dice-repisa" role="status">${dice}</p><ul class="sc-casillas">${Object.keys(TIERRAS).map(lugarDelTesoro).join('')}</ul>` +
      `<h3>Recuerdos en la pared <small>${mio.pared.length} de ${RECUERDOS_EN_LA_PARED}</small></h3>` +
      (recuerdos.length
        ? `<p class="nota">Toca un recuerdo para colgarlo en el Cuarto o para descolgarlo.</p><ul class="sc-recuerdos">${recuerdos.map((clave) => `<li><button type="button" data-recuerdo="${clave}" aria-pressed="${mio.pared.includes(clave)}" aria-label="${escapa(LUGARES[clave].nombre)}" title="${escapa(LUGARES[clave].nombre)}">${elMedallon(clave, 56)}</button></li>`).join('')}</ul>`
        : '<p class="nota">Todavía no tienes recuerdos. Se encuentran en los interiores de Mitopía, donde dice «Aquí hay un secreto».</p>') +
      '<p class="centro"><a class="btn azul" href="secretos.html">Abrir el Álbum de secretos</a></p></div>';
    pintaLaPared();
  }

  function usaElTesoro(tierra) {
    const { tesoro } = TIERRAS[tierra], mitpet = portal.mitpet();
    if (yaHizoBienHoy(mio, tierra, portal.hoy())) dice = `${escapa(tesoro.nombre)} ya hizo lo suyo por hoy. Mañana otra vez.`;
    else if (mitpet && portal.hazleBien(tesoro.necesidad, BIEN_DEL_TESORO)) {
      mio.gestos[tierra] = portal.hoy();
      apunta(portal, mio);
      dice = `${escapa(tesoro.gesto.replace('{mitpet}', mitpet.name))} <b>+${BIEN_DEL_TESORO} de ${NECESIDAD[tesoro.necesidad]}</b>`;
    }
    pinta();
  }

  function cuelgaElRecuerdo(clave) {
    const paso = cuelga(mio, clave);
    dice = { colgado: 'Quedó colgado en la pared.', descolgado: 'Lo descolgaste.', 'sin-lugar': `En la pared caben ${RECUERDOS_EN_LA_PARED}. Descuelga uno primero.` }[paso];
    if (paso !== 'sin-lugar') apunta(portal, mio);
    pinta();
  }

  caja.className = 'caja sc-repisa';
  caja.id = 'secretos';
  pared.className = 'sc-pared';
  caja.addEventListener('click', (toque) => {
    const tesoro = toque.target.closest('[data-tesoro]'), recuerdo = toque.target.closest('[data-recuerdo]');
    if (tesoro) usaElTesoro(tesoro.dataset.tesoro);
    else if (recuerdo) cuelgaElRecuerdo(recuerdo.dataset.recuerdo);
    else return;
    // Al pintar de nuevo el botón tocado se sustituye: el foco vuelve a él para quien usa teclado.
    const mismo = caja.querySelector(tesoro ? `[data-tesoro="${tesoro.dataset.tesoro}"]` : `[data-recuerdo="${recuerdo.dataset.recuerdo}"]`);
    if (mismo) mismo.focus({ preventScroll: true });
  });
  pinta();
  cuarto.append(pared);
  const mueblesDeHoy = zona.querySelector('.autor243');      // la repisa va antes de lo que se vende
  if (mueblesDeHoy) mueblesDeHoy.before(caja);
  else zona.append(caja);
  if (location.hash === '#secretos') caja.scrollIntoView();
}
