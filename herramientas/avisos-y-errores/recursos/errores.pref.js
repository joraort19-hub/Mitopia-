/* Esperas y fallas con salida: cuando algo tarda o falla, un dibujo dice qué pasa y hay por dónde seguir («Reintentar»
   o «Volver al mapa»). Va en pref.js porque tiene que funcionar aunque el resto de la página no haya llegado.

   window.MITOPIA_ESTADO:
     pon(lugar, cual, opciones)       pinta un estado dentro de `lugar` y devuelve su tarjeta
     fallo(lugar, error, opciones)    el de una falla: si lo que falló fue la conexión, es el de «Se fue la señal»
     faltaCuenta(lugar, para)         el de una página que pide cuenta: «Entra … para cuidar tu jardín»
     sinMundo(lugar, opciones)        por qué no hay Mundo en línea: falta tu cuenta, falta conectarla o no hay señal
     dicho(error)                     un error en palabras para quien juega
     enLaPagina()                     el hueco de la página donde va el estado de toda ella
   `opciones`: titulo y texto (en vez de los del estado), chica (dentro de un recuadro: sin «Volver al mapa»),
   salidas ([{ texto, va }] en vez de las del estado) y alReintentar (qué hace «Reintentar»; si no se dice, vuelve a
   abrir la página). Los dibujos: herramientas/ilustraciones (paso dibujos) y herramientas/avisos-y-errores/dibujos.
   Fuente: herramientas/avisos-y-errores/recursos/errores.pref.js */
window.MITOPIA_ESTADO = (function () {
  var raiz = document.documentElement;
  var LA_PAGINA_SE_VE = 3200, TARDA_DE_MAS = 8000;      /* milisegundos */
  var REINTENTAR = { texto: "Reintentar" };
  var EN_EL_MAPA = MITOPIA_HOJA.archivo === "mapa.html";
  var AL_MAPA = EN_EL_MAPA ? { texto: "Ir al inicio", va: "index.html" } : { texto: "Volver al mapa", va: "mapa.html" };
  var SIN_RED = "No se pudo conectar. Revisa tu internet y vuelve a intentarlo.";
  var ESTADOS = {
    espera: {
      titulo: "Un momento…", texto: "Ya casi está.", siTarda: "Está tardando más de lo normal.",
      dibujo: "Un reloj de arena dorado con estrellas que dan vueltas", salidas: [REINTENTAR, AL_MAPA]
    },
    falla: {
      titulo: "Algo se atoró aquí", texto: "Vuelve a intentarlo. Lo que ya tenías guardado sigue en su lugar.",
      dibujo: "Rulito mira dos engranes trabados por una hoja", salidas: [REINTENTAR, AL_MAPA]
    },
    "sin-senal": {
      titulo: "Se fue la señal", texto: "Revisa tu conexión a internet y vuelve a intentarlo. Lo que ya tenías guardado sigue en su lugar.",
      dibujo: "Un farol dormido entre cojines, con el cable desconectado", salidas: [REINTENTAR, AL_MAPA]
    },
    cuenta: {
      titulo: "Aquí hace falta tu cuenta", texto: "Entra con tu nombre y contraseña y vuelves a este mismo lugar.",
      dibujo: "Mono saluda junto a la llave de Mitopía", salidas: [{ texto: "Entrar o crear cuenta", va: "entrar.html?volver=" + encodeURIComponent(MITOPIA_HOJA.direccion) }, AL_MAPA]
    }
  };

  function hazlo(etiqueta, clase, texto) {
    var elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto) elemento.textContent = texto;
    return elemento;
  }

  /* ---------- la tarjeta ---------- */

  function dibujo(cual, que) {
    var imagen = hazlo("img", "te-dibujo");
    imagen.width = 320;
    imagen.height = 240;
    imagen.alt = que;
    imagen.addEventListener("error", function () { imagen.remove(); });      /* sin señal y sin copia guardada: queda el texto */
    imagen.src = "img/estados/" + cual + ".webp";
    return imagen;
  }

  /* «Reintentar» sin señal no vuelve a abrir la página: el navegador la cambiaría por su propio aviso de error. */
  function reintenta(tarjeta, boton, alReintentar) {
    if (alReintentar) {
      if (window.MitopiaNube && window.MitopiaNube.reconecta) window.MitopiaNube.reconecta();
      alReintentar();
      return;
    }
    if (navigator.onLine === false) {
      tarjeta.querySelector(".te-texto").textContent = "Todavía no hay señal. En cuanto vuelva, inténtalo otra vez.";
      return;
    }
    boton.disabled = true;
    boton.textContent = "Reintentando…";
    location.reload();
  }

  function salida(tarjeta, cual, alReintentar) {
    var elemento;
    if (cual.va) {
      elemento = hazlo("a", "btn azul", cual.texto);
      elemento.href = cual.va;
    } else {
      elemento = hazlo("button", "btn verde-b te-reintenta", cual.texto);
      elemento.type = "button";
      elemento.addEventListener("click", function () { reintenta(tarjeta, elemento, alReintentar); });
    }
    return elemento;
  }

  /* Una espera que se alarga lo dice y enseña por dónde salir. */
  function siTarda(tarjeta, texto) {
    setTimeout(function () {
      if (!tarjeta.isConnected) return;
      tarjeta.classList.add("te-tarda");
      tarjeta.querySelector(".te-texto").textContent = texto;
    }, TARDA_DE_MAS);
  }

  function pon(lugar, cual, opciones) {
    var estado = ESTADOS[cual], pide = opciones || {};
    var tarjeta = hazlo("div", "tarjeta-estado te-" + cual + (pide.chica ? " te-chica" : ""));
    var dice = hazlo("div", "te-dice"), salidas = hazlo("p", "te-salidas"), caminos = pide.salidas || estado.salidas;
    tarjeta.setAttribute("role", cual === "espera" ? "status" : "alert");
    dice.appendChild(hazlo("p", "te-titulo", pide.titulo || estado.titulo));
    dice.appendChild(hazlo("p", "te-texto", pide.texto || estado.texto));
    caminos.forEach(function (camino) {
      if (!pide.chica || camino !== AL_MAPA) salidas.appendChild(salida(tarjeta, camino, pide.alReintentar));
    });
    dice.appendChild(salidas);
    tarjeta.appendChild(dibujo(cual, estado.dibujo));
    tarjeta.appendChild(dice);
    lugar.textContent = "";
    lugar.appendChild(tarjeta);
    if (estado.siTarda) siTarda(tarjeta, estado.siTarda);
    return tarjeta;
  }

  /* ---------- qué pasó ---------- */

  function mensajeDe(error) { return typeof error === "string" ? error : String(error && error.message || ""); }

  function esDeLaRed(error) {
    var mensaje = mensajeDe(error);
    return navigator.onLine === false || mensaje === SIN_RED || /failed to fetch|networkerror|load failed|fetch failed|network request|^biblioteca$/i.test(mensaje);
  }

  /* Los avisos del servidor ya vienen escritos para quien juega; los de sus tripas, en inglés, no se enseñan. */
  function dicho(error) {
    var mensaje = mensajeDe(error);
    if (esDeLaRed(error)) return SIN_RED;
    return !mensaje || /\b(JWT|permission denied|schema cache|violates|constraint|timeout|does not exist|undefined|null value|cannot read|is not a)\b/i.test(mensaje)
      ? "El servidor no pudo contestar. Inténtalo otra vez en un momento." : mensaje;
  }

  function con(opciones, mas) { return Object.assign({}, mas, opciones); }

  function fallo(lugar, error, opciones) {
    return esDeLaRed(error) ? pon(lugar, "sin-senal", opciones) : pon(lugar, "falla", con(opciones, { texto: dicho(error) }));
  }

  /* `para` completa la frase «Entra con tu nombre y contraseña para…». */
  function faltaCuenta(lugar, para, opciones) {
    return pon(lugar, "cuenta", para ? con(opciones, { texto: "Entra con tu nombre y contraseña para " + para + "." }) : opciones);
  }

  function hayCuenta() {
    try { return !!localStorage.getItem("mitopia_sesion"); } catch (e) { return false; }
  }

  function sinMundo(lugar, opciones) {
    var nube = window.MitopiaNube, como = nube && nube.activo ? nube.estado() : null, para = opciones && opciones.para;
    if (!hayCuenta()) return faltaCuenta(lugar, para, opciones);
    if (nube && !nube.activo) return pon(lugar, "falla", con(opciones, { titulo: "El Mundo en línea está apagado", texto: "Esto se juega con otras personas y en este momento no está disponible." }));
    if (como && como.estado === "sin-cuenta") return faltaCuenta(lugar, para, opciones);
    if (como && como.estado === "falta-clave") {
      return pon(lugar, "cuenta", con(opciones, {
        titulo: "Conecta tu cuenta", texto: como.detalle || "Escribe una vez tu contraseña en Mundo en línea y vuelve aquí.",
        salidas: [{ texto: "Conectar mi cuenta", va: "plaza.html?hoja=jugadores" }, AL_MAPA]
      }));
    }
    if (como && como.estado === "error" && como.detalle) return fallo(lugar, como.detalle, opciones);
    return pon(lugar, "sin-senal", opciones);
  }

  /* ---------- toda la página ---------- */

  /* El hueco que la página guarda para lo que se dibuja solo; si no tiene, uno nuevo bajo su título. */
  function enLaPagina() {
    var contenido = document.getElementById("contenido"), hueco = document.querySelector("#contenido [data-espera]");
    if (hueco || !contenido) return hueco;
    var titulo = contenido.querySelector(".titulo-pag");
    hueco = hazlo("div");
    hueco.setAttribute("data-espera", "");
    hueco.setAttribute("data-puesto", "");      /* no venía en la página: se quita cuando ya no hace falta */
    contenido.insertBefore(hueco, titulo ? titulo.nextSibling : contenido.firstChild);
    return hueco;
  }

  /* La hoja de estilo del portal deja esta seña (errores.css). */
  function llegoLaHoja() { return getComputedStyle(raiz).getPropertyValue("--llego-la-hoja").trim() === "si"; }

  function seVe() { raiz.classList.remove("cargando245", "en-espera"); }

  function noLlego(hueco) {
    pon(hueco, navigator.onLine === false ? "sin-senal" : "falla", { texto: "Una parte de esta página no llegó. Vuelve a intentarlo: lo que ya tenías guardado sigue en su lugar." });
  }

  /* Un guion que solo usa esta página (codice.js) no llegó: si el lugar que él dibuja quedó vacío, ahí se dice. */
  var faltoUnGuion = false;
  addEventListener("error", function (e) {
    if (e.target.tagName === "SCRIPT" && e.target.parentNode === document.body) faltoUnGuion = true;
  }, true);

  function loQueQuedoVacio() {
    return [].filter.call(document.querySelectorAll('#contenido [id$="-dyn"]'), function (hueco) { return !hueco.firstChild; })[0];
  }

  /* Los guiones y la hoja ya llegaron o ya fallaron: el portal dibuja, o se dice qué pasó. */
  function alTerminarDeLlegar() {
    if (window.MITOPIA_CLASICA && llegoLaHoja()) {
      [].forEach.call(document.querySelectorAll("#contenido [data-espera]"), function (hueco) {
        if (hueco.hasAttribute("data-puesto")) {
          if (hueco.querySelector(".te-espera")) hueco.remove();      /* lo que falló al dibujarse se queda */
        } else if (!hueco.firstChild) {
          pon(hueco, hueco.getAttribute("data-espera") || "espera");
        }
      });
      var vacio = faltoUnGuion && loQueQuedoVacio();
      if (vacio) noLlego(vacio);
      return;
    }
    var hueco = enLaPagina();
    if (hueco) noLlego(hueco);
    seVe();
  }

  /* El contenido espera invisible hasta que el portal lo dibuja: así no brinca. Si a los 3.2 s el portal no ha llegado se ve solo la
     tarjeta de espera, y a los 8, la página como esté. */
  raiz.classList.add("cargando245");
  setTimeout(function () {
    var hueco = window.MITOPIA_CLASICA ? null : enLaPagina();
    if (!hueco) { seVe(); return; }
    if (!hueco.firstChild) pon(hueco, "espera");
    raiz.classList.add("en-espera");
  }, LA_PAGINA_SE_VE);
  setTimeout(seVe, TARDA_DE_MAS);
  document.addEventListener("DOMContentLoaded", function () { setTimeout(alTerminarDeLlegar, 0); });      /* después de que el portal dibuje */

  /* Al volver la señal, lo que se quedó sin ella se intenta otra vez solo. */
  addEventListener("online", function () {
    [].forEach.call(document.querySelectorAll(".te-sin-senal .te-reintenta"), function (boton) { boton.click(); });
  });

  return { pon: pon, fallo: fallo, faltaCuenta: faltaCuenta, sinMundo: sinMundo, dicho: dicho, enLaPagina: enLaPagina };
})();
