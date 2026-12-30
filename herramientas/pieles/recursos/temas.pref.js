/* Los temas del portal (ilustraciones de JROV): cuáles hay, con cuál abre Mitopía y cuál le toca a esta persona.
   Es la única lista: de aquí la toman el selector (portal.js) y el Centro de mando (mando-nube.js). Cada tema tiene sus
   colores en pieles.css, dentro de html[data-piel=<clave>], y sus dibujos en img/pieles/. Los de PIEZAS cambian además el
   fondo, los marcos, los botones y la letra: traen su propia hoja, piel-<clave>.css, que solo se baja con el tema puesto.
   Va en pref.js porque se decide antes de que la página se pinte. Fuente: herramientas/pieles/recursos/temas.pref.js */
(function () {
  var PRINCIPAL = "bosque";                    /* el que ve quien no ha elegido ninguno */
  var POR_TEMPORADA = "auto";                  /* la opción que cambia sola: Navidad, y el resto del año el principal */
  var DE_NAVIDAD = "nevada";
  var LISTA = [                                /* clave, nombre y descripción; en este orden salen */
    ["bosque", "Bosque dorado", "Pergamino, hojas y filigrana"],
    ["aurora", "Aurora", "Perla, nácar y cielo de aurora"],
    ["real", "Real", "Azul marino y oro"],
    ["nevada", "Navidad nevada", "Nieve, luces y listones rojos"],
    ["nochebuena", "Nochebuena", "Noche azul, faroles y muérdago"],
    ["jengibre", "Casita de jengibre", "Galleta, glaseado y bastones"],
    ["retazos", "Retazos", "Mezclilla, botones y puntadas"],
    ["cine", "Noche de cine", "Focos, terciopelo y palomitas"],
    ["maquinitas", "Maquinitas", "Neón, fichas y palancas"],
    ["globos", "Cielo de globos", "Mimbre, nubes y moños"],
    ["clasico", "Clásico", "El portal de antes de que hubiera temas"]
  ];
  var PIEZAS = ["retazos", "cine", "maquinitas", "globos"];     /* herramientas/ilustrador, paso «temas» */

  function guardado(clave) {
    try { return JSON.parse(localStorage.getItem(clave) || "null") || {}; } catch (e) { return {}; }
  }
  function tema(clave) { return LISTA.filter(function (t) { return t[0] === clave; })[0]; }
  function esNavidad() {                       /* del 1 de diciembre al 6 de enero */
    var hoy = new Date(), mes = hoy.getMonth();
    return mes === 11 || (mes === 0 && hoy.getDate() <= 6);
  }

  var TEMAS = window.MITOPIA_TEMAS = {
    PRINCIPAL: PRINCIPAL,
    LISTA: LISTA,
    /* el que eligió esta persona; vacío si no ha elegido o si el suyo ya no existe (entonces ve el principal) */
    elegido: function () {
      var clave = guardado("mitopia_pref").piel;
      return clave === POR_TEMPORADA || tema(clave) ? clave : "";
    },
    /* el que JROV puso para todos en el Centro de mando { piel, modo, hasta }, o null (lo trae en-linea.js) */
    paraTodos: function () {
      var g = guardado("mitopia_tema_global").g;
      return g && g.piel && (!g.hasta || Date.parse(g.hasta) > Date.now()) ? g : null;
    },
    /* solo si es un evento: se ve aunque la persona haya elegido otro */
    evento: function () {
      var g = TEMAS.paraTodos();
      return g && g.modo === "forzar" ? g : null;
    },
    /* el suyo cuando no hay evento: el que eligió, el que JROV propone a quien no ha elegido, o el principal */
    suyo: function () {
      var g = TEMAS.paraTodos();
      return TEMAS.elegido() || (g && g.modo !== "forzar" ? g.piel : PRINCIPAL);
    },
    puesto: function () {
      var evento = TEMAS.evento();
      return evento ? evento.piel : TEMAS.suyo();
    },
    /* la clave que se pinta: «por temporada» se resuelve con la fecha, y una que ya no existe cae en el principal */
    dibujo: function (clave) {
      if (clave === POR_TEMPORADA) return esNavidad() ? DE_NAVIDAD : PRINCIPAL;
      return tema(clave) ? clave : PRINCIPAL;
    },
    nombre: function (clave) {
      var nombre = tema(TEMAS.dibujo(clave))[1];
      return clave === POR_TEMPORADA ? "Automático (" + nombre + ")" : nombre;
    }
  };

  TEMAS.dePiezas = function (clave) { return PIEZAS.indexOf(clave) >= 0; };
  /* La hoja de un tema de piezas. Mientras la página se está leyendo se escribe en su lugar, para que nada se pinte antes
     de tenerla; si el tema cambia después, se agrega y se espera a que llegue. */
  function trae(clave, listo) {
    var direccion = "piel-" + clave + ".css", hoja = document.getElementById("css-" + clave);
    if (hoja) return listo();
    if (document.readyState === "loading" && document.currentScript) {
      document.write('<link rel="stylesheet" id="css-' + clave + '" href="' + direccion + '">');
      return listo();
    }
    hoja = document.createElement("link");
    hoja.rel = "stylesheet"; hoja.id = "css-" + clave; hoja.href = direccion;
    hoja.onload = hoja.onerror = listo;
    document.head.appendChild(hoja);
  }
  /* pone el tema que toca; «listo» avisa cuando ya se ve */
  TEMAS.viste = function (listo) {
    var raiz = document.documentElement, clave = TEMAS.dibujo(TEMAS.puesto()), dePiezas = TEMAS.dePiezas(clave);
    function pon() {
      raiz.setAttribute("data-piel", clave);
      raiz.classList.toggle("piezas", dePiezas);
      raiz.classList.toggle("piel-evento", !!TEMAS.evento());
      raiz.classList.toggle("piel-fondo", guardado("mitopia_pref").pielFondo === "tema");
      if (listo) listo(clave);
    }
    if (dePiezas) trae(clave, pon); else pon();
  };
  TEMAS.viste();
})();
