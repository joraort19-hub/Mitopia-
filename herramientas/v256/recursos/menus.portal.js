/* Menús desplegables del listón (Ayuda, Eventos, Lugares, Criaturas, Juegos, Tiendas, Comunidad, Mi cuenta).
   Un toque o un clic en el botón abre su panel y lo deja abierto; el siguiente toque elige una opción. Se cierra
   con el mismo botón, con la tecla Escape, al tocar fuera o al llevar el foco a otra parte. Al tocar, el panel
   nunca se abre por «pasar encima»: así no aparece bajo el dedo ni se elige una opción sin querer.
   La hoja de estilo decide cómo se ve (menus.css); aquí solo se decide cuál está abierto.
   Fuente: herramientas/v256/recursos/menus.portal.js */
function $menus(tira) {
  if (!tira) return;
  var ABIERTO = "abierto";                    /* clase del menú abierto */
  var HAY_MENU_ABIERTO = "menu-abierto";      /* clase de <html> mientras hay uno abierto */
  var MARGEN_AL_SUBIR = 8;                    /* px que quedan sobre el listón al acercar el panel */
  var raiz = document.documentElement;
  var botones = [].slice.call(tira.querySelectorAll(":scope > div > button"));

  /* Telón: en pantallas táctiles cubre la página mientras hay un panel abierto, para que tocar fuera solo lo cierre. */
  var telon = document.createElement("div");
  telon.className = "telon-menus";
  tira.insertAdjacentElement("afterend", telon);

  function menuAbierto() {
    return tira.querySelector(":scope > div." + ABIERTO);
  }

  function cierra(devuelveElFoco) {
    var menu = menuAbierto();
    if (!menu) return;
    var boton = menu.querySelector("button");
    menu.classList.remove(ABIERTO);
    boton.setAttribute("aria-expanded", "false");
    raiz.classList.remove(HAY_MENU_ABIERTO);
    if (devuelveElFoco) boton.focus({ preventScroll: true });
  }

  /* En el celular el panel cuelga del listón: si el listón quedó en la mitad baja de la pantalla, la página sube. */
  function acercaElPanel() {
    var telonVisible = getComputedStyle(telon).display !== "none";
    var caja = tira.getBoundingClientRect();
    if (!telonVisible || caja.bottom <= innerHeight / 2) return;
    scrollBy({ top: caja.top - MARGEN_AL_SUBIR, behavior: raiz.classList.contains("quieto") ? "auto" : "smooth" });
  }

  function abre(boton) {
    cierra(false);
    boton.parentNode.classList.add(ABIERTO);
    boton.setAttribute("aria-expanded", "true");
    raiz.classList.add(HAY_MENU_ABIERTO);
    acercaElPanel();
  }

  botones.forEach(function (boton) {
    boton.setAttribute("aria-haspopup", "true");
    boton.setAttribute("aria-expanded", "false");
    boton.addEventListener("click", function () {
      if (boton.parentNode.classList.contains(ABIERTO)) cierra(false);
      else abre(boton);
    });
  });

  telon.addEventListener("click", function () { cierra(false); });
  document.addEventListener("pointerdown", function (evento) {
    if (evento.target !== telon && !tira.contains(evento.target)) cierra(false);
  });
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") cierra(true);
  });
  tira.addEventListener("focusout", function (evento) {
    if (evento.relatedTarget && !tira.contains(evento.relatedTarget)) cierra(false);
  });
  /* al volver con «atrás», la página guardada no debe traer un menú abierto */
  addEventListener("pageshow", function (evento) {
    if (evento.persisted) cierra(false);
  });
}
