/* El marco no parpadea (páginas que abren al instante). Lo que es igual en todas las páginas —la barra de la cuenta,
   el listón, la barra del jugador con tu Mitpet y tus Mitopuntos, el menú lateral y la barra de abajo— se pone como
   quedó en la página anterior antes del primer cuadro. En cuanto carga, el portal lo vuelve a dibujar con lo de
   ahora. Lo guarda el portal al salir de cada página (bloque «instante» de portal.js) en la memoria de la pestaña.
   Va en pref.js porque tiene que pasar antes de que la página se pinte.
   Fuente: herramientas/primera-pantalla/recursos/instante.pref.js */
(function () {
  var GUARDADO = "mitopia_marco";             /* { de, partes: { selector: html }, barra: { html, noVa } } */
  var SESION = "mitopia_sesion";              /* de quién es la partida abierta en este aparato */
  var PUESTA = "data-marco-puesto";           /* la parte ya está puesta: no se esconde mientras la página carga */
  var BARRA = "abajo";                        /* la barra de abajo no viene en la página: aquí se adelanta */
  var ADELANTADA = "data-adelantada";         /* así sabe el portal que la barra la puso este archivo */
  var DE_PASO = /[?&]accion=pref(&|$)/;       /* al guardar las preferencias: sale enseguida, sin leer la partida */

  function lee() {
    try {
      var marco = JSON.parse(sessionStorage.getItem(GUARDADO) || "null");
      return marco && marco.partes && marco.de === (localStorage.getItem(SESION) || "") ? marco : null;
    } catch (e) {
      return null;                            /* sin memoria la página carga como siempre */
    }
  }

  var marco = lee();
  if (!marco || DE_PASO.test(location.search)) return;
  var faltan = Object.keys(marco.partes), faltaLaBarra = !!marco.barra;

  /* La barra de abajo, con encendida la pestaña de esta página. No va en las páginas que el portal le dijo. */
  function ponLaBarra(cuerpo) {
    var tipo = cuerpo.getAttribute("data-pagina") || "", noVa = marco.barra.noVa || {};
    if (tipo === noVa.tipo || (noVa.direccion && location.pathname.indexOf(noVa.direccion) >= 0)) return;
    var barra = document.createElement("nav");
    barra.id = BARRA;
    barra.setAttribute(ADELANTADA, "");
    barra.innerHTML = marco.barra.html;
    [].forEach.call(barra.querySelectorAll("a[data-paginas]"), function (pestana) {
      if (pestana.getAttribute("data-paginas").split(" ").indexOf(tipo) >= 0) pestana.setAttribute("aria-current", "page");
    });
    cuerpo.appendChild(barra);
  }

  /* Pone cada parte en cuanto la página la trae. */
  function pon() {
    faltan = faltan.filter(function (selector) {
      var parte = document.querySelector(selector);
      if (parte) {
        parte.innerHTML = marco.partes[selector];
        parte.setAttribute(PUESTA, "");
      }
      return !parte;
    });
    if (faltaLaBarra && document.body) {
      faltaLaBarra = false;
      ponLaBarra(document.body);
    }
    if (!faltan.length && !faltaLaBarra) vigia.disconnect();
  }

  var vigia = new MutationObserver(pon);
  vigia.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () { vigia.disconnect(); });
})();
