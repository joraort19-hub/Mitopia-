/* Las direcciones que cambiaron. Una página que ahora es una hoja de otra, o que ya no está, se sigue abriendo desde donde
   la hayan guardado: un marcador, un aviso de antes o una noticia vieja.

   self.MITOPIA_MUDADA(direccion)  la dirección de hoy de una de antes, con lo que pedía; vacía si no cambió.

   La usan el trabajador sin conexión (sw.js, que contesta sin bajar nada) y 404.html, que es donde cae quien todavía no lo
   tiene. Desde 404.html solo pasa lo que dice qué se quiere ver: una acción escrita en un enlace de fuera no se hace.
   La tabla sale de herramientas/hojas/datos (paso «direcciones»). Fuente: herramientas/hojas/recursos/direcciones.js */
(function (yo) {
  "use strict";
  var MUDADAS = {/*mudadas*/};
  var SE_VE = ["i", "r", "p", "u", "ver", "q", "en", "j", "tierra", "poc", "rival"];

  yo.MITOPIA_MUDADA = function (direccion, soloLoQueSeVe) {
    var antes = new URL(direccion), archivo = antes.pathname.split("/").pop();
    if (!Object.prototype.hasOwnProperty.call(MUDADAS, archivo)) return "";
    var hoy = new URL(MUDADAS[archivo], antes);
    antes.searchParams.forEach(function (valor, clave) {
      if (!soloLoQueSeVe || SE_VE.indexOf(clave) >= 0) hoy.searchParams.append(clave, valor);
    });
    hoy.hash = antes.hash || hoy.hash;
    return hoy.href;
  };

  if (yo.document && document.currentScript.hasAttribute("data-lleva")) {
    var va = yo.MITOPIA_MUDADA(location.href, true);
    if (va) location.replace(va);
  }
})(self);
