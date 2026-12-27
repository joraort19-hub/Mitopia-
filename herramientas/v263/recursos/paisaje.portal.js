/* Paisaje sonoro (v26.3): la música de cada tierra, por capas.

   Cada tierra tiene su tema. En su mapa suena la base; dentro de un edificio entra la melodía; en un juego entra el
   ritmo, y eso lo toca el juego mismo con la misma partitura. El tema sigue el reloj del mundo: al cambiar de
   página retoma donde iba. La música viene apagada: se enciende con el botón «Música» que hay en cada página (o
   en Ajustes) y con ese mismo botón se calla.

   La música vive en paisaje-sonoro.js (fuente: herramientas/paisaje-sonoro), que solo se pide si está encendida.
   Aquí va lo que decide el portal: qué tierra y cuántas capas le tocan a la página, la preferencia y el botón.

   Del portal usa: p (busca un elemento), z (document), _ (tipo de página), R (parámetros de la dirección), ae (las
   preferencias), T (lo guardado en el navegador), Ye (el sonido del portal, dueño del contexto de audio), $ti (la
   tierra del mapa que se está viendo) y $tt (los nombres de las tierras). Solo eso: lo demás del portal vive dentro
   de otros bloques y desde aquí no se alcanza (lo vigila pruebas/paisaje_portal.test.mjs).
   Fuente: herramientas/v263/recursos/paisaje.portal.js */

/* Qué tema le toca a una página y qué tan adentro está, sin página: se prueba suelto.
   pagina: el tipo de página. deLaPagina: la tierra de un mapa («central» en el mapa del mundo). lugar: la clave
   «?en=<tierra>-<lugar>» de un interior. tierras: las que tienen tema. recordada: la última por la que pasó el jugador.
   Devuelve { tierra, sitio } o null si en esa página la música la lleva el juego. */
function $paisajeDe(pagina, deLaPagina, lugar, tierras, recordada) {
  var LA_LLEVA_EL_JUEGO = { juego: 1, aventura: 1 }, DE_CASA = "isla";
  var conocida = function (tierra) { return tierras.indexOf(tierra) >= 0; };
  var delLugar = String(lugar || "").split("-")[0];
  if (LA_LLEVA_EL_JUEGO[pagina]) return null;
  if (conocida(deLaPagina)) return { tierra: deLaPagina, sitio: "mapa" };
  if (conocida(delLugar)) return { tierra: delLugar, sitio: "lugar" };
  return { tierra: conocida(recordada) ? recordada : DE_CASA, sitio: "lugar" };
}

function $paisaje() {
  var GUION = "paisaje-sonoro.js", PREFERENCIAS = "mitopia_pref", RECORDADA = "mitopia_tierra_sonora";
  var MUNDO = "central";                      // el tema del mapa del mundo, que no es de ninguna tierra
  var GESTOS = ["pointerdown", "keydown"];     // los navegadores solo dejan sonar después de uno
  var que = null, boton = null, pedido = null;

  function encendida() { return ae().musica === true; }

  /* La tierra del mapa que se está viendo; en una página que no es un mapa, ninguna. */
  function delMapa() { return _ === "mapa" ? MUNDO : $ti; }

  function conTema() { return Object.keys($tt).concat(MUNDO); }

  function recordada() {
    try { return sessionStorage.getItem(RECORDADA) || ""; } catch (error) { return ""; }
  }

  function recuerda(tierra) {
    try { sessionStorage.setItem(RECORDADA, tierra); } catch (error) { /* sin guardado, las páginas sin tierra suenan al Centro de Mitopía */ }
  }

  /* Pide el guion de la música, una sola vez. */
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

  /* Donde el botón no se ve (una página que esconde sus migas) tampoco suena: la música nunca queda sin su botón. */
  function puedeSonar() { return encendida() && !z.hidden && boton.getClientRects().length > 0; }

  function suena() {
    var contexto = puedeSonar() && Ye.ctx();
    if (!contexto) return;
    if (contexto.state === "suspended") contexto.resume();
    pide().then(function () {
      if (puedeSonar()) window.MitopiaPaisaje.toca(contexto, que.tierra, que.sitio);
    }, function () { /* sin el guion (sin conexión, por ejemplo) la página se queda en silencio */ });
  }

  function calla() {
    if (window.MitopiaPaisaje) window.MitopiaPaisaje.calla();
  }

  function pinta() {
    var si = encendida(), nombre = que.tierra === MUNDO ? "el mapa del mundo" : $tt[que.tierra];
    boton.classList.toggle("on", si);
    boton.setAttribute("aria-pressed", si ? "true" : "false");
    boton.textContent = si ? "♪ Música" : "♪ Música (apagada)";
    boton.title = si ? "Suena el tema de " + nombre + ". Toca para callarlo." : "Toca para oír el tema de " + nombre + ".";
  }

  function cambia() {
    var preferencias = ae();
    preferencias.musica = !encendida();
    T.set(PREFERENCIAS, preferencias);
    pinta();
    if (preferencias.musica) suena(); else calla();
  }

  /* El botón va al final del caminito de migas, que está en todas las páginas menos la portada. */
  function ponElBoton() {
    var migas = p(".migas"), contenido = p("#contenido"), fila;
    boton = z.createElement("button");
    boton.type = "button";
    boton.className = "musica263";
    boton.addEventListener("click", cambia);
    if (migas) migas.appendChild(boton);
    else if (contenido) {
      fila = z.createElement("p");
      fila.className = "fila-musica263";
      fila.appendChild(boton);
      contenido.insertBefore(fila, contenido.firstChild);
    }
    pinta();
  }

  return {
    /* Al cargar una página, ya pintada por el portal (lo llama el arranque que pone cambios/paisaje.py). */
    empieza: function () {
      if (p(".musica263") || !(window.AudioContext || window.webkitAudioContext)) return;
      que = $paisajeDe(_, delMapa(), R.get("en"), conTema(), recordada());
      if (!que) return;
      recuerda(que.tierra);
      ponElBoton();
      z.addEventListener("visibilitychange", function () { if (z.hidden) calla(); else suena(); });
      if (!encendida()) return;
      GESTOS.forEach(function (gesto) { z.addEventListener(gesto, suena, { once: true, passive: true }); });
      suena();
    }
  };
}
