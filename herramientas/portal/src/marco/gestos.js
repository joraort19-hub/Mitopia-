/* Lo que contesta la página al tocarla: vibra, rebota, enseña una vista rápida y pasa de pestaña con el dedo. Aquí están también
   los cinco toques al reloj que abren la puerta de JROV. */
import { preferencias } from '../cuenta/preferencias.js';
import { cuentaId, soyAdmin } from '../cuenta/sesion.js';
import { almacen, almacenDePestana } from '../nucleo/almacen.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { archivoDeLaPagina, cuerpo, QUIETO, raiz } from '../nucleo/pagina.js';
import { mitpetActivo, partida } from '../partida/partida.js';

export function vibraAlTocar() {
  document.addEventListener(
    'click',
    evento => {
      if (
        navigator.vibrate &&
        preferencias().sonido !== false &&
        evento.target.closest &&
        evento.target.closest('.dlg button,.dlg .btn,.comprable,.btn.verde-b')
      ) {
        try {
          navigator.vibrate(18);
        } catch (error) {}
      }
    },
    {
      passive: true,
    },
  );
}

let toquesAlReloj = 0;
let ultimoToque = 0;

export function cuentaLosToquesAlReloj() {
  document.addEventListener('click', evento => {
    const cercano = evento.target && evento.target.closest && evento.target.closest('#reloj');
    if (!cercano || !soyAdmin) {
      return;
    }
    const ahora = Date.now();
    toquesAlReloj = ahora - ultimoToque < 1400 ? toquesAlReloj + 1 : 1;
    ultimoToque = ahora;
    cercano.classList.remove('toque');
    cercano.offsetWidth;
    cercano.classList.add('toque');
    cercano.style.setProperty('--toques', toquesAlReloj);
    if (toquesAlReloj >= 5) {
      toquesAlReloj = 0;
      almacenDePestana.set('mitopia_adm_llave', String(ahora));
      location.href = 'mando.html';
    }
  });
}

/* El color de acento sigue al Mitpet que te acompaña, si así se eligió en Ajustes. */
function tomaElColorDelMitpet(gustos) {
  const mitpet = cuentaId && partida && partida.pets.length ? mitpetActivo() : null;
  if (!gustos.acento || !mitpet || !mitpet.c1 || gustos.acentoC === mitpet.c1) return;
  gustos.acentoC = mitpet.c1;
  almacen.set('mitopia_pref', gustos);
  raiz.style.setProperty('--acento-p', mitpet.c1);
  raiz.classList.add('acento-p');
}

/* Al pasar de página, el dibujo que tocaste viaja hasta el dibujo principal de la siguiente. */
function viajaElDibujo() {
  const principal = busca(
    '#contenido .mapa img, #contenido img[data-criatura], #contenido .marco-obj img, #contenido .interior .ten',
  );
  if (principal) principal.style.viewTransitionName = 'viaje';
  document.addEventListener(
    'click',
    evento => {
      const enlace = evento.target.closest && evento.target.closest('a[href]');
      const dibujo = enlace && (enlace.querySelector('img') || enlace.querySelector('.ico-obj,.marco-obj'));
      if (!dibujo) return;
      if (principal) principal.style.viewTransitionName = '';
      dibujo.style.viewTransitionName = 'viaje';
    },
    true,
  );
}

function rebotanLosBotones() {
  document.addEventListener(
    'pointerup',
    evento => {
      const boton = evento.target.closest && evento.target.closest('.btn');
      if (!boton) return;
      boton.classList.remove('rebota');
      boton.offsetWidth; /* obliga a repintar para que la animación vuelva a empezar */
      boton.classList.add('rebota');
      setTimeout(() => boton.classList.remove('rebota'), 360);
    },
    { passive: true },
  );
}

/* A una mano: deslizar el dedo a un lado pasa a la pestaña de junto en la barra de abajo. */
function pasaDePestanaConElDedo() {
  const NO_DESLIZA = '.mapa,.pano-v,.tabla-rueda,input,select,textarea,canvas,#applet';
  const pestanas = todos('#abajo a').map(enlace => enlace.getAttribute('href'));
  if (!pestanas.length) return;
  const actual = pestanas.indexOf(archivoDeLaPagina());
  let empezo = null;
  addEventListener(
    'touchstart',
    evento => {
      const dedo = evento.touches[0];
      const sirve = evento.touches.length === 1 && !evento.target.closest(NO_DESLIZA);
      empezo = sirve ? [dedo.clientX, dedo.clientY] : null;
    },
    { passive: true },
  );
  addEventListener(
    'touchend',
    evento => {
      if (!empezo) return;
      const dedo = evento.changedTouches[0];
      const deLado = dedo.clientX - empezo[0];
      const deArriba = dedo.clientY - empezo[1];
      empezo = null;
      if (Math.abs(deLado) < 90 || Math.abs(deArriba) > 50) return;
      const haciaDelante = deLado < 0;
      const desdeFuera = haciaDelante ? 0 : pestanas.length - 1;
      const vecina = (actual + (haciaDelante ? 1 : -1) + pestanas.length) % pestanas.length;
      location.href = pestanas[actual < 0 ? desdeFuera : vecina];
    },
    { passive: true },
  );
}

/* Con ratón, al detenerse sobre algo en venta sale una ficha con sus datos y si te alcanza. */
function vistaRapidaAlPasar() {
  const EN_VENTA = '.tarjeta.comprable';
  let ficha = null;
  let espera = 0;

  function cierra() {
    clearTimeout(espera);
    if (ficha) ficha.remove();
    ficha = null;
  }

  function abre(tarjeta) {
    const precio = +tarjeta.dataset.p || 0;
    const marco = busca('.marco-obj', tarjeta);
    const datos = todos('small', tarjeta)
      .map(renglon => renglon.textContent.trim())
      .filter(Boolean)
      .slice(0, 3);
    const falta = cuentaId ? precio - partida.coins : 0;
    const siAlcanza = cuentaId ? `<small>${falta > 0 ? `Te faltan ${miles(falta)} MP` : 'Te alcanza'}</small>` : '';
    ficha = document.createElement('div');
    ficha._de = tarjeta;
    ficha.className = 'vista-r';
    ficha.setAttribute('role', 'tooltip');
    ficha.innerHTML =
      `<div class="vr-ico">${marco ? marco.innerHTML : ''}</div><b>${escapa(tarjeta.dataset.n || '')}</b>` +
      `${datos.map(dato => `<small>${escapa(dato)}</small>`).join('')}<span class="precio">${miles(precio)} MP</span>${siAlcanza}`;
    cuerpo.appendChild(ficha);
    const recuadro = tarjeta.getBoundingClientRect();
    const cabeALaDerecha = recuadro.right + 10 + ficha.offsetWidth <= innerWidth;
    const izquierda = cabeALaDerecha ? recuadro.right + 10 : recuadro.left - ficha.offsetWidth - 10;
    ficha.style.left = `${Math.max(6, izquierda + scrollX)}px`;
    ficha.style.top = `${Math.max(6, recuadro.top + scrollY - 6)}px`;
  }

  document.addEventListener('mouseover', evento => {
    const tarjeta = evento.target.closest && evento.target.closest(EN_VENTA);
    if (!tarjeta || (ficha && ficha._de === tarjeta)) return;
    cierra();
    espera = setTimeout(() => abre(tarjeta), 420);
  });
  document.addEventListener('mouseout', evento => {
    const tarjeta = evento.target.closest && evento.target.closest(EN_VENTA);
    if (tarjeta && !tarjeta.contains(evento.relatedTarget)) cierra();
  });
  addEventListener('scroll', () => ficha && cierra(), { passive: true });
  document.addEventListener('click', cierra, true);
}

export function respondeALosGestos() {
  const gustos = preferencias();
  tomaElColorDelMitpet(gustos);
  if (!QUIETO) {
    viajaElDibujo();
    rebotanLosBotones();
  }
  if (gustos.unamano && cuentaId) pasaDePestanaConElDedo();
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) vistaRapidaAlPasar();
}
