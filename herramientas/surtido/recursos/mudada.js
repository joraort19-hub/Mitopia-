/* Una página que se mudó (v27.2): lleva a la de hoy a quien guardó la dirección de antes. Las tiendas de las tierras
   («?en=<tierra>-<tienda>») están ahora en puesto.html. La que solo cambió de nombre («data-tal-cual») conserva lo que
   la dirección pedía. Fuente: herramientas/surtido/recursos/mudada.js */
(function () {
  "use strict";
  var raiz = document.documentElement, va = raiz.getAttribute("data-va"), tienda = new URLSearchParams(location.search).get("en");
  if (raiz.hasAttribute("data-tal-cual")) location.replace(va + location.search + location.hash);
  else location.replace(/^[a-z0-9-]{3,48}$/.test(tienda || "") ? "puesto.html?en=" + tienda : va);
})();
