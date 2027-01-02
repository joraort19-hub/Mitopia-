/* Lugares de cada tierra: «?en=<lugar>» viste la página con la escena de ese lugar (lugares.js). Una acción o un
   formulario que vuelve a la misma página te deja en el mismo lugar; pescar o buscar conchas en el Centro de Mitopía trae su postal.
   Va en pref.js porque se decide antes de que la página se pinte. Fuente: herramientas/paquetes/recursos/lugares.pide.js */
(function () {
  var POSTAL_DE_LA_ACCION = /*POSTALES*/;      /* { página: { acción: lugar } } */
  var LUGAR_DE_LA_PAGINA = /*LUGAR_DE_LA_PAGINA*/;   /* { página: el lugar donde está siempre, aunque no se pida } */
  var PAGINAS_SIN_LUGARES = ["buscar.html"];   /* ahí «en» es un filtro de la búsqueda */
  var CLAVE_VALIDA = /^[a-z0-9-]{3,48}$/;
  var MEMORIA = "mitopia_lugar";               /* la escribe lugares.js */

  /* El lugar donde estabas, solo si vienes de esta misma página. */
  function lugarRecordado(pagina) {
    var nota = null, origen = null;
    try { nota = JSON.parse(sessionStorage.getItem(MEMORIA) || "null"); } catch (e) { /* nota ilegible */ }
    try { origen = document.referrer ? new URL(document.referrer) : null; } catch (e) { /* sin origen */ }
    var vienesDeAqui = origen && origen.origin === location.origin && origen.pathname === location.pathname;
    if (nota && nota.p === pagina && typeof nota.k === "string" && vienesDeAqui) return nota.k;
    if (nota) sessionStorage.removeItem(MEMORIA);
    return "";
  }

  try {
    var consulta = new URLSearchParams(location.search);
    var pagina = MITOPIA_HOJA.direccion;
    var lugar = consulta.get("en") || "";
    /* Una acción o un formulario traen algo más que la página; un enlace del menú no, y lleva a la de siempre. */
    var traeAlgo = Array.from(consulta.keys()).some(function (dato) { return dato !== "hoja"; });
    if (!lugar && traeAlgo) {
      lugar = lugarRecordado(pagina);
      if (lugar) {                             /* la dirección vuelve a decir dónde estás */
        consulta.set("en", lugar);
        history.replaceState(null, "", location.pathname + "?" + consulta.toString() + location.hash);
      }
    }
    if (!lugar && Object.prototype.hasOwnProperty.call(LUGAR_DE_LA_PAGINA, pagina)) lugar = LUGAR_DE_LA_PAGINA[pagina];
    var postales = POSTAL_DE_LA_ACCION[pagina] || {}, accion = consulta.get("accion") || "";
    if (Object.prototype.hasOwnProperty.call(postales, accion)) lugar = postales[accion];
    if (PAGINAS_SIN_LUGARES.indexOf(pagina) < 0 && CLAVE_VALIDA.test(lugar)) {
      document.documentElement.setAttribute("data-lq", lugar);
      document.write('<script src="lugares.js"><\/script>');
    }
  } catch (e) { /* sin lugares la página funciona como siempre */ }
})();
