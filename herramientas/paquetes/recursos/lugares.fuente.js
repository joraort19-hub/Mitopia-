/* Lugares de cada tierra (ilustraciones de JROV).

   Cada letrero de un mapa abre su página de siempre con «?en=<tierra>-<lugar>». Con esa clave la página se viste
   de ese lugar: su escena, su tierra en las migas y en la flecha de volver, su escudo y quien recibe ahí.
   Sin «?en=» todo queda como antes.

   Este archivo solo se descarga cuando hace falta (lo pide pref.js) y corre antes de que se pinte la página,
   por eso viste cada parte en cuanto aparece y nada salta.

   ARCHIVO GENERADO: la fuente es herramientas/paquetes/recursos/lugares.fuente.js y las tablas salen de
   herramientas/paquetes/datos/. Se arma con «python3 herramientas/paquetes/integra.py lugares». */
(function () {
  "use strict";

  /* ---------- tablas generadas ---------- */
  var TIERRAS = /*TIERRAS*/;    /* { tierra: [nombre, página, color] } */
  var LUGARES = /*LUGARES*/;    /* { lugar: [página, nombre, descripción de la escena, anfitrión o 0, tamaño de la escena o 0] }
                                   anfitrión = [nombre, especie, frase] */
  var ALIAS = /*ALIAS*/;        /* { página: { valor de «en» que esa página ya usaba: lugar } } */
  var CON_SU_NOMBRE = /*CON_SU_NOMBRE*/;           /* páginas que comparten varios lugares: el título es el del lugar */
  var SIN_NOMBRE_PROPIO = /*SIN_NOMBRE_PROPIO*/;   /* de esas, las que no son nada más: la pastilla solo dice la tierra */
  var POSTALES = /*POSTALES*/;  /* lugares sin página propia: su escena sale como postal después de una acción */

  /* ---------- constantes ---------- */
  var ANCHOS_AVIF = [640, 1280, 1920, 2688];
  var ANCHOS_WEBP = [640, 1280, 1920];
  var ANCHO_SI_NO_HAY_SRCSET = 1280;
  var MEDIDA_DE_LA_ESCENA = "(max-width:700px) 96vw, (max-width:1100px) 80vw, 900px";
  var ESCENA_ANCHO = 2688, ESCENA_ALTO = 1512;
  var LADO_DEL_ESCUDO = 28;
  var MEMORIA = "mitopia_lugar";   /* pref.js la lee para dejarte en el mismo lugar tras una acción o un formulario */

  var documento = document, raiz = documento.documentElement;
  var pagina = MITOPIA_HOJA.direccion;

  /* ---------- qué lugar se pidió ---------- */
  var pedido = raiz.getAttribute("data-lq") || "";
  raiz.removeAttribute("data-lq");
  var clave = (ALIAS[pagina] && ALIAS[pagina][pedido]) || pedido;
  var fila = Object.prototype.hasOwnProperty.call(LUGARES, clave) ? LUGARES[clave] : null;

  var sesion = null;
  try { sesion = sessionStorage; } catch (e) { /* sin permiso de guardar: el lugar no se recuerda */ }

  function olvidaElLugar() {
    try { if (sesion) sesion.removeItem(MEMORIA); } catch (e) { /* nada que olvidar */ }
  }

  function recuerdaElLugar() {
    try { if (sesion) sesion.setItem(MEMORIA, JSON.stringify({ p: pagina, k: pedido })); } catch (e) { /* sin espacio */ }
  }

  /* La dirección de otra página con lo que se pidió en esta, menos la hoja: cada página tiene las suyas. */
  function direccionDe(otra) {
    var pedido = new URLSearchParams(location.search);
    pedido.delete("hoja");
    return otra + (otra.indexOf("?") < 0 ? "?" : "&") + pedido + location.hash;
  }

  if (!fila) { olvidaElLugar(); return; }
  /* La dirección pide un lugar que abre en otra página (se mudó, o alguien guardó la de antes): se va allá con todo lo que se pidió.
     Si no lo pide, la página está siempre en ese lugar: el vendedor atiende en el Carrito, que abre su rueda. */
  var esSuPagina = fila[0] === pagina;
  if (!esSuPagina && new URLSearchParams(location.search).has("en")) { olvidaElLugar(); location.replace(direccionDe(fila[0])); return; }

  var lugar = { nombre: fila[1], descripcion: fila[2], anfitrion: fila[3] || null, tamano: fila[4] || "" };
  var idDeTierra = clave.split("-")[0];
  var tierra = { id: idDeTierra, nombre: TIERRAS[idDeTierra][0], pagina: TIERRAS[idDeTierra][1], color: TIERRAS[idDeTierra][2] };
  var estaEnElMapaDelMundo = pagina === "mapa.html", tomaElNombre = !!CON_SU_NOMBRE[pagina];

  /* ---------- piezas ---------- */
  function crea(etiqueta, clase, texto) {
    var elemento = documento.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto != null) elemento.textContent = texto;
    return elemento;
  }

  function enlace(direccion, texto) {
    var a = crea("a", "", texto);
    a.href = direccion;
    return a;
  }

  function fuenteDeEscena(tipo, extension, anchos) {
    var fuente = crea("source");
    fuente.type = tipo;
    fuente.setAttribute("srcset", anchos.map(function (ancho) {
      return "img/interiores/int-" + clave + "-" + ancho + "." + extension + " " + ancho + "w";
    }).join(", "));
    fuente.setAttribute("sizes", MEDIDA_DE_LA_ESCENA);
    return fuente;
  }

  function escena(esLoPrimeroQueSeVe) {
    var marco = crea("picture", "esc"), imagen = crea("img");
    marco.appendChild(fuenteDeEscena("image/avif", "avif", ANCHOS_AVIF));
    marco.appendChild(fuenteDeEscena("image/webp", "webp", ANCHOS_WEBP));
    imagen.width = ESCENA_ANCHO;
    imagen.height = ESCENA_ALTO;
    imagen.alt = lugar.descripcion;
    imagen.decoding = "async";
    if (esLoPrimeroQueSeVe) imagen.setAttribute("fetchpriority", "high");
    imagen.src = "img/interiores/int-" + clave + "-" + ANCHO_SI_NO_HAY_SRCSET + ".webp";
    marco.appendChild(imagen);
    return marco;
  }

  function escudoDeLaTierra() {
    var base = "img/escudos/esc-" + tierra.id + "-", imagen = crea("img", "escudo");
    imagen.src = base + "64.webp";
    imagen.setAttribute("srcset", base + "64.webp 64w, " + base + "128.webp 128w");
    imagen.setAttribute("sizes", LADO_DEL_ESCUDO + "px");
    imagen.width = imagen.height = LADO_DEL_ESCUDO;
    imagen.alt = "";
    return imagen;
  }

  /* ---------- postal: el Río y la Orilla del Centro de Mitopía son un toque en el mapa; su escena sale con lo que encontraste ---------- */
  function abreLaPostal() {
    var aviso = documento.getElementById("aviso"), consulta = new URLSearchParams(location.search);
    var hayAvisoQueMostrar = aviso && !aviso.hidden && consulta.has("aviso") && aviso.textContent;
    if (!hayAvisoQueMostrar || documento.querySelector(".postal254") || !window.HTMLDialogElement) return;

    var dialogo = crea("dialog", "postal254"), figura = crea("figure", "escena22 lug254"), cuerpo = crea("div", "postal254-c");
    var seguir = crea("button", "btn verde-b", "Seguir paseando");
    dialogo.setAttribute("aria-label", lugar.nombre);
    figura.appendChild(escena(false));
    cuerpo.appendChild(crea("p", "lugar254", lugar.nombre + " · " + tierra.nombre));
    cuerpo.appendChild(crea("p", "postal254-t" + (aviso.classList.contains("mal") ? " mal" : ""), aviso.textContent));
    seguir.type = "button";
    cuerpo.appendChild(seguir);
    dialogo.appendChild(figura);
    dialogo.appendChild(cuerpo);
    documento.body.appendChild(dialogo);

    function cierra() {
      try { dialogo.close(); } catch (e) { /* ya estaba cerrado */ }
      dialogo.remove();
    }
    seguir.addEventListener("click", cierra);
    dialogo.addEventListener("click", function (toque) { if (toque.target === dialogo) cierra(); });
    dialogo.addEventListener("close", function () { dialogo.remove(); });

    aviso.hidden = true;
    try {
      dialogo.showModal();
      seguir.focus({ preventScroll: true });
    } catch (e) {            /* si el navegador no pudo abrirla, el aviso de siempre vuelve a verse */
      aviso.hidden = false;
      dialogo.remove();
    }
  }

  if (POSTALES[clave]) {
    documento.addEventListener("DOMContentLoaded", function () { setTimeout(abreLaPostal, 0); });
    return;
  }

  /* ---------- lugar: la página se viste mientras se va leyendo ---------- */
  raiz.setAttribute("data-lugar", clave);
  raiz.setAttribute("data-lugar-t", tierra.id);
  if (esSuPagina) recuerdaElLugar(); else olvidaElLugar();

  var hecho = { cuerpo: false, migas: false, titulo: false, escena: false };
  var vigia = null;

  function pintaElCuerpo() {
    if (!estaEnElMapaDelMundo) documento.body.setAttribute("data-tierra", tierra.id);
    documento.body.style.setProperty("--t238", tierra.color);
  }

  /* Migas: Inicio › Mapa del mundo › <tierra> › <página>. */
  function ponLasMigas(migas) {
    var actual = migas.querySelector("[aria-current]");
    if (!actual || estaEnElMapaDelMundo) return;
    while (migas.firstChild && migas.firstChild !== actual) migas.removeChild(migas.firstChild);
    [["index.html", "Inicio"], ["mapa.html", "Mapa del mundo"], [tierra.pagina, tierra.nombre]].forEach(function (paso) {
      migas.insertBefore(enlace(paso[0], paso[1]), actual);
      migas.insertBefore(crea("i"), actual);
    });
    if (tomaElNombre) actual.textContent = lugar.nombre;
  }

  /* Título: la flecha vuelve a la tierra y arriba del título va la pastilla «<escudo> Lugar · Tierra». Si varios lugares
     comparten la página, el título es el del lugar y la pastilla dice qué más hay ahí: «Salón de juegos · Tierra». */
  function ponElTitulo(titulo) {
    var volver = titulo.querySelector("a.volver"), encabezado = titulo.querySelector("h1"), pastilla, enLaPastilla;
    if (volver) {
      volver.setAttribute("href", tierra.pagina);
      volver.setAttribute("data-padre", tierra.pagina);   /* el portal respeta este destino al reescribir la flecha */
      volver.setAttribute("aria-label", MITOPIA_VOZ.lugar("Volver a", tierra.nombre));
    }
    if (!encabezado) return;
    pastilla = crea("div", "lugar254");
    pastilla.appendChild(escudoDeLaTierra());
    enLaPastilla = lugar.nombre;
    if (tomaElNombre) {
      enLaPastilla = SIN_NOMBRE_PROPIO[pagina] || encabezado.textContent === lugar.nombre ? "" : encabezado.textContent;
      encabezado.textContent = lugar.nombre;
      documento.title = lugar.nombre + " · Mitopía";
    }
    if (enLaPastilla) pastilla.appendChild(documento.createTextNode(enLaPastilla + " · "));
    pastilla.appendChild(enlace(tierra.pagina, tierra.nombre));
    encabezado.parentNode.insertBefore(pastilla, encabezado);
  }

  function tiraDelAnfitrion() {
    var tira = crea("div", "anf254"), retrato = crea("img"), frase = crea("p");
    retrato.src = "img/especies/" + lugar.anfitrion[1] + ".svg";
    retrato.width = retrato.height = 64;
    retrato.alt = "";
    frase.appendChild(crea("b", "", lugar.anfitrion[0]));
    frase.appendChild(documento.createTextNode(" te recibe: «" + lugar.anfitrion[2] + "»"));
    tira.appendChild(retrato);
    tira.appendChild(frase);
    return tira;
  }

  /* Barra «IR A»: el botón de donde estás dice el nombre del lugar cuando la página no es, además, otra cosa. */
  function ponLaTira(irA) {
    var actual = irA.querySelector("[aria-current]");
    if (actual && SIN_NOMBRE_PROPIO[pagina]) actual.textContent = lugar.nombre;
  }

  /* Escena del lugar (y quien recibe) justo debajo de la barra «IR A» o, si no hay, del título. */
  function ponLaEscena(ancla) {
    var figura = crea("figure", "escena22 lug254" + (lugar.tamano ? " " + lugar.tamano : ""));
    figura.appendChild(escena(true));
    ancla.parentNode.insertBefore(figura, ancla.nextSibling);
    if (lugar.anfitrion) figura.parentNode.insertBefore(tiraDelAnfitrion(), figura.nextSibling);
  }

  /* La escena (y el tendero) del Centro de Mitopía que traía la página queda oculta por la hoja de estilo: aquí se evita descargarla. */
  function noDescargues(contenido) {
    var ocultas = ".escena22:not(.lug254) picture" + (tierra.id === "isla" ? "" : ", .interior.tendero picture");
    [].forEach.call(contenido.querySelectorAll(ocultas), function (marco) {
      [].forEach.call(marco.querySelectorAll("source"), function (fuente) { fuente.remove(); });
      var imagen = marco.querySelector("img[src]");
      if (imagen) { imagen.removeAttribute("srcset"); imagen.removeAttribute("src"); }
    });
  }

  /* Viste lo que ya haya llegado de la página. «yaLlegoTodo» = terminó de leerse: lo que falte se pone ya. */
  function viste(yaLlegoTodo) {
    var contenido = documento.getElementById("contenido");
    if (!contenido) return;
    var migas = contenido.querySelector("nav.migas"), titulo = contenido.querySelector(".titulo-pag");
    var irA = contenido.querySelector("nav.ir-a"), ancla = irA || titulo;

    if (!hecho.cuerpo && documento.body) { hecho.cuerpo = true; pintaElCuerpo(); }
    if (!hecho.migas && migas && (titulo || yaLlegoTodo)) { hecho.migas = true; ponLasMigas(migas); }
    if (!hecho.titulo && titulo && (irA || yaLlegoTodo)) { hecho.titulo = true; ponElTitulo(titulo); }
    if (!hecho.escena && ancla && (ancla.nextSibling || yaLlegoTodo)) { hecho.escena = true; if (irA) ponLaTira(irA); ponLaEscena(ancla); }
    noDescargues(contenido);

    if (yaLlegoTodo && vigia) { vigia.disconnect(); vigia = null; }
  }

  try {
    vigia = new MutationObserver(function () { viste(false); });
    vigia.observe(raiz, { childList: true, subtree: true });
  } catch (e) { /* sin MutationObserver la página se viste al terminar de leerse */ }
  documento.addEventListener("DOMContentLoaded", function () { viste(true); });
})();
