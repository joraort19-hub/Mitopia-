/* El Heraldo que escribe JROV desde el Centro de mando: sus noticias entre las demás (portada y noticias.html) y, en
   noticias.html, la encuesta abierta y el buzón de recados. No hay texto libre: se vota y se elige de listas fijas.
   Lo último que llegó queda en el dispositivo y se pinta junto con la página; si el servidor trae algo distinto, se
   cambia. Sin conexión, o si nunca ha llegado nada, la página queda como estaba.
   Fuente: herramientas/centro/recursos/heraldo.js */
(function () {
  "use strict";
  var EN_LA_PORTADA = 2, EN_EL_ARCHIVO = 20, CLAVE = "mitopia_heraldo";
  var portada = document.body.dataset.pagina === "portada", CRONISTAS = (window.MDAT || {}).cronistas || {};

  function crea(etiqueta, clase, texto) {
    var e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function parrafos(texto) { return String(texto || "").split(/\n\s*\n|\n/).map(function (p) { return p.trim(); }).filter(Boolean); }

  function enMexico(cuando) { return new Date(cuando).toLocaleString("sv-SE", { timeZone: "America/Mexico_City" }).slice(0, 16); }      /* 2026-12-27 09:30 */

  /* ---------- noticias ---------- */
  function noticia(n) {
    var quien = CRONISTAS[n.cara] || CRONISTAS.jrov || ["JROV", "icon-192.png"], cuando = enMexico(n.creado);
    var a = crea("article", "noticia tema-isla del-centro"), cab = crea("div", "noticia-cab"), cara = crea("img"), titulos = crea("div"), pie = crea("small"), cuerpo = crea("div", "noticia-cuerpo");
    a.id = "h" + n.id;
    cara.src = quien[1]; cara.alt = ""; cara.width = 50; cara.height = 50;
    pie.appendChild(document.createTextNode("Publicado por ")); pie.appendChild(crea("b", null, quien[0]));
    pie.appendChild(document.createTextNode(" el " + MITOPIA_VOZ.diaYHora(cuando)));
    titulos.appendChild(crea("h3", null, n.titulo)); titulos.appendChild(pie);
    cab.appendChild(cara); cab.appendChild(titulos); a.appendChild(cab);
    if (n.entrada) { var entrada = crea("div", "verde"); entrada.appendChild(crea("b", null, n.entrada)); cuerpo.appendChild(entrada); }
    parrafos(n.cuerpo).forEach(function (p) { cuerpo.appendChild(crea("p", null, p)); });
    if (/^[a-z0-9_-]+\.html([?#][a-z0-9_=&-]*)?$/.test(n.enlace || "")) {
      var fila = crea("p"), ir = crea("a", "btn verde-b", "Ir a verlo"); ir.href = n.enlace; fila.appendChild(ir); cuerpo.appendChild(fila);
    }
    a.appendChild(cuerpo);
    return a;
  }
  /* Cada noticia va antes de la primera del sitio que no sea más nueva; en noticias.html, si todas lo son, va al final. La
     portada enseña siempre las mismas: por cada noticia de JROV que entra, sale la más vieja. */
  function pon(noticias) {
    Array.prototype.forEach.call(document.querySelectorAll("main .del-centro"), function (x) { x.remove(); });
    var delSitio = Array.prototype.filter.call(document.querySelectorAll("main article.noticia"), function (x) { return x.querySelector("time[data-fecha]"); });
    if (!delSitio.length) return;
    var caben = portada ? Math.min(EN_LA_PORTADA, noticias.length) : noticias.length, ultima = delSitio[delSitio.length - 1];
    noticias.slice(0, caben).forEach(function (n) {
      var suDia = enMexico(n.creado).slice(0, 10), siguiente = delSitio.filter(function (x) { return x.querySelector("time").dataset.fecha <= suDia; })[0];
      if (siguiente) siguiente.before(noticia(n));
      else if (!portada) { ultima.after(noticia(n)); ultima = ultima.nextElementSibling; }      /* las más viejas, en su orden */
    });
    if (portada) delSitio.forEach(function (x, i) { x.hidden = i >= delSitio.length - document.querySelectorAll("main .del-centro").length; });
  }

  /* ---------- la encuesta y el buzón (noticias.html) ----------
     `llama` hace la consulta con la cuenta de quien juega. Sin ella: `null` es que no tiene cuenta y `undefined`, que
     todavía se está conectando (se pinta lo mismo, con el botón apagado). */
  var RECADOS = [["gusta", "💛 Me gusta"], ["mejora", "🛠️ Se puede mejorar"], ["falla", "🐞 Algo falla"]];
  var TEMAS = [["juegos", "Los juegos"], ["tierras", "Las tierras"], ["mitpets", "Los Mitpets"], ["plaza", "La Plaza"], ["tiendas", "Las tiendas"], ["clubes", "Los clubes"], ["mapa", "El mapa"], ["celular", "Cómo se ve en el celular"], ["carta", "La Carta de Mitopía"]];
  function pideCuenta(dentro, para) {
    var p = crea("p", null, "Entra con tu cuenta " + para + ". "), a = crea("a", null, "Entrar"); a.href = "entrar.html"; p.appendChild(a); dentro.appendChild(p);
  }
  function encuesta(e, llama) {
    var c = crea("div", "caja"), dentro = crea("div", "in"); c.id = "encuesta";
    c.appendChild(crea("h2", null, "La encuesta de Mitopía")); c.appendChild(dentro);
    dentro.appendChild(crea("p", "encuesta-pregunta", e.pregunta));
    if (e.votos) { resultados(dentro, e); return c; }
    if (llama === null) { e.opciones.forEach(function (o) { dentro.appendChild(crea("p", "encuesta-opcion", o)); }); pideCuenta(dentro, "para votar"); return c; }
    var f = crea("form"), grupo = crea("fieldset"), msg = crea("p", "nota"), votar = crea("button", "btn verde-b", "Votar");
    msg.setAttribute("role", "status"); votar.disabled = !llama;
    grupo.appendChild(crea("legend", "vh", e.pregunta));
    e.opciones.forEach(function (o, i) {
      var l = crea("label", "encuesta-opcion"), r = crea("input"); r.type = "radio"; r.name = "opcion"; r.value = i; r.required = true;
      l.appendChild(r); l.appendChild(document.createTextNode(" " + o)); grupo.appendChild(l);
    });
    f.appendChild(grupo); f.appendChild(votar); f.appendChild(msg);
    f.addEventListener("submit", function (ev) {
      ev.preventDefault(); votar.disabled = true;
      llama("encuesta_votar", { p_id: e.id, p_opcion: +f.elements.opcion.value }).then(function (queda) {
        guarda("encuesta", queda); f.remove(); resultados(dentro, queda);
      }).catch(function (x) { votar.disabled = false; msg.textContent = x.message; });
    });
    dentro.appendChild(f);
    return c;
  }
  function resultados(dentro, e) {
    var total = e.votos.reduce(function (a, b) { return a + b; }, 0) || 1, ul = crea("ul", "encuesta-resultado");
    e.opciones.forEach(function (o, i) {
      var parte = Math.round(e.votos[i] / total * 100), li = crea("li"), barra = crea("i"); barra.style.width = parte + "%";
      li.appendChild(crea("span", null, o + (i === e.mi_voto ? " (tu voto)" : ""))); li.appendChild(crea("b", null, parte + " %")); li.appendChild(barra); ul.appendChild(li);
    });
    dentro.appendChild(ul); dentro.appendChild(crea("p", "nota", "¡Gracias por votar! Así va la encuesta."));
  }
  function buzon(llama) {
    var dentro = document.getElementById("buzon-dyn"); dentro.textContent = "";
    if (!llama) { pideCuenta(dentro, "para dejar un recado"); return; }
    var f = crea("form", "fila"), msg = crea("p", "nota"), manda = crea("button", "btn verde-b", "Dejar recado"); msg.setAttribute("role", "status");
    function lista(nombre, etiqueta, opciones) {
      var s = crea("select"); s.name = nombre; s.setAttribute("aria-label", etiqueta);
      opciones.forEach(function (o) { var x = crea("option", null, o[1]); x.value = o[0]; s.appendChild(x); }); f.appendChild(s);
    }
    lista("tipo", "Tu recado", RECADOS); lista("tema", "Sobre qué", TEMAS.filter(function (t) { return !MITOPIA_MUNDO.cerrado(t[0]); })); f.appendChild(manda);
    f.addEventListener("submit", function (ev) {
      ev.preventDefault(); manda.disabled = true;
      llama("buzon_enviar", { p_tipo: f.elements.tipo.value, p_tema: f.elements.tema.value })
        .then(function () { msg.textContent = "¡Gracias! Tu recado ya está en el buzón."; }).catch(function (x) { msg.textContent = x.message; }).then(function () { manda.disabled = false; });
    });
    dentro.appendChild(f); dentro.appendChild(msg);
  }
  function ponLaEncuesta(abierta, llama) {
    var lugar = document.getElementById("heraldo-participa"), antes = document.getElementById("encuesta");
    if (antes) antes.remove();
    if (abierta) lugar.insertBefore(encuesta(abierta, llama), lugar.firstChild);
  }

  /* ---------- lo guardado primero, lo del servidor después ---------- */
  var guardado = {}; try { guardado = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { /* nada guardado */ }
  function guarda(que, valor) { guardado[que] = valor; try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (e) { /* sin espacio */ } }
  if (guardado.noticias) pon(guardado.noticias);
  if (!portada && guardado.encuesta) ponLaEncuesta(guardado.encuesta);
  addEventListener("mitopia-mundo", function () {
    var nube = window.MitopiaNube;
    nube.consulta("heraldo_noticias", { p_cuantas: EN_EL_ARCHIVO }).then(function (noticias) {
      if (JSON.stringify(noticias) === JSON.stringify(guardado.noticias)) return;
      guarda("noticias", noticias); pon(noticias);
    }).catch(function () { /* sin conexión se queda lo guardado */ });
    if (portada) return;
    nube.listo().then(function (sesion) {
      var llama = sesion && sesion.cliente ? function (funcion, datos) { return sesion.cliente.rpc(funcion, datos || {}).then(function (r) { if (r.error) throw r.error; return r.data; }); } : null;
      buzon(llama);
      return (llama || nube.consulta)("encuesta_vigente", {}).then(function (abierta) { guarda("encuesta", abierta); ponLaEncuesta(abierta, llama); });
    }).catch(function () { /* sin conexión se queda lo guardado */ });
  }, { once: true });
})();
