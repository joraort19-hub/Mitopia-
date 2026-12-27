import { paginaDelJuego } from '../juegos/puente.js';
import { avisoDeAccion } from '../nucleo/avisos.js';
import { busca } from '../nucleo/dom.js';
import { marcoDelJuego } from '../nucleo/errores.js';
import { DATOS } from '../nucleo/pagina.js';

/* Jugar de visita (v25.7): quien todavía no tiene cuenta puede entrar al Salón de juegos y jugar, con un Mitpet de
   muestra. De visita no se guarda nada, ni en el aparato ni en la nube: los Mitopuntos, los récords y el Gran
   Tablero (que reparte el Cofre del Gran Árbol) siguen pidiendo cuenta, y cada página lo dice junto al botón para
   crearla.*/
export function visita() {
  const CLAVE_DEL_MITPET = 'mitopia_visita_mitpet'; /* sessionStorage: la misma criatura mientras dure la visita */
  const JUEGO_QUE_PIDE_CUENTA = 'tablero';
  let ventana = null; /* el marco del juego, desde que se pulsa «Jugar» */

  function paraCrearCuenta(volverA) {
    return `entrar.html?volver=${encodeURIComponent(volverA)}`;
  }

  /* La invitación a crear cuenta, arriba del contenido de la página. `texto` es HTML escrito aquí mismo. */
  function invita(texto, volverA) {
    const aviso = avisoDeAccion().lugar();
    if (!aviso || busca('.invita-visita')) return;
    const caja = document.createElement('div');
    caja.className = 'verde invita-visita';
    caja.innerHTML = `${texto} <a class="btn verde-b chico" href="${paraCrearCuenta(volverA)}">Crea tu cuenta gratis</a>`;
    aviso.insertAdjacentElement('afterend', caja);
  }

  /* El Mitpet de muestra: una especie al azar, con el nombre de su especie. */
  function mitpetDeMuestra() {
    const especies = Object.keys(DATOS.esp);
    let especie = null;
    try {
      especie = sessionStorage.getItem(CLAVE_DEL_MITPET);
    } catch (error) {
      /* sin almacenamiento: una nueva cada vez */
    }
    if (especies.indexOf(especie) < 0) {
      especie = especies[Math.floor(Math.random() * especies.length)];
      try {
        sessionStorage.setItem(CLAVE_DEL_MITPET, especie);
      } catch (error) {
        /* se juega igual */
      }
    }
    return {
      species: especie,
      name: DATOS.esp[especie][0],
    };
  }
  function ponTexto(selector, texto) {
    const donde = busca(selector);
    if (donde) donde.textContent = texto;
  }

  /* Abre el juego en su marco. Pulsar «Jugar» otra vez lo abre de nuevo. */
  function abre(marco, juego) {
    ventana = marcoDelJuego.abre(marco, paginaDelJuego(juego), 'Juego', () => {
      abre(marco, juego);
    });
  }

  /* Cuando el juego avisa que ya cargó, se le manda con quién se juega. Del final no hay nada que anotar: de
     visita no se guarda nada, y la invitación a crear la cuenta ya va en la tarjeta final del juego. */
  function escucha(marco, juego) {
    addEventListener('message', evento => {
      if (!ventana || evento.source !== ventana.contentWindow || (evento.data || {}).tipo !== 'listo') return;
      marcoDelJuego.ensena(ventana);
      ventana.contentWindow.postMessage(
        {
          tipo: 'jugar',
          juego: juego,
          pet: mitpetDeMuestra(),
          sonido: true,
          musica: true,
          visita: true,
        },
        location.origin,
      );
      ventana.focus();
    });
  }
  return {
    /* Para las otras páginas que se abren de visita (la Aventura, en $aventura). */
    invita: invita,
    mitpet: mitpetDeMuestra,
    /* Página de un juego. `marco` es el recuadro donde se abre. */
    juego: function (marco, juego) {
      const pagina = `juego-${juego}.html`;
      const boton = busca('#jugar');
      const pideCuenta = juego === JUEGO_QUE_PIDE_CUENTA;
      ponTexto('#premios-hoy', 'Los premios piden cuenta');
      ponTexto('#record', 'Se guarda con tu cuenta');
      invita(
        pideCuenta
          ? '<b>El Gran Tablero pide cuenta</b>, porque al llegar a la meta reparte el Cofre del Gran Árbol. Los demás juegos del salón puedes probarlos de visita.'
          : '<b>Estás de visita.</b> Juega cuanto quieras: con tu cuenta ganas Mitopuntos y guardas tus récords.',
        pagina,
      );
      if (!boton) return;
      if (!pideCuenta) escucha(marco, juego);
      boton.addEventListener('click', () => {
        if (pideCuenta) location.href = paraCrearCuenta(pagina);
        else abre(marco, juego);
      });
    },
    /* Salón de juegos: la lista se ve igual que con cuenta; solo se agrega la invitación. */
    salon: function () {
      invita(
        '<b>Estás de visita.</b> Entra a cualquier juego y pruébalo: con tu cuenta ganas Mitopuntos, guardas tus récords y abres el Gran Tablero.',
        'juegos.html',
      );
    },
  };
}
