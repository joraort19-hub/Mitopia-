/* Fallas con salida, la parte del portal. Las tarjetas (espera, falla, sin señal, falta tu cuenta) son de
   window.MITOPIA_ESTADO, que está en pref.js. Aquí va lo que solo sabe el portal: que una página no terminó de
   dibujarse, el marco donde se abre un juego y el aviso de que se fue la señal mientras jugabas. */
import { cuentaId } from '../cuenta/sesion.js';
import { rincon } from './avisos.js';
import { busca } from './dom.js';

/* La página no terminó de dibujarse: se dice arriba, junto a lo que sí alcanzó a salir. */
export function laPaginaFallo(error) {
  console.error(error);
  if (window.MITOPIA_AL_ABRIR)
    window.MITOPIA_AL_ABRIR.fallas.push({
      error: error,
    });
  const hueco = MITOPIA_ESTADO.enLaPagina();
  if (hueco)
    MITOPIA_ESTADO.fallo(
      hueco,
      new Error(
        'Esta página no terminó de dibujarse. Vuelve a intentarlo: lo que ya tenías guardado sigue en su lugar.',
      ),
    );
}

/* El marco donde se abre un juego. Mientras carga hay una espera; si no carga o se atora, se explica y «Reintentar» lo
   abre de nuevo. Lo usan la página de cada juego, la visita y la Aventura. */
export const marcoDelJuego = (function () {
  /* El juego deja una nota en su ventana en cuanto arranca: si no está, lo que cargó no es el juego. */
  function arranco(ventana) {
    try {
      return !!ventana.contentWindow.__mj;
    } catch (error) {
      return false;
    }
  }
  function abre(lugar, direccion, titulo, otraVez) {
    const ventana = document.createElement('iframe');
    function falla(texto) {
      if (!ventana.isConnected) return;
      MITOPIA_ESTADO.fallo(lugar, new Error(texto), {
        titulo: 'El juego se atoró',
        alReintentar: otraVez,
      });
    }
    lugar.classList.add('marco-del-juego');
    MITOPIA_ESTADO.pon(lugar, 'espera', {
      texto: 'Preparando el juego.',
      alReintentar: otraVez,
    });
    ventana.src = direccion;
    ventana.title = titulo;
    ventana.setAttribute('allow', 'autoplay; fullscreen');
    ventana.setAttribute('allowfullscreen', '');
    ventana.style.visibility = 'hidden';
    ventana.addEventListener('load', () => {
      if (!arranco(ventana)) falla('El juego no terminó de cargar. Vuelve a intentarlo.');
    });
    addEventListener('message', evento => {
      const datos = evento.data || {};
      if (evento.source === ventana.contentWindow && ventana.contentWindow && datos.tipo === 'falla')
        falla(String(datos.texto));
    });
    lugar.appendChild(ventana);
    return ventana;
  }

  /* El juego avisó que ya está listo: se quita la espera y se enseña. */
  function ensena(ventana) {
    const espera = busca('.tarjeta-estado', ventana.parentNode);
    if (espera) espera.remove();
    ventana.style.visibility = 'visible';
  }
  return {
    abre: abre,
    ensena: ensena,
  };
})();

export function avisaSiSeVaLaSenal() {
  /* La señal se va o vuelve con Mitopía abierta: se dice una vez, en el rincón. */

  const YA_SE_DIJO = 'mitopia_sin_senal';
  const UN_RATO = 5000;
  const UN_RATO_LARGO = 12000;
  let tarjeta = null;
  function yaSeDijo(si) {
    try {
      if (si === undefined) return sessionStorage.getItem(YA_SE_DIJO) === '1';
      if (si) sessionStorage.setItem(YA_SE_DIJO, '1');
      else sessionStorage.removeItem(YA_SE_DIJO);
    } catch (error) {
      /* sin memoria de la pestaña se repite en cada página */
    }
    return false;
  }
  function dice(texto, dura) {
    if (tarjeta) rincon().quita(tarjeta);
    tarjeta = document.createElement('div');
    tarjeta.className = 'ra-tarjeta ra-nota';
    tarjeta.setAttribute('role', 'status');
    tarjeta.innerHTML = '<p></p><button type="button" class="ra-cierra" aria-label="Cerrar">×</button>';
    busca('p', tarjeta).textContent = texto;
    const esta = tarjeta;
    busca('.ra-cierra', tarjeta).addEventListener('click', () => {
      rincon().quita(esta);
    });
    rincon().mensaje(tarjeta, {
      dura: dura,
    });
  }
  function seFue() {
    if (yaSeDijo()) return;
    yaSeDijo(true);
    dice(
      cuentaId
        ? 'Se fue la señal. Puedes seguir jugando: lo que hagas se guarda en este dispositivo.'
        : 'Se fue la señal. Lo que ya habías abierto sigue funcionando.',
      UN_RATO_LARGO,
    );
  }
  function volvio() {
    if (!yaSeDijo()) return;
    yaSeDijo(false);
    dice('¡Volvió la señal!', UN_RATO);
  }
  addEventListener('offline', seFue);
  addEventListener('online', volvio);
  if (navigator.onLine === false) seFue();
  else volvio();
}
