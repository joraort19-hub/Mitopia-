/* Instalar Mitopía como aplicación. */
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { busca, caja, escapa } from '../nucleo/dom.js';

/* ---------- instalar Mitopía (app con QR) ---------- */
let invitacionDeInstalar = null;

export function escuchaLaInvitacion() {
  window.addEventListener('beforeinstallprompt', evento => {
    evento.preventDefault();
    invitacionDeInstalar = evento;
    const instBoton = busca('.inst-boton');
    if (instBoton) {
      instBoton.hidden = false;
    }
  });
  window.addEventListener('appinstalled', () => {
    invitacionDeInstalar = null;
    const instEstado = busca('.inst-estado');
    if (instEstado) {
      instEstado.textContent = '¡Listo! Mitopía ya está en tu pantalla de inicio.';
    }
  });
}

export function pintaInstalar() {
  const instalarDyn = busca('#instalar-dyn');
  if (!instalarDyn) {
    return;
  }
  const matches = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios =
    /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const url = 'https://joraort19-hub.github.io/Mitopia-/';
  instalarDyn.innerHTML = `<div class="inst240">${caja('Mitopía en tu pantalla de inicio', 'isla')}${matches ? '<p class="ok240">Ya estás usando Mitopía como app. ¡Qué gusto tenerte aquí!</p>' : '<p>Instala Mitopía como una app: se abre a pantalla completa, sin barra del navegador, y las páginas que ya visitaste funcionan aunque no tengas internet.</p><p class="centro"><button class="btn verde-b inst-boton" hidden>Instalar Mitopía</button></p><p class="inst-estado centro" role="status"></p>'}<div class="inst-pasos"><div><h3>En iPhone o iPad (Safari)</h3><ol><li>Toca el botón <b>Compartir</b> (el cuadrito con la flecha hacia arriba).</li><li>Elige <b>Agregar a inicio</b>.</li><li>Toca <b>Agregar</b>.</li></ol></div><div><h3>En Android (Chrome)</h3><ol><li>Toca el botón <b>Instalar Mitopía</b> de arriba, o el menú <b>⋮</b>.</li><li>Elige <b>Instalar app</b> o <b>Agregar a la pantalla principal</b>.</li></ol></div><div><h3>En computadora</h3><ol><li>En Chrome o Edge, toca el icono de instalar en la barra de direcciones.</li></ol></div></div></div></div>${caja('Ábrela en otro dispositivo', 'ojo')}<div class="qr240"><img src="img/qr-mitopia.svg" width="220" height="220" alt="Código QR para abrir Mitopía"><div><p>Apunta la cámara de tu celular a este código para abrir Mitopía.</p><p class="mini">${escapa(url)}</p><p><button class="btn inst-comparte">Compartir Mitopía</button></p><p class="mini">Tu partida vive en cada dispositivo. Para tenerla en los dos, entra con tu cuenta del <a href="plaza.html?hoja=jugadores">Mundo en línea</a>.</p></div></div></div></div></div>`;
  const instBoton = busca('.inst-boton', instalarDyn);
  if (instBoton) {
    if (invitacionDeInstalar && !ios) {
      instBoton.hidden = false;
    }
    instBoton.addEventListener('click', () => {
      if (!invitacionDeInstalar) {
        return;
      }
      invitacionDeInstalar.prompt();
      invitacionDeInstalar.userChoice.then(respuesta => {
        const instEstado = busca('.inst-estado', instalarDyn);
        if (instEstado) {
          instEstado.textContent =
            respuesta.outcome === 'accepted'
              ? '¡Listo! Mitopía se está instalando.'
              : 'Cuando quieras, aquí estará el botón.';
        }
        invitacionDeInstalar = null;
        instBoton.hidden = true;
      });
    });
  }
  /* si el navegador no deja copiar, el enlace se ve para copiarlo a mano */
  const loEnsena = () => avisoDeLaPagina(`Comparte este enlace: ${url}`);
  const instComparte = busca('.inst-comparte', instalarDyn);
  instComparte.addEventListener('click', () => {
    if (navigator.share) {
      navigator
        .share({
          title: 'Mitopía',
          text: 'Ven a cuidar Mitpets conmigo en Mitopía',
          url: url,
        })
        .catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard
        .writeText(url)
        .then(() => avisoDeLaPagina('Copié el enlace de Mitopía.'))
        .catch(loEnsena);
    } else {
      loEnsena();
    }
  });
}
