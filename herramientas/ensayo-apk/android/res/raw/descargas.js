/* Fotos, postales, credencial: el portal las descarga con un enlace «download» que apunta a algo hecho en la página
   (blob: o data:). El navegador de una app no guarda esos enlaces, así que aquí se le entregan a Android.
   La app pone este código en cada página del sitio; los juegos y el motor de dibujo ya hablan solos con MitopiaApp. */
(function () {
  "use strict";
  if (window.descargasDeEnsayo || !window.MitopiaApp) return;
  window.descargasDeEnsayo = true;

  var hechos = new Map();              /* blob: → el Blob. La CSP del sitio no deja volver a pedirlo por su dirección. */
  var crea = URL.createObjectURL, suelta = URL.revokeObjectURL, clic = HTMLAnchorElement.prototype.click;

  URL.createObjectURL = function (cosa) {
    var direccion = crea.call(URL, cosa);
    if (cosa instanceof Blob) hechos.set(direccion, cosa);
    return direccion;
  };
  URL.revokeObjectURL = function (direccion) {
    hechos.delete(direccion);
    suelta.call(URL, direccion);
  };

  /* Entrega a Android lo que descarga el enlace. Dice si era de los que hay que entregar. */
  function entrega(enlace) {
    if (!enlace.hasAttribute("download")) return false;
    var nombre = enlace.getAttribute("download") || "mitopia";
    if (enlace.href.indexOf("data:") === 0) {
      window.MitopiaApp.guardarImagen(enlace.href, nombre);
      return true;
    }
    var hecho = hechos.get(enlace.href);
    if (!hecho) return false;
    var lector = new FileReader();
    lector.onload = function () { window.MitopiaApp.guardarImagen(lector.result, nombre); };
    lector.readAsDataURL(hecho);
    return true;
  }

  HTMLAnchorElement.prototype.click = function () {
    if (!entrega(this)) clic.call(this);
  };
  document.addEventListener("click", function (toque) {
    var enlace = toque.target.closest && toque.target.closest("a[download]");
    if (enlace && entrega(enlace)) toque.preventDefault();
  }, true);
})();
