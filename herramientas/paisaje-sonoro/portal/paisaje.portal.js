/* Paisaje sonoro: la música de cada tierra (v26.3) y el ambiente de cada lugar (v26.5).

   Cada tierra tiene su tema. En su mapa suena la base; dentro de un edificio entra la melodía; en un juego entra el
   ritmo, y eso lo toca el juego mismo con la misma partitura. El tema sigue el reloj del mundo: al cambiar de
   página retoma donde iba. En el Cuarto puede sonar uno de los discos ganados ($discos).

   Y cada lugar tiene su ambiente: el horno y la campanita en la panadería, monedas en el banco, burbujas en Coralina.
   Una página que no es un lugar (Ajustes, la mochila) no tiene ambiente.

   Las dos cosas vienen apagadas. Se encienden con los botones «Música» y «Ambiente» que van al final de las migas de cada
   página (o en Ajustes) y con ese mismo botón se callan.

   Cómo suenan vive en paisaje-sonoro.js (fuente: herramientas/paisaje-sonoro/src), que solo se pide si algo está
   encendido. Aquí va lo que decide el portal: qué le toca a cada página, las preferencias y los botones.

   Del portal usa: p (busca un elemento), z (document), _ (tipo de página), A (lo que esa página muestra: un platillo, un
   juego), R (parámetros de la dirección), ae (las preferencias), T (lo guardado en el navegador), Ye (el sonido del
   portal, dueño del contexto de audio), $ti (la tierra del mapa que se está viendo) y $tt (los nombres de las tierras).
   Solo eso: lo demás del portal vive dentro de otros bloques y desde aquí no se alcanza (lo vigila pruebas/portal.test.mjs).
   Fuente: herramientas/paisaje-sonoro/portal/paisaje.portal.js */

/* El ambiente de cada mapa, por su tierra. */
var $AMBIENTE_DEL_MAPA = {
  central: "mar", isla: "bosque", aurora: "nevada", caldera: "maquinas", coralina: "submarino", cempasuchil: "ofrenda",
  draco: "cumbre", dulce: "golosinas", heroes: "plaza", oasis: "desierto"
};

/* El ambiente de cada edificio, por el tipo de su página. Los platillos gigantes comparten tipo: van con su nombre. */
var $AMBIENTE_DE_LA_PAGINA = {
  bosque: "arbol donaciones jardin mirador",
  agua: "diarias fuente regalo",
  horno: "pastel platillo:pan",
  cocina: "cocina platillo:omelette platillo:sopa",
  golosinas: "platillo:gelatina",
  fonda: "comedor",
  mercado: "bazar mercado puesto tienda tiendas trueques",
  monedas: "banco caja-fuerte",
  costura: "boutique",
  pintura: "colorear pinceles",
  biblioteca: "biblioteca farmacia jugadores noticias",
  museo: "album especies galeria records",
  estrellas: "cielo",
  feria: "juegos pinata rueda",
  plaza: "plaza vecinos",
  refugio: "adoptar",
  hogar: "adviento casa criaturas cuarto"
};

/* Los lugares de las tierras que no suenan como su página: el salón de juegos de las Grutas de hielo es una cueva. */
var $AMBIENTE_DEL_LUGAR = {
  agua: "isla-orilla-del-rio isla-rio oasis-puente-de-las-palmeras",
  cocina: "caldera-fonda-del-fogon cempasuchil-botica-de-pociones",
  costura: "aurora-ropa-de-invierno caldera-sastreria-de-tuercas",
  cueva: "aurora-grutas-de-hielo caldera-grutas-de-cuarzo",
  cumbre: "draco-puerto-de-dirigibles isla-globo",
  forja: "caldera-taller-del-hojalatero draco-forja-de-cristales",
  maquinas: "caldera-casa-del-consejo caldera-estacion-de-vapor dulce-fabrica-de-caramelos",
  mar: "heroes-faro-del-puerto heroes-puerto-viejo",
  ofrenda: "cempasuchil-panteon-de-las-ofrendas",
  pintura: "coralina-taller-submarino",
  plaza: "cempasuchil-mariachi-del-mas-alla",
  submarino: "coralina-baul-de-las-mareas coralina-casitas-de-concha",
  taller: "aurora-taller-de-juguetes aurora-taller-de-regalos caldera-faroles-de-chispa"
};

/* Qué suena en una página, sin página: se prueba suelto.
   pagina: el tipo de página. muestra: lo que esa página muestra. deLaPagina: la tierra de un mapa («central» en el mapa
   del mundo). lugar: la clave «?en=<tierra>-<lugar>» de un interior. tierras: las que tienen tema. recordada: la última
   por la que pasó el jugador.
   Devuelve { tierra, sitio, ambiente }, con el ambiente vacío si la página no es un lugar, o null si el sonido de esa
   página lo lleva el juego. */
function $paisajeDe(pagina, muestra, deLaPagina, lugar, tierras, recordada) {
  var LO_LLEVA_EL_JUEGO = { juego: 1, aventura: 1 }, DE_CASA = "isla";
  var clave = String(lugar || ""), delLugar = clave.split("-")[0];
  var conocida = function (tierra) { return tierras.indexOf(tierra) >= 0; };
  var busca = function (tabla, que) {
    return Object.keys(tabla).filter(function (ambiente) { return tabla[ambiente].split(" ").indexOf(que) >= 0; })[0] || "";
  };
  var deLaTabla = function () {
    return busca($AMBIENTE_DEL_LUGAR, clave) || busca($AMBIENTE_DE_LA_PAGINA, pagina) || busca($AMBIENTE_DE_LA_PAGINA, pagina + ":" + muestra);
  };
  if (LO_LLEVA_EL_JUEGO[pagina]) return null;
  if (conocida(delLugar)) return { tierra: delLugar, sitio: "lugar", ambiente: deLaTabla() };
  if (conocida(deLaPagina)) return { tierra: deLaPagina, sitio: "mapa", ambiente: $AMBIENTE_DEL_MAPA[deLaPagina] };
  return { tierra: conocida(recordada) ? recordada : DE_CASA, sitio: "lugar", ambiente: deLaTabla() };
}

function $paisaje() {
  var GUION = "paisaje-sonoro.js", PREFERENCIAS = "mitopia_pref", RECORDADA = "mitopia_tierra_sonora";
  var MUNDO = "central";                      // el tema del mapa del mundo, que no es de ninguna tierra
  var GESTOS = ["pointerdown", "keydown"];     // los navegadores solo dejan sonar después de uno
  var que = null, disco = null, pedido = null, alCambiar = null;

  /* Las dos cosas que suenan. La clave es el nombre de su preferencia y de su parte en paisaje-sonoro.js. */
  var musica = {
    clave: "musica", nombre: "♪ Música", apagada: "♪ Música (apagada)", boton: null,
    pide: function () { return disco ? [disco.tierra, "disco"] : [que.tierra, que.sitio]; },
    ayuda: function (si) {
      var cual = disco ? "el disco «" + disco.titulo + "»" : "la música de esta tierra: " + ($tt[que.tierra] || "Mapa del mundo");
      return si ? "Suena " + cual + ". Toca para callar." : "Toca para oír " + cual + ".";
    }
  };
  var ambiente = {
    clave: "ambiente", nombre: "≈ Ambiente", apagada: "≈ Ambiente (apagado)", boton: null,
    pide: function () { return [que.ambiente, que.tierra, que.sitio]; },
    ayuda: function (si) { return si ? "Suena este lugar. Toca para callar." : "Toca para oír cómo suena este lugar."; }
  };
  var sonidos = [ambiente, musica];

  function encendido(sonido) { return ae()[sonido.clave] === true; }

  /* La tierra del mapa que se está viendo; en una página que no es un mapa, ninguna. */
  function delMapa() { return _ === "mapa" ? MUNDO : $ti; }

  function conTema() { return Object.keys($tt).concat(MUNDO); }

  function recordada() {
    try { return sessionStorage.getItem(RECORDADA) || ""; } catch (error) { return ""; }
  }

  function recuerda(tierra) {
    try { sessionStorage.setItem(RECORDADA, tierra); } catch (error) { /* sin guardado, las páginas sin tierra suenan al Centro de Mitopía */ }
  }

  /* Pide el guion de los sonidos, una sola vez. */
  function pide() {
    if (!pedido) {
      pedido = new Promise(function (listo, falla) {
        var guion = z.createElement("script");
        guion.src = GUION;
        guion.onload = listo;
        guion.onerror = falla;
        z.head.appendChild(guion);
      });
    }
    return pedido;
  }

  /* Donde el botón no se ve (una página que esconde sus migas) tampoco suena: nada suena sin su botón para callarlo. */
  function puedeSonar(sonido) {
    return encendido(sonido) && !z.hidden && !!sonido.boton && sonido.boton.getClientRects().length > 0;
  }

  function suena() {
    var contexto = sonidos.some(puedeSonar) && Ye.ctx();
    if (!contexto) return;
    if (contexto.state === "suspended") contexto.resume();
    pide().then(function () {
      sonidos.filter(puedeSonar).forEach(function (sonido) {
        var aparato = window.MitopiaPaisaje[sonido.clave];
        aparato.toca.apply(aparato, [contexto].concat(sonido.pide()));
      });
    }, function () { /* sin el guion (sin conexión, por ejemplo) la página se queda en silencio */ });
  }

  function calla(sonido) {
    if (window.MitopiaPaisaje) window.MitopiaPaisaje[sonido.clave].calla();
  }

  function pinta(sonido) {
    var si = encendido(sonido);
    if (!sonido.boton) return;
    sonido.boton.classList.toggle("on", si);
    sonido.boton.setAttribute("aria-pressed", si ? "true" : "false");
    sonido.boton.textContent = si ? sonido.nombre : sonido.apagada;
    sonido.boton.title = sonido.ayuda(si);
  }

  function pon(sonido, si) {
    var preferencias = ae();
    preferencias[sonido.clave] = si;
    T.set(PREFERENCIAS, preferencias);
    pinta(sonido);
    if (si) suena(); else calla(sonido);
    if (alCambiar) alCambiar();
  }

  function ponBoton(sonido, fila) {
    sonido.boton = z.createElement("button");
    sonido.boton.type = "button";
    sonido.boton.addEventListener("click", function () { pon(sonido, !encendido(sonido)); });
    fila.appendChild(sonido.boton);
    pinta(sonido);
  }

  /* Los botones van al final del caminito de migas, que está en todas las páginas menos la portada: ahí van arriba. */
  function ponLosBotones() {
    var migas = p(".migas"), contenido = p("#contenido"), fila = z.createElement("div");
    fila.className = "sonidos";
    if (que.ambiente) ponBoton(ambiente, fila);
    ponBoton(musica, fila);
    if (migas) migas.appendChild(fila);
    else if (contenido) contenido.insertBefore(fila, contenido.firstChild);
  }

  return {
    /* Al cargar una página, ya pintada por el portal (lo llama el arranque que pone la herramienta). */
    empieza: function () {
      if (p(".sonidos") || !(window.AudioContext || window.webkitAudioContext)) return;
      que = $paisajeDe(_, A, delMapa(), z.documentElement.getAttribute("data-lugar") || R.get("en"), conTema(), recordada());
      if (!que) return;
      recuerda(que.tierra);
      ponLosBotones();
      z.addEventListener("visibilitychange", function () { if (z.hidden) sonidos.forEach(calla); else suena(); });
      if (!sonidos.some(encendido)) return;
      GESTOS.forEach(function (gesto) { z.addEventListener(gesto, suena, { once: true, passive: true }); });
      suena();
    },

    /* Para el Cuarto: pone un disco ({ tierra, titulo }) en lugar del tema de la página, o lo quita con null. */
    ponDisco: function (cual) {
      disco = cual;
      pinta(musica);
      suena();
    },

    /* Enciende la música, como si se tocara su botón. */
    enciendeLaMusica: function () { pon(musica, true); },
    musicaEncendida: function () { return encendido(musica); },
    /* Avisa cuando se enciende o se apaga algo con un botón. */
    cuandoCambie: function (hace) { alCambiar = hace; }
  };
}
