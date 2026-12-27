/* Las tiendas en su página. Un solo pintor para todas: cada página trae un hueco #surtido-dyn y aquí se decide qué
   tienda es, qué hay hoy y cómo se ve («tienda» ocupa la página; «mostrador» y «plegado» van dentro de otra). */
var $surtido = (function () {
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var NOTA_DEL_GIRO = { manjar: "Kiko los trae del otro lado del mar. Quien los prueba queda con <b>Hambre, Energía, Felicidad y Limpieza al 100 % durante 5 días hábiles</b>." };
  var FALTAN_QUE_SE_NOMBRAN = 6, TIENDAS_QUE_SE_NOMBRAN = 2;
  var POCOS = 12;                     /* con pocos productos la tienda no se parte en estantes: van juntos, cada uno con su giro */
  var PAGINA = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") + ".html";
  var piezas = null;

  function pieza(id) {
    if (!piezas) { piezas = {}; MB243.forEach(function (cual) { piezas[cual[0]] = cual; }); }
    return piezas[id] || null;
  }

  function nombreDeTierra(id) { var tierra = $tt[id]; return id === "isla" ? "Centro de Mitopía" : Array.isArray(tierra) ? tierra[0] : tierra || id; }

  /* «Aldea Aurora», «el Centro de Mitopía»: el nombre de la tierra como va a media frase. */
  function conArticulo(id) { return MITOPIA_VOZ.lugar("", nombreDeTierra(id)); }

  /* «martes, jueves y sábado» */
  function enSerie(palabras) { return palabras.length > 1 ? palabras.slice(0, -1).join(", ") + " y " + palabras[palabras.length - 1] : palabras.join(""); }

  var reglas = $surtidoDe({
    tabla: h.surtido || { giros: {}, tiendas: {} },      /* los datos viejos de una copia guardada no la traen */
    catalogo: function () { return h; },
    pieza: pieza,
    tierra: nombreDeTierra,
    azar: X,
    dia: function () { return D(); },
    turno: function () { return La(); },
    bazarAbierto: Ia,
    comprado: function (tienda, id) { var hoy = c && c.clasico.compras[La()]; return hoy ? hoy[tienda + "|" + id] | 0 : 0; }
  });

  /* ---------- qué tienda es esta página ---------- */
  function abreAqui(clave) { var tienda = reglas.tienda(clave || ""); return !!tienda && tienda.pagina === PAGINA; }

  /* El lugar que viste la página manda; sin lugar, la del Centro que lleva el nombre de la página o la única que abre en ella. */
  function aqui() {
    var lugar = z.documentElement.getAttribute("data-lugar"), pedida = lugar || R.get("en");
    if (abreAqui(pedida)) return pedida;
    if (lugar) return "";
    if (_ === "puesto") return reglas.puestoDe(R.get("t")) || reglas.puestoDe("isla");
    if (abreAqui(_)) return _;
    var suyas = reglas.claves().filter(function (clave) { return reglas.tienda(clave).pagina === _ + ".html"; });
    return suyas.length === 1 ? suyas[0] : "";
  }

  /* Lo que se agrega a una compra para volver a la misma tienda. */
  function regreso() { var clave = aqui(); return clave && reglas.direccion(clave).indexOf("?") > 0 ? "&en=" + clave : ""; }

  /* ---------- enlaces ---------- */
  function enlace(clave) { return '<a href="' + reglas.direccion(clave) + '">' + b(reglas.tienda(clave).nombre) + "</a>"; }

  /* «Nevería Copo Dulce (Aldea Aurora) o Heladería Nube (Villa Dulce)»: dónde se vende algo, con enlaces. Si son muchas,
     nombra las primeras y dice cuántas más hay. */
  function enlaces(tipo, id) {
    var venden = reglas.donde(tipo, id), sobran = venden.length - TIENDAS_QUE_SE_NOMBRAN;
    return venden.slice(0, TIENDAS_QUE_SE_NOMBRAN).map(function (clave) { return enlace(clave) + " (" + b(nombreDeTierra(reglas.tienda(clave).tierra)) + ")"; }).join(" o ") +
      (sobran > 0 ? ' y <a href="' + ficha(tipo, id) + '">' + sobran + " más</a>" : "");
  }

  /* La ficha de un producto en la Biblia de Mitopía. */
  function ficha(tipo, id) { return "biblia.html?ver=" + tipo + ":" + encodeURIComponent(id); }

  /* ---------- piezas de la página ---------- */
  var icono = function (nombre) { return '<i class="ic ic-' + nombre + '" aria-hidden="true"></i>'; };

  function carta(clave, tipo, id, nota) {
    if (tipo === "pz") return window.MITOPIA_V244.carta(pieza(id));
    return St(tipo, id, clave, reglas.precio(tipo, id), null, tipo === "acc" ? h.acc[id][3] : nota || "");
  }

  function tarjetas(clave, tipo, ids, nota) {
    return '<div class="tarjetas">' + ids.map(function (id) { return carta(clave, tipo, id, nota); }).join("") + "</div>";
  }

  function estante(clave, giro) {
    return '<section class="surt-giro" id="giro-' + giro.giro + '"><h2>' + b(giro.nombre) + " <small>" + giro.ids.length + "</small></h2>" +
      (NOTA_DEL_GIRO[giro.giro] ? '<p class="surt-nota">' + NOTA_DEL_GIRO[giro.giro] + "</p>" : "") + tarjetas(clave, giro.tipo, giro.ids) + "</section>";
  }

  function vitrina(clave, ids) {
    if (!ids.length) return "";
    var varias = ids.length > 1;
    return '<section class="surt-vitrina" id="giro-leyenda"><h2>' + icono("estrella") + (varias ? " Los tesoros de hoy" : " Vitrina de leyenda") + "</h2>" +
      "<p>" + (varias ? "Doce piezas legendarias que cambian cada día, y de cada una llega una sola." : "Una pieza legendaria al día, y llega una sola. Mañana habrá otra.") + "</p>" +
      tarjetas(clave, "acc", ids) + "</section>";
  }

  function noLlegaron(clave, ids) {
    if (!ids.length) return "";
    var nombres = ids.slice(0, FALTAN_QUE_SE_NOMBRAN).map(function (id) { return b(reglas.nombreDe("acc", id)); }), sobran = ids.length - nombres.length;
    return '<p class="nota surt-faltan">Hoy no llegaron: ' + nombres.join(", ") + (sobran ? " y " + sobran + " más" : "") + ". El surtido de cada tierra cambia cada día.</p>";
  }

  /* Las demás tiendas de la misma tierra. */
  function vecinas(clave) {
    var tierra = reglas.tienda(clave).tierra;
    var otras = reglas.claves().filter(function (otra) { return otra !== clave && reglas.tienda(otra).tierra === tierra; });
    return '<nav class="surt-vecinas" aria-label="Más tiendas"><b>Más tiendas en ' + b(conArticulo(tierra)) + "</b>" +
      otras.map(function (otra) { return '<a class="btn chico" href="' + reglas.direccion(otra) + '">' + b(reglas.tienda(otra).nombre) + "</a>"; }).join("") +
      '<a class="btn chico azul" href="biblia.html?ver=tiendas">Todas las tiendas de Mitopía</a></nav>';
  }

  /* Las tiendas de una tierra con el retrato de quien atiende: la portada de «Explorar tiendas». */
  function retratos(tierra) {
    return '<div class="tarjetas">' + reglas.claves().filter(function (clave) { return reglas.tienda(clave).tierra === tierra && reglas.tienda(clave).escena; }).map(function (clave) {
      var tienda = reglas.tienda(clave);
      return '<a class="tarjeta" href="' + reglas.direccion(clave) + '"><div class="marco-obj"><img src="img/tenderos22/' + tienda.escena + '-retrato.webp" alt="" width="480" height="480" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:10px"></div><b>' + b(tienda.nombre) + "</b><small>" + b(tienda.lema) + "</small></a>";
    }).join("") + "</div>";
  }

  /* El juego del Salón que se abre desde la tienda (la Juguetería del Dragón guarda la Torre del castillo). */
  function juegoDeLaTienda(id) {
    if (!id) return "";
    var pagina = "juego-" + id + ".html", nombre = b(h.juegos[id][0]);
    return '<section class="surt-juego" aria-label="' + nombre + '"><img src="img/juegos/' + id + '-2x.webp" width="640" height="360" alt="" loading="lazy"><div><h2>' + nombre +
      '</h2><p>También se juega aquí.</p><a class="btn verde-b" href="' + pagina + '">' + icono("control") + " Jugar</a></div></section>";
  }

  function cuantos(surtido) {
    return surtido.giros.reduce(function (suma, giro) { return suma + giro.ids.length; }, surtido.leyenda.length);
  }

  function resumen(surtido) {
    var total = cuantos(surtido);
    return '<div class="resumen"><span>Hoy hay <b>' + total + "</b> " + (total === 1 ? "producto" : "productos") + ' · <span class="restock">reabastece cada 6 horas</span></span></div>';
  }

  /* ---------- las formas de una tienda ---------- */
  function cerrada() {
    return '<div class="aviso">La caravana de Kiko no está hoy. Llega cada <b>' + enSerie(Se().bazarDias.map(function (dia) { return DIAS[dia]; })) + "</b>.</div>";
  }

  function tiendaEntera(clave, surtido) {
    var pocos = cuantos(surtido) - surtido.leyenda.length <= POCOS;
    var indice = surtido.giros.map(function (giro) {
      return '<a class="btn chico" href="#giro-' + giro.giro + '">' + b(giro.nombre) + " <small>" + giro.ids.length + "</small></a>";
    });
    if (surtido.leyenda.length) indice.push('<a class="btn chico" href="#giro-leyenda">' + icono("estrella") + " De leyenda</a>");
    return resumen(surtido) + (indice.length > 1 && !pocos ? '<nav class="surt-indice" aria-label="Qué vende esta tienda">' + indice.join("") + "</nav>" : "") +
      (pocos ? '<div class="tarjetas">' + sinEstantes(clave, surtido.giros) + "</div>" : surtido.giros.map(function (giro) { return estante(clave, giro); }).join("")) + vitrina(clave, surtido.leyenda) +
      noLlegaron(clave, surtido.otroDia) + juegoDeLaTienda(reglas.tienda(clave).juego) + vecinas(clave);
  }

  function sinEstantes(clave, giros) {
    var nota = function (giro) { return giros.length > 1 ? giro.nombre : ""; };
    return giros.map(function (giro) { return giro.ids.map(function (id) { return carta(clave, giro.tipo, id, nota(giro)); }).join(""); }).join("");
  }

  /* El mostrador: todo en una sola fila de tarjetas (en el celular se desliza), con el giro en cada tarjeta. */
  function mostrador(clave, surtido) {
    return '<div class="surt-fila" tabindex="0" role="group" aria-label="Lo que hay en el mostrador"><div class="tarjetas">' + sinEstantes(clave, surtido.giros) + surtido.leyenda.map(function (id) { return carta(clave, "acc", id); }).join("") + "</div></div>" + noLlegaron(clave, surtido.otroDia);
  }

  function titulo(tienda, surtido) {
    var total = cuantos(surtido);
    return icono("bolsa") + "<b>En el mostrador</b> <small>" + b(tienda.nombre) + " · " + total + (total === 1 ? " producto" : " productos") + "</small>";
  }

  var FORMAS = {
    tienda: tiendaEntera,
    caravana: tiendaEntera,
    mostrador: function (clave, surtido) {
      return '<section class="caja surt-mostrador" aria-label="Mostrador"><h2>' + titulo(reglas.tienda(clave), surtido) + '</h2><div class="in">' + mostrador(clave, surtido) + "</div></section>";
    },
    plegado: function (clave, surtido) {
      var acabaDeComprar = R.has("dlg") || R.get("mal") === "1";
      return '<details class="caja surt-mostrador"' + (acabaDeComprar ? " open" : "") + "><summary>" + titulo(reglas.tienda(clave), surtido) + '</summary><div class="in">' + mostrador(clave, surtido) + "</div></details>";
    }
  };

  /* El puesto de una tierra no es un lugar de su mapa: su nombre, su pastilla y el camino de vuelta se ponen aquí (los de
     los demás los pone lugares.js antes de pintar). */
  function ponElNombre(tienda) {
    var tierra = nombreDeTierra(tienda.tierra), mapa = tienda.tierra === "isla" ? "isla.html" : "ciudad-" + tienda.tierra + ".html";
    var migaja = p(".migas [aria-current]"), volver = p(".titulo-pag a.volver"), pastilla = p(".titulo-pag .lugar22 a");
    p("h1").textContent = migaja.textContent = tienda.nombre;
    migaja.insertAdjacentHTML("beforebegin", '<a href="' + mapa + '">' + b(tierra) + "</a><i></i>");
    pastilla.href = volver.href = mapa;
    pastilla.textContent = tierra;
    volver.setAttribute("data-padre", mapa);
    volver.setAttribute("aria-label", MITOPIA_VOZ.lugar("Volver a", tierra));
    z.title = tienda.nombre + " · Mitopía";
  }

  /* La Guía de estilo enseña una tarjeta de cada rareza: objetos que hoy están a la venta, en la tienda que los tiene. */
  function pintaLasRarezas() {
    var hueco = p("#rarezas-dyn"), deCada = [];
    if (!hueco) return;
    reglas.claves().forEach(function (clave) {
      reglas.hoy(clave).giros.concat({ tipo: "acc", ids: reglas.hoy(clave).leyenda }).forEach(function (estante) {
        if (estante.tipo === "acc") estante.ids.forEach(function (id) { var rareza = Ga(h.acc[id][3]); deCada[rareza] = deCada[rareza] || carta(clave, "acc", id); });
      });
    });
    hueco.innerHTML = deCada.join("");
  }

  function pinta() { pintaLasRarezas(); pintaLaTienda(); }

  function pintaLaTienda() {
    var hueco = p("#surtido-dyn"), clave = hueco && aqui();
    if (!hueco) return;
    if (!clave) { hueco.remove(); return; }
    var tienda = reglas.tienda(clave), surtido = reglas.hoy(clave);
    if (_ === "puesto" && !z.documentElement.hasAttribute("data-lugar")) ponElNombre(tienda);
    hueco.innerHTML = surtido.cerrado ? cerrada() + vecinas(clave) : FORMAS[tienda.forma](clave, surtido);
  }

  return { reglas: reglas, aqui: aqui, regreso: regreso, enlace: enlace, enlaces: enlaces, ficha: ficha, nombreDeTierra: nombreDeTierra, conArticulo: conArticulo, retratos: retratos, pinta: pinta };
})();
window.MITOPIA_SURTIDO = $surtido;

/* Cobra una compra en tienda: lo que venía de esta página se anota antes, y la compra va con las tiendas. */
function $compraEnTienda(mp) { $libro(c, $origenDe(_)); c.coins -= mp; $libro(c, "tiendas"); }
