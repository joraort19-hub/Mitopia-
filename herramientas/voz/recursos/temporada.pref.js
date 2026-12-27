/* Lo que solo se anuncia en su temporada. Va en pref.js para que la página se dibuje ya con lo que toca: del 1 al 24 de
   diciembre, <html> lleva la clase «es-adviento», y las reglas .en-adviento y .sin-adviento hacen el resto. */
(function () {
  var hoy = new Date();
  if (hoy.getMonth() === 11 && hoy.getDate() <= 24) document.documentElement.classList.add("es-adviento");
})();
