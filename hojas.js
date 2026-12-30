/* Pone la hoja que toca (ver el bloque «hojas» de pref.js). Va justo después de <main>, donde cada hoja espera en su
   <template>: así la página se pinta ya con ella y las demás no bajan ni sus imágenes.
   Fuente: herramientas/hojas/recursos/hojas.js */
(function () {
  "use strict";
  var principal = document.getElementById("contenido"), clave = window.MITOPIA_HOJA && window.MITOPIA_HOJA.clave;
  var hojas = [].slice.call(principal.querySelectorAll("template[data-hoja]"));
  var suya = hojas.filter(function (hoja) { return hoja.getAttribute("data-hoja") === clave; })[0] || hojas[0];
  principal.textContent = "";
  principal.appendChild(suya.content);
})();
