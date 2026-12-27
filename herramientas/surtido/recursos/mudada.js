/* Una página que se mudó (v27.2): lleva a la de hoy a quien guardó la dirección de antes. Las tiendas de las tierras
   («?en=<tierra>-<tienda>») están ahora en puesto.html. Fuente: herramientas/surtido/recursos/mudada.js */
(function () {
  "use strict";
  var tienda = new URLSearchParams(location.search).get("en");
  location.replace(/^[a-z0-9-]{3,48}$/.test(tienda || "") ? "puesto.html?en=" + tienda : document.documentElement.getAttribute("data-va"));
})();
