/* La vibración corta al tocar y los cinco toques al reloj que abren la puerta de JROV. */
import { preferencias } from '../cuenta/preferencias.js';
import { soyAdmin } from '../cuenta/sesion.js';
import { almacenDePestana } from '../nucleo/almacen.js';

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
