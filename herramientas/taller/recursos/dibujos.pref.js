/* Los dibujos que JROV aprobó en el Centro de mando y todavía no vienen entre los archivos del sitio.
   Llegan con lo demás del mundo de hoy (MITOPIA_MUNDO): «dibujos» es { archivo del sitio: su lugar en la nube }. Cada
   imagen que pide uno de esos archivos recibe el dibujo nuevo antes de empezar a descargarse. En la vista previa del Centro
   de mando la página va dentro de un marco y la lista sale de esa pestaña. Fuente: herramientas/taller/recursos/dibujos.pref.js */
(function () {
  "use strict";
  var MUESTRA = "mitopia_muestra", SE_FIA = 60 * 24 * 60 * 6e4, MUNDO = window.MITOPIA_MUNDO;
  var EN_LA_NUBE = /^https:\/\/[a-z0-9]+\.supabase\.co$/, RUTA = /^[\w-]+(\/[\w-]+)*\.(webp|png)$/, DEL_SITIO = /^img\/[\w/-]+\.\w+$/;

  function deMuestra() {
    if (window.top === window.self) return null;
    try { return JSON.parse(sessionStorage.getItem(MUESTRA)); } catch (e) { return null; }
  }
  function aprobados() {
    var nube = MUNDO.lee("nube", SE_FIA), lista = MUNDO.lee("dibujos", SE_FIA), tabla = {};
    if (!EN_LA_NUBE.test(nube)) return tabla;
    Object.keys(lista || {}).forEach(function (archivo) {
      if (DEL_SITIO.test(archivo) && RUTA.test(lista[archivo])) tabla[archivo] = nube + "/storage/v1/object/public/dibujos/" + lista[archivo];
    });
    return tabla;
  }
  var muestra = deMuestra(), tabla = muestra || aprobados();
  function de(archivo) { return Object.prototype.hasOwnProperty.call(tabla, archivo) ? tabla[archivo] : ""; }
  window.MITOPIA_DIBUJOS = { de: de, esMuestra: !!muestra };
  if (!Object.keys(tabla).length || !window.MutationObserver) return;

  /* «a.webp 640w, a-2x.webp 1280w»: si algún tamaño no tiene dibujo nuevo, se queda solo el que sí */
  function tamanos(lista) {
    var todos = lista.split(",").map(function (uno) { return uno.trim().split(/\s+/); });
    var nuevos = todos.filter(function (uno) { return de(uno[0]); });
    return nuevos.length ? nuevos.map(function (uno) { return [de(uno[0])].concat(uno.slice(1)).join(" "); }).join(", ") : lista;
  }
  function viste(imagen) {
    var antes = {}, cambio = false;
    ["src", "srcset"].forEach(function (cual) {
      var tiene = imagen.getAttribute(cual), pone = !tiene ? tiene : cual === "src" ? de(tiene) || tiene : tamanos(tiene);
      antes[cual] = tiene;
      if (pone !== tiene) { cambio = true; imagen.setAttribute(cual, pone); }
    });
    if (!cambio || imagen.nodeName !== "IMG") return;
    /* sin señal, o si el dibujo ya no está en la nube, vuelve el del sitio, y en esta página ya no se insiste con él */
    imagen.addEventListener("error", function () {
      ["srcset", "src"].forEach(function (cual) {
        if (!antes[cual]) return;
        antes[cual].split(",").forEach(function (uno) { delete tabla[uno.trim().split(/\s+/)[0]]; });
        imagen.setAttribute(cual, antes[cual]);
      });
    }, { once: true });
  }
  function revisa(nodo) {
    if (nodo.nodeType !== 1) return;
    if (nodo.nodeName === "IMG" || nodo.nodeName === "SOURCE") viste(nodo);
    else if (nodo.firstElementChild) Array.prototype.forEach.call(nodo.querySelectorAll("img,source"), viste);
  }
  new MutationObserver(function (cambios) {
    cambios.forEach(function (cambio) {
      if (cambio.type === "attributes") { if (de(cambio.target.getAttribute("src"))) viste(cambio.target); }
      else Array.prototype.forEach.call(cambio.addedNodes, revisa);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
})();
