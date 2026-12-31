/* Hablar con la nube (en-linea.js): esperarla, llamar a sus funciones y saber si la cuenta está bloqueada. */
import { tieneCuenta } from '../cuenta/sesion.js';
import { busca, escapa } from '../nucleo/dom.js';
import { cuerpo, PAGINA } from '../nucleo/pagina.js';
import { guardaLaPartida, partida } from '../partida/partida.js';

export function laNube() {
  return window.MitopiaNube;
}

/* hay sesión del Mundo en línea guardada en este navegador (se sabe sin esperar a la red); la de una cuenta que ya salió no cuenta */
export function tieneSesion() {
  if (!tieneCuenta()) return false;
  try {
    return !!localStorage.getItem('mitopia_nube') || !!sessionStorage.getItem('mitopia_nube');
  } catch (error) {
    return false;
  }
}

/* en-linea.js llega después del portal: se espera a que aparezca (si hay configuración del Mundo en línea) */
function esperaALaNubeHasta(espera) {
  return new Promise(listo => {
    const ahora = Date.now();
    function mira() {
      const nube = laNube();
      if (nube || Date.now() - ahora > espera || (!window.MITOPIA_SOCIAL && Date.now() - ahora > 1500)) {
        return listo(nube || null);
      }
      setTimeout(mira, 100);
    }
    mira();
  });
}

export function conectaConLaNube(espera) {
  espera = espera || 9000;
  const ahora = Date.now();
  return esperaALaNubeHasta(espera).then(respuesta => {
    if (!respuesta || !respuesta.activo || !respuesta.listo) {
      return null;
    }
    const promesa = new Promise(listo => {
      setTimeout(
        () => {
          listo(null);
        },
        Math.max(500, espera - (Date.now() - ahora)),
      );
    });
    return Promise.race([
      respuesta.listo().then(
        () => {
          const yo = respuesta.yo && respuesta.yo();
          const cliente = respuesta.cliente && respuesta.cliente();
          if (yo && cliente) {
            return {
              n: respuesta,
              cl: cliente,
              yo: yo,
            };
          } else {
            return null;
          }
        },
        () => null,
      ),
      promesa,
    ]);
  });
}

export function llamaAlServidor(ctx, nom, args) {
  return ctx.cl.rpc(nom, args || {}).then(respuesta => {
    if (respuesta.error) {
      throw new Error(respuesta.error.message || 'No se pudo conectar.');
    }
    return respuesta.data;
  });
}

/* primero se sube lo que haya cambiado en este dispositivo; luego el servidor cambia la partida y nos devuelve cómo quedó */
export function subeLaPartida(ctx) {
  return ctx.n.sincronizaAhora().then(salioBien => {
    if (!salioBien) {
      throw new Error('No se pudo poner al día tu partida con la nube. Intenta otra vez en un momento.');
    }
    return ctx;
  });
}

export function aplicaLoDelServidor(ctx, respuesta) {
  if (!respuesta) {
    return;
  }
  if (typeof respuesta.coins === 'number') {
    partida.coins = respuesta.coins;
  }
  if (respuesta.inv && typeof respuesta.inv === 'object') {
    partida.inv = respuesta.inv;
  }
  if (respuesta.brushes && typeof respuesta.brushes === 'object') {
    partida.brushes = respuesta.brushes;
  }
  guardaLaPartida();
  if (typeof respuesta.version === 'number') {
    ctx.n.anotaVersion(respuesta.version);
  }
}

export function enPalabras(error) {
  return MITOPIA_ESTADO.dicho(error);
}

/* ---------- cuenta bloqueada por la administración ---------- */
export function revisaSiEstaBloqueada() {
  if (!tieneSesion() || PAGINA === 'entrar') {
    return;
  }
  const texto = 'mitopia_bloq245';
  let datos = null;
  try {
    datos = JSON.parse(sessionStorage.getItem(texto) || 'null');
  } catch (error) {}
  function pinta(ultima) {
    if (!ultima || !ultima.bloqueado || busca('.bloq245')) {
      return;
    }
    const recuadro = document.createElement('div');
    recuadro.className = 'bloq245';
    recuadro.setAttribute('role', 'alertdialog');
    recuadro.setAttribute('aria-modal', 'true');
    recuadro.setAttribute('aria-label', 'Cuenta en pausa');
    recuadro.innerHTML = `<div class="caja"><h2>Tu cuenta está en pausa</h2><div class="in"><p>La administración de Mitopía puso tu cuenta en pausa hasta el <b>${escapa(MITOPIA_VOZ.diaYHora(ultima.hasta))}</b></p>${ultima.motivo ? `<p>Motivo: «${escapa(ultima.motivo)}»</p>` : ''}<p class="mini">La pausa termina sola ese día. Mientras tanto puedes entrar de visita.</p><p><a class="btn" href="ajustes.html?accion=salir">Salir</a></p></div></div>`;
    cuerpo.appendChild(recuadro);
    cuerpo.classList.add('bloq245-on');
  }
  if (datos && Date.now() - datos.t < 300000) {
    pinta(datos.d);
    return;
  }
  conectaConLaNube(8000)
    .then(ctx => {
      if (!ctx) {
        return;
      }
      return llamaAlServidor(ctx, 'mi_bloqueo').then(datos => {
        try {
          sessionStorage.setItem(
            texto,
            JSON.stringify({
              t: Date.now(),
              d: datos,
            }),
          );
        } catch (error) {}
        pinta(datos);
      });
    })
    .catch(() => {});
}
