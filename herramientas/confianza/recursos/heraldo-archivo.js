/* Los enlaces a una noticia (noticias.html#n26-5) siguen sirviendo aunque ya esté en el archivo de su mes: la buscan, la
   abren y la dejan a la vista. Fuente: herramientas/confianza/recursos/heraldo-archivo.js */
(function () {
  "use strict";
  function lleva() {
    var id = location.hash.slice(1);
    if (!/^n\d+-\d+$/.test(id)) return;
    var nota = document.getElementById(id), plegada = nota && nota.querySelector("details");
    if (plegada) { plegada.open = true; nota.scrollIntoView(); }
    if (nota) return;
    var mes = document.querySelector('.meses [data-notas~="' + id + '"]');
    if (mes) location.replace(mes.getAttribute("href") + "#" + id);
  }
  lleva();
  addEventListener("hashchange", lleva);
})();
