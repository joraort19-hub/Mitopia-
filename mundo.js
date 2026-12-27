/* Lo que se ve del mundo de hoy: el aviso para todos, los días de premio doble, los destacados de la portada, los juegos
   cerrados y la pantalla de mantenimiento. Los datos son de MITOPIA_MUNDO (pref.js); este archivo solo se carga cuando
   hay algo que enseñar: lo pide pref.js, para que se pinte junto con la página, o en-linea.js cuando la noticia acaba de
   llegar. Se vuelve a pintar con cada respuesta del servidor. Fuente: herramientas/centro/recursos/mundo.js */
(function () {
  "use strict";
  var MUNDO = window.MITOPIA_MUNDO;
  if (!MUNDO || MUNDO.seEstaPintando) return;
  MUNDO.seEstaPintando = true;

  function crea(etiqueta, clase, texto) {
    var e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function pagina() { return document.body.dataset; }

  /* ---------- arriba de la página: el aviso para todos y el premio doble ---------- */
  var ICONO_DEL_TONO = { fiesta: "🎉 ", alerta: "⚠️ " };
  var PAGINAS_DEL_DOBLE = { portada: ["juegos", "ruedas"], juegos: ["juegos"], juego: ["juegos"], duelo: ["juegos"], rueda: ["ruedas"] };
  var DONDE_ES_DOBLE = { juegos: "en los juegos", ruedas: "en las ruedas" };

  /* una línea del cuadro de avisos; sin texto, la quita */
  function linea(cuadro, clase, texto) {
    var ya = cuadro.querySelector("." + clase);
    if (!texto) { if (ya) ya.remove(); return; }
    if (!ya) { ya = crea("span", clase); cuadro.insertBefore(ya, clase === "aviso-mundo" ? cuadro.firstChild : null); }
    if (ya.textContent !== texto) ya.textContent = texto;
  }
  function avisos() {
    var cuadro = document.getElementById("aviso-general"); if (!cuadro) return;
    var aviso = MUNDO.lee("aviso"), doble = MUNDO.lee("doble");
    var donde = doble ? (PAGINAS_DEL_DOBLE[pagina().pagina] || []).filter(function (d) { return doble[d]; }) : [];
    linea(cuadro, "aviso-mundo", aviso && aviso.texto && (ICONO_DEL_TONO[aviso.tono] || "📢 ") + String(aviso.texto).slice(0, 200));
    linea(cuadro, "aviso-doble", donde.length && "✨ ¡Premio doble " + donde.map(function (d) { return DONDE_ES_DOBLE[d]; }).join(" y ") + MUNDO.hastaCuando(doble.hasta) + "!");
    if (aviso) cuadro.dataset.tono = aviso.tono || "info"; else if (donde.length) cuadro.dataset.tono = "fiesta"; else delete cuadro.dataset.tono;
    cuadro.hidden = !cuadro.textContent.trim();
  }

  /* ---------- los destacados de la portada ---------- */
  var DATOS = window.MDAT || {};
  function tarjeta(que, cual) {
    var datos = window.MDAT || DATOS, x, t;
    if (que === "juego") { x = (datos.juegos || {})[cual.id]; t = x && ["juego-" + cual.id, "juegos/" + cual.id, x[0], "Juego en 3D"]; }
    if (que === "tierra") { x = (datos.tierras || {})[cual.id]; t = x && (cual.id === "isla" ? ["isla", "isla-480", x, "Una tierra por visitar"] : ["ciudad-" + cual.id, "ciudad-" + cual.id + "-480", x, "Una tierra por visitar"]); }
    if (que === "tienda") { x = (datos.tiendas || {})[cual.id]; t = x && [cual.id, "tenderos22/" + x[1] + "-retrato", x[0], "Una tienda por visitar"]; }
    if (!t) return null;
    var enlace = crea("a", "hoy-tarjeta"), dibujo = crea("img"), letras = crea("span");
    enlace.href = t[0] + ".html";
    dibujo.src = "img/" + t[1] + ".webp"; dibujo.width = 64; dibujo.height = 64; dibujo.alt = "";
    letras.appendChild(crea("b", null, t[2])); letras.appendChild(crea("small", null, cual.frase || t[3]));
    enlace.appendChild(dibujo); enlace.appendChild(letras);
    return enlace;
  }
  function destacados() {
    if (pagina().pagina !== "portada") return;
    var lugar = document.getElementById("destacados-hoy"), heraldo = document.getElementById("heraldo-tuyo"), hay = MUNDO.lee("destacados") || {};
    if (!lugar) {
      if (!heraldo) return;
      lugar = crea("div", "hoy-tarjetas"); lugar.id = "destacados-hoy"; heraldo.parentNode.insertBefore(lugar, heraldo);
    }
    var tarjetas = ["juego", "tierra", "tienda"].map(function (que) { return hay[que] && hay[que].id ? tarjeta(que, hay[que]) : null; }).filter(Boolean);
    lugar.textContent = "";
    if (tarjetas.length) lugar.appendChild(crea("h2", null, "Destacado en Mitopía"));
    tarjetas.forEach(function (t) { lugar.appendChild(t); });
    lugar.hidden = !tarjetas.length;
  }

  /* ---------- los juegos cerrados, en el Salón ---------- */
  function juegosCerrados() {
    if (pagina().pagina !== "juegos") return;
    Array.prototype.forEach.call(document.querySelectorAll('a.tarjeta[href^="juego-"]'), function (t) {
      var cerrado = MUNDO.cerrado("juego:" + t.getAttribute("href").replace(/^juego-|\.html.*$/g, "")), letrero = t.querySelector(".cerrado-hoy");
      t.classList.toggle("cerrada-hoy", cerrado);
      if (cerrado && !letrero) t.querySelector(".marco-obj").appendChild(crea("span", "cerrado-hoy", "Cerrado por ahora"));
      if (!cerrado && letrero) letrero.remove();
    });
  }

  /* ---------- mantenimiento ----------
     Tapa la página a todos menos a la administración. A quien está en plena partida no se la corta: se tapa al salir del
     juego. La partida de cada quien se sigue guardando debajo, y en cuanto JROV termina la página vuelve sola. */
  var GRACIAS_POR_ESPERAR = "Estamos arreglando cosas para que todo quede mejor.";
  function mantenimiento() {
    var m = MUNDO.mantenimiento(), manta = document.getElementById("mantenimiento"), jugando = document.querySelector("#applet iframe, .ts-mesa");   /* un juego del Salón o un duelo de tesoros */
    if (!m || jugando && !manta) { if (manta) { manta.remove(); tapa(false); } return; }
    if (!manta) {
      manta = crea("div", "manta-mundo"); manta.id = "mantenimiento";
      manta.setAttribute("role", "dialog"); manta.setAttribute("aria-modal", "true"); manta.setAttribute("aria-labelledby", "mantenimiento-t");
      var tarjeta = crea("div", "manta-tarjeta"), don = crea("img"), titulo = crea("h1", null, "Mitopía vuelve en un ratito"), puerta = crea("a", "manta-puerta", "Administración");
      don.src = "img/tenderos22/arbol-retrato.webp"; don.alt = "Don Sabio"; don.width = 120; don.height = 120;
      titulo.id = "mantenimiento-t"; titulo.tabIndex = -1; puerta.href = "entrar.html";
      [don, titulo, crea("p", "manta-mensaje"), crea("p", "manta-hora"), crea("p", "manta-nota", "Tu partida está guardada. Esta página se abre sola cuando terminemos."), puerta]
        .forEach(function (x) { tarjeta.appendChild(x); });
      manta.appendChild(tarjeta); document.body.appendChild(manta); tapa(true); titulo.focus();
    }
    manta.querySelector(".manta-mensaje").textContent = m.mensaje || GRACIAS_POR_ESPERAR;
    manta.querySelector(".manta-hora").textContent = m.hasta ? "Cerrado" + MUNDO.hastaCuando(m.hasta) + ", más o menos." : "";
  }
  function tapa(si) {
    document.documentElement.classList.toggle("en-mantenimiento", si);
    Array.prototype.forEach.call(document.body.children, function (x) { if (x.id !== "mantenimiento") x.inert = si; });
  }

  function pinta() { mantenimiento(); avisos(); destacados(); juegosCerrados(); }
  addEventListener("mitopia-mundo", pinta);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pinta); else pinta();
})();
