  var ventana = null;    /* el marco del juego, desde que se pulsa «Jugar» */

  /* Abre el juego en su marco. Pulsar «Jugar» otra vez lo abre de nuevo. */
  function abre(marco, juego) {
    ventana = z.createElement("iframe");
    marco.innerHTML = '<div class="cargando">Cargando…</div>';
    ventana.src = Jg(juego);
    ventana.title = "Minijuego";
    ventana.setAttribute("allow", "autoplay; fullscreen");
    ventana.setAttribute("allowfullscreen", "");
    ventana.style.visibility = "hidden";
    marco.appendChild(ventana);
  }

  /* Lo que el juego le avisa a la página: que ya cargó (se le manda con quién se juega) y cómo acabó la partida. */
  function escucha(marco, juego) {
    addEventListener("message", function (evento) {
      if (!ventana || evento.source !== ventana.contentWindow) return;
      var mensaje = evento.data || {};
      if (mensaje.tipo === "listo") {
        var cargando = p(".cargando", marco);
        if (cargando) cargando.remove();
        ventana.style.visibility = "visible";
        ventana.contentWindow.postMessage({ tipo: "jugar", juego: juego, pet: mitpetDeMuestra(), sonido: true, musica: true, visita: true }, location.origin);
        ventana.focus();
      }
      if (mensaje.tipo === "fin" && mensaje.juego === juego) {
        se("Hiciste " + q(Math.max(0, Math.floor(+mensaje.puntos || 0))) + " puntos. Crea tu cuenta gratis para ganar Mitopuntos y guardar tus récords.");
      }
    });
  }

/* Jugar de visita (v25.7): quien todavía no tiene cuenta puede entrar al Salón de juegos y jugar, con un Mitpet de
   muestra. De visita no se guarda nada, ni en el aparato ni en la nube: los Mitopuntos, los récords y el Gran
   Tablero (que reparte el Cofre del Gran Árbol) siguen pidiendo cuenta, y cada página lo dice junto al botón para
   crearla.
   Del portal usa: p (busca un elemento), z (document), h.esp (las especies), q (número con comas), se (aviso de
   la página) y Jg (dirección del juego dentro de su marco).
   Fuente: herramientas/v257/recursos/visita.portal.js */
function $visita() {
  var CLAVE_DEL_MITPET = "mitopia_visita_mitpet";    /* sessionStorage: la misma criatura mientras dure la visita */
  var JUEGO_QUE_PIDE_CUENTA = "tablero";

  function paraCrearCuenta(volverA) {
    return "entrar.html?volver=" + encodeURIComponent(volverA);
  }

  /* La invitación a crear cuenta, arriba del contenido de la página. `texto` es HTML escrito aquí mismo. */
  function invita(texto, volverA) {
    var aviso = p("#aviso");
    if (!aviso || p(".invita-visita")) return;
    var caja = z.createElement("div");
    caja.className = "verde invita-visita";
    caja.innerHTML = texto + ' <a class="btn verde-b chico" href="' + paraCrearCuenta(volverA) + '">Crea tu cuenta gratis</a>';
    aviso.insertAdjacentElement("afterend", caja);
  }

  /* El Mitpet de muestra: una especie al azar, con el nombre de su especie. */
  function mitpetDeMuestra() {
    var especies = Object.keys(h.esp), especie = null;
    try { especie = sessionStorage.getItem(CLAVE_DEL_MITPET); } catch (error) { /* sin almacenamiento: una nueva cada vez */ }
    if (especies.indexOf(especie) < 0) {
      especie = especies[Math.floor(Math.random() * especies.length)];
      try { sessionStorage.setItem(CLAVE_DEL_MITPET, especie); } catch (error) { /* se juega igual */ }
    }
    return { species: especie, name: h.esp[especie][0] };
  }

  function ponTexto(selector, texto) {
    var donde = p(selector);
    if (donde) donde.textContent = texto;
  }

  /* Abre el juego en su marco y, cuando avisa que está listo, le manda con quién se juega. */
  function abre(marco, juego) {
    var ventana = z.createElement("iframe");
    marco.innerHTML = '<div class="cargando">Cargando…</div>';
    ventana.src = Jg(juego);
    ventana.title = "Minijuego";
    ventana.setAttribute("allow", "autoplay; fullscreen");
    ventana.setAttribute("allowfullscreen", "");
    ventana.style.visibility = "hidden";
    addEventListener("message", function (evento) {
      if (evento.source !== ventana.contentWindow) return;
      var mensaje = evento.data || {};
      if (mensaje.tipo === "listo") {
        var cargando = p(".cargando", marco);
        if (cargando) cargando.remove();
        ventana.style.visibility = "visible";
        ventana.contentWindow.postMessage({ tipo: "jugar", juego: juego, pet: mitpetDeMuestra(), sonido: true, musica: true, visita: true }, location.origin);
        ventana.focus();
      }
      if (mensaje.tipo === "fin" && mensaje.juego === juego) {
        se("Hiciste " + q(Math.max(0, Math.floor(+mensaje.puntos || 0))) + " puntos. Crea tu cuenta gratis para ganar Mitopuntos y guardar tus récords.");
      }
    });
    marco.appendChild(ventana);
  }

  return {
    /* Página de un juego. `marco` es el recuadro donde se abre. */
    juego: function (marco, juego) {
      var pagina = "juego-" + juego + ".html", boton = p("#jugar"), pideCuenta = juego === JUEGO_QUE_PIDE_CUENTA;
      ponTexto("#premios-hoy", "Los premios piden cuenta");
      ponTexto("#record", "Se guarda con tu cuenta");
      invita(pideCuenta
        ? "<b>El Gran Tablero pide cuenta</b>, porque al llegar a la meta reparte el Cofre del Gran Árbol. Los demás juegos del salón puedes probarlos de visita."
        : "<b>Estás de visita.</b> Juega cuanto quieras: con tu cuenta ganas Mitopuntos y guardas tus récords.", pagina);
      if (!boton) return;
      if (!pideCuenta) escucha(marco, juego);
      boton.addEventListener("click", function () {
        if (pideCuenta) location.href = paraCrearCuenta(pagina);
        else abre(marco, juego);
      });
    },

    /* Salón de juegos: la lista se ve igual que con cuenta; solo se agrega la invitación. */
    salon: function () {
      invita("<b>Estás de visita.</b> Entra a cualquier juego y pruébalo: con tu cuenta ganas Mitopuntos, guardas tus récords y abres el Gran Tablero.", "juegos.html");
    }
  };
}
