/* Qué página es esta. Varias viven juntas en un archivo, cada una en su hoja: «comedor.html» es el Comedor y
   «comedor.html?hoja=sopa», el Valle de la Sopa. Cada hoja trae sus datos en un <meta name="hoja">: su nombre, lo que va en
   el <body> (de ahí sabe el portal qué pintar) y, si no es el de toda la página, su tema. Aquí se elige la que pide la
   dirección; hojas.js pone su contenido.

   window.MITOPIA_HOJA:
     clave                 la hoja: «sopa»; vacía si la página no tiene hojas
     archivo               «comedor.html»
     direccion             «comedor.html?hoja=sopa»; la primera hoja se queda con el puro archivo
     con("accion=probar")  esa dirección con algo más: «comedor.html?hoja=sopa&accion=probar»
     es(direccion)         ¿esa dirección, con lo que además pida, es de esta misma página?
     nombre                «comedor-sopa», como la conocen los conteos
   Es el primer bloque de pref.js porque los demás preguntan en qué página están.
   Fuente: herramientas/hojas/recursos/hojas.pref.js */
window.MITOPIA_HOJA = (function () {
  var archivo = location.pathname.split("/").pop() || "index.html";
  var hojas = [].slice.call(document.querySelectorAll('meta[name="hoja"]'));
  var pedida = new URLSearchParams(location.search).get("hoja");
  var sinPortada = document.querySelector('meta[name="sin-portada"]');      /* a los juegos se llega por su salón */
  var suya = hojas.filter(function (hoja) { return hoja.content === pedida; })[0];
  if (!suya && sinPortada) location.replace(sinPortada.content);
  suya = suya || hojas[0];
  var clave = suya ? suya.content : "";
  var direccion = suya && (sinPortada || suya !== hojas[0]) ? archivo + "?hoja=" + clave : archivo;

  function visteElCuerpo(cuerpo) {
    cuerpo.className = suya.getAttribute("data-cuerpo");
    ["data-pagina", "data-id", "data-clima"].forEach(function (cual) {
      var valor = suya.getAttribute(cual);
      if (valor || cual !== "data-clima") cuerpo.setAttribute(cual, valor || "");
    });
  }
  /* <html data-temporada="adviento">: los enlaces con data-cuando solo se ven en su temporada (hojas.css) */
  var hoy = new Date(), esAdviento = hoy.getMonth() === 11 && hoy.getDate() < 25;
  document.documentElement.setAttribute("data-temporada", esAdviento ? "adviento" : "");

  if (suya) {
    document.title = suya.getAttribute("data-titulo") + " · Mitopía";
    if (suya.hasAttribute("data-tema")) document.write('<link rel="stylesheet" id="css-tema" href="' + suya.getAttribute("data-tema") + '">');
    /* el <body> todavía no llega: se viste en cuanto aparece, antes de que se pinte */
    var vigia = new MutationObserver(function () {
      if (!document.body) return;
      vigia.disconnect();
      visteElCuerpo(document.body);
    });
    vigia.observe(document.documentElement, { childList: true });
  }
  return {
    clave: clave,
    archivo: archivo,
    direccion: direccion,
    nombre: direccion.replace("?hoja=", "-").replace(".html", ""),
    es: function (otra) {
      var va = new URL(otra, location.href), hoja = va.searchParams.get("hoja") || (hojas[0] ? hojas[0].content : "");
      return va.origin === location.origin && va.pathname === location.pathname && hoja === clave;
    },
    con: function (consulta) { return direccion + (direccion.indexOf("?") < 0 ? "?" : "&") + consulta; }
  };
})();
