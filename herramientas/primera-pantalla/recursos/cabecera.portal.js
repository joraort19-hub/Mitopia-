/* Cabecera que se recoge: en el celular los ocho menús del listón, el buscador y la cuenta pasan al botón «Menú» de
   la barra de abajo; la hoja de estilo ya no los dibuja arriba (cabecera.css). Con eso lo primero que se ve es la
   página: el Mitpet, el mapa o la tienda.

   La barra de abajo sale también de visita (con «Juegos» y «Entrar» en vez de la criatura y la mochila) y deja
   encendida la pestaña de donde estás. No hay barra en una página de juego, donde el juego ocupa la pantalla, ni
   al entrar o crear la cuenta, donde taparía el formulario al abrirse el teclado.

   El menú completo es una hoja que cubre la página: buscador, tu cuenta y las ocho secciones del listón, plegadas
   y de una en una. Sus enlaces se copian del listón (marco.*.js), que sigue siendo la única lista de páginas.

   Del portal usa: p y O (buscan uno o varios elementos), z (document), U (body), b (texto seguro), N (icono),
   x (hay cuenta) y _ (el tipo de la página).
   Fuente: herramientas/primera-pantalla/recursos/cabecera.portal.js */

/* Las pestañas de la barra de abajo, en orden: a dónde lleva, su icono, su nombre y los tipos de página donde queda
   encendida. La última abre el menú completo. */
function $pestanasDeAbajo(hayCuenta) {
  var inicio = { va: "index.html", icono: "isla", nombre: "Inicio", paginas: ["portada"] };
  var mapa = { va: "mapa.html", icono: "mapa", nombre: "Mapa", paginas: ["mapa", "isla", "ciudad"] };
  var menu = { va: "#menu", icono: "engrane", nombre: "Menú", paginas: [] };
  if (hayCuenta) {
    return [inicio,
      { va: "criatura.html", icono: "huella", nombre: "Criatura", paginas: ["criatura", "criaturas"] },
      { va: "mochila.html", icono: "mochila", nombre: "Mochila", paginas: ["mochila"] },
      mapa, menu];
  }
  return [inicio, mapa,
    { va: "juegos.html", icono: "control", nombre: "Juegos", paginas: ["juegos", "aventura"] },
    { va: "entrar.html", icono: "feliz", nombre: "Entrar", paginas: [] },
    menu];
}

/* El menú completo. `tira` es el listón de la página (de ahí salen las secciones); `boton`, quien lo abre y lo cierra. */
function $menuCompleto(tira, boton, hayCuenta) {
  var HOJA = "menu-total";                    /* id de la hoja */
  var ABIERTO = "menu-completo";              /* clase de <html> mientras está abierta: la página de atrás no se desliza */
  var ICONOS = { "Ayuda": "ayuda", "Eventos": "calendario", "Lugares": "mapa", "Criaturas": "huella", "Juegos": "control",
    "Tiendas": "tienda", "Comunidad": "personas", "Mi cuenta": "engrane" };
  var ICONO_SI_NO_HAY = "estrella";
  var raiz = z.documentElement;

  function hoja() { return z.getElementById(HOJA); }

  function secciones() {
    var nombres = O(":scope > div > button", tira), paneles = O(":scope > div > .mega", tira);
    return paneles.map(function (panel, i) {
      var nombre = nombres[i] ? nombres[i].textContent.trim() : "";
      return '<details class="menu-seccion" name="menu-seccion"><summary>' + N(ICONOS[nombre] || ICONO_SI_NO_HAY, "g") +
        b(nombre) + '</summary><div class="panel">' + panel.innerHTML + "</div></details>";
    }).join("");
  }

  function cuenta() {
    return hayCuenta
      ? '<a class="btn azul" href="ajustes.html">' + N("engrane") + 'Mi cuenta</a><a class="btn gris" href="ajustes.html?accion=salir">' + N("salir") + "Salir</a>"
      : '<a class="btn azul" href="entrar.html">Entrar</a><a class="btn verde-b" href="entrar.html#form-crear">Crear cuenta</a>';
  }

  function cierra(devuelveElFoco) {
    var abierta = hoja();
    if (!abierta) return;
    abierta.remove();
    raiz.classList.remove(ABIERTO);
    boton.setAttribute("aria-expanded", "false");
    if (devuelveElFoco) boton.focus({ preventScroll: true });
  }

  /* Al abrir una sección se pliega la que estaba abierta: si iba arriba, todo sube y su nombre quedaría detrás de la
     cabecera de la hoja. Se corrige antes de que se dibuje; cuando el nombre ya se ve, no se mueve nada. */
  function dejaElNombreALaVista(nombre) {
    requestAnimationFrame(function () { nombre.scrollIntoView({ block: "nearest" }); });
  }

  function abre() {
    var nueva = z.createElement("div");
    nueva.id = HOJA;
    nueva.setAttribute("role", "dialog");
    nueva.setAttribute("aria-modal", "true");
    nueva.setAttribute("aria-label", "Menú de Mitopía");
    nueva.innerHTML = '<div class="menu-cab"><h2>Menú</h2><button type="button" class="chico gris" id="cierra-menu">Cerrar</button></div>' +
      '<form class="menu-busca" action="buscar.html" method="get" role="search"><input type="search" name="q" placeholder="Buscar en Mitopía…" aria-label="Buscar en Mitopía"><button class="azul" aria-label="Buscar">' + N("lupa") + "</button></form>" +
      '<p class="menu-cuenta">' + cuenta() + "</p>" + $conexionEnElMenu() + secciones();
    U.appendChild(nueva);
    raiz.classList.add(ABIERTO);
    boton.setAttribute("aria-expanded", "true");
    p("#cierra-menu", nueva).addEventListener("click", function () { cierra(true); });
    p("#cierra-menu", nueva).focus({ preventScroll: true });
    O(".menu-seccion > summary", nueva).forEach(function (nombre) {
      nombre.addEventListener("click", function () { dejaElNombreALaVista(nombre); });
    });
  }

  boton.setAttribute("aria-haspopup", "dialog");
  boton.setAttribute("aria-expanded", "false");
  boton.addEventListener("click", function (evento) {
    evento.preventDefault();
    if (hoja()) cierra(false); else abre();
  });
  z.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape") cierra(true);
  });
  /* al volver con «atrás», la página guardada no debe traer la hoja abierta */
  addEventListener("pageshow", function (evento) {
    if (evento.persisted) cierra(false);
  });
  /* al ensanchar la pantalla (girar la tableta) el listón vuelve a estar arriba y la hoja sobra */
  addEventListener("resize", function () {
    if (hoja() && getComputedStyle(hoja()).display === "none") cierra(false);
  });
}

/* Dónde no va la barra de abajo: en una página de juego (por su dirección), donde el juego ocupa la pantalla, y al
   entrar o crear la cuenta (por su tipo), donde taparía el formulario al abrirse el teclado. */
function $barraDeAbajoNoVa() {
  return { direccion: "juego-", tipo: "entrar" };
}

/* Pone la barra de abajo en la página. La hoja de estilo solo la muestra en pantallas angostas. Si pref.js ya la
   adelantó con lo de la página anterior (bloque «instante»), se aprovecha esa misma y se vuelve a llenar. */
function $barraDeAbajo() {
  var BARRA = "abajo";
  var ADELANTADA = "data-adelantada";        /* la marca que le pone pref.js */
  var noVa = $barraDeAbajoNoVa(), barra = z.getElementById(BARRA);
  if (barra && !barra.hasAttribute(ADELANTADA)) return;
  if (location.pathname.indexOf(noVa.direccion) >= 0 || _ === noVa.tipo) {
    if (barra) barra.remove();
    return;
  }
  var hayCuenta = !!x;
  barra = barra || z.createElement("nav");
  barra.id = BARRA;
  barra.removeAttribute(ADELANTADA);
  barra.setAttribute("aria-label", "Accesos rápidos");
  barra.innerHTML = $pestanasDeAbajo(hayCuenta).map(function (pestana) {
    var esMenu = pestana.va === "#menu";
    return '<a href="' + pestana.va + '"' + (esMenu ? ' id="abre-menu" role="button"' : ' data-paginas="' + pestana.paginas.join(" ") + '"') + ">" +
      (pestana.va === "criatura.html" ? $caraEnLaBarra(N(pestana.icono, "g")) : N(pestana.icono, "g")) + "<span>" + pestana.nombre + "</span></a>";
  }).join("");
  U.appendChild(barra);

  /* Deja encendida una sola pestaña: la que diga `esLaEncendida`. */
  function enciende(esLaEncendida) {
    O("a[data-paginas]", barra).forEach(function (pestana) {
      if (esLaEncendida(pestana)) pestana.setAttribute("aria-current", "page");
      else pestana.removeAttribute("aria-current");
    });
  }

  function esLaDeAqui(pestana) {
    return pestana.getAttribute("data-paginas").split(" ").indexOf(_) >= 0;
  }

  enciende(esLaDeAqui);
  /* la pestaña que tocas se enciende de una vez, sin esperar a la página siguiente */
  barra.addEventListener("click", function (evento) {
    var tocada = evento.target.closest("a[data-paginas]");
    if (tocada) enciende(function (pestana) { return pestana === tocada; });
  });
  /* al volver con «atrás», la página guardada vuelve a encender la suya */
  addEventListener("pageshow", function (evento) {
    if (evento.persisted) enciende(esLaDeAqui);
  });
  var tira = z.getElementById("tira");
  if (tira) $menuCompleto(tira, p("#abre-menu", barra), hayCuenta);
}
