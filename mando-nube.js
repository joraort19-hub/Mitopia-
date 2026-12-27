/* Mitopía · Centro de mando de JROV (v22.4)
   Todo lo que toca el Mundo en línea pasa por funciones del servidor (adm_*) que revisan
   es_admin(): aunque alguien copiara esta página, el servidor no le obedece. */
(function () {
  "use strict";
  /* el portal dibuja la página al terminar de cargar; el panel en línea se arma justo después */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(arranca, 0); }); else setTimeout(arranca, 0);
  function arranca() {
  var raiz = document.getElementById("mando-dyn");
  if (!raiz || !window.MITOPIA_CLASICA || !MITOPIA_CLASICA.llave || !MITOPIA_CLASICA.llave()) return;
  var D = window.MDAT || {}, C = null, cache = {};

  /* ---------- utilidades ---------- */
  function h(tag, at, hijos) {
    var e = document.createElement(tag);
    if (at) Object.keys(at).forEach(function (k) {
      var v = at[k]; if (v == null || v === false) return;
      if (k === "class") e.className = v; else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? "" : v);
    });
    (hijos || []).forEach(function (x) { if (x != null && x !== false) e.appendChild(typeof x === "string" || typeof x === "number" ? document.createTextNode(String(x)) : x); });
    return e;
  }
  function num(n) { return Number(n || 0).toLocaleString("es-MX"); }
  function cuando(t) {
    if (!t) return "—"; var s = (Date.now() - new Date(t).getTime()) / 1000;
    if (s < 90) return "ahora"; if (s < 3600) return "hace " + Math.round(s / 60) + " min"; if (s < 86400) return "hace " + Math.round(s / 3600) + " h";
    if (s < 86400 * 30) return "hace " + Math.round(s / 86400) + (Math.round(s / 86400) === 1 ? " día" : " días");
    return new Date(t).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });
  }
  function fecha(t) { return t ? new Date(t).toLocaleString("es-MX", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "—"; }
  function nombreObj(t, k) { var x = t === "acc" ? (D.acc || {})[k] : t === "pin" ? (D.pin || {})[k] : (D.com || {})[k]; return x ? x[0] : k; }
  function nombreJuego(j) { var a = document.querySelector('a[href="juego-' + j + '.html"]'); return a ? a.textContent.trim() : j; }
  function aviso(t, mal) { var a = document.getElementById("aviso"); if (!a) return; a.textContent = t; a.hidden = false; a.classList.toggle("mal", !!mal); a.scrollIntoView({ block: "nearest" }); clearTimeout(aviso.t); aviso.t = setTimeout(function () { a.hidden = true; }, 6000); }
  function rpc(n, args) {
    return C.rpc(n, args || {}).then(function (r) {
      if (r.error) { var m = r.error.message || "Error del servidor"; if (/Solo la administración|42501/.test(m)) m = "El servidor dice que esta sesión ya no es de administración. Vuelve a entrar como JROV."; throw new Error(m); }
      return r.data;
    });
  }
  /* después de cambiar algo que vale para todos: esta página lo pregunta ya, las demás en menos de un minuto */
  function avisaAlMundo() { cargado.resumen = 0; if (window.MitopiaNube && MitopiaNube.mundo) MitopiaNube.mundo(true); }
  function cargando(el) { el.innerHTML = ""; el.appendChild(h("p", { class: "mn-cargando", text: "Cargando…" })); }
  function fallo(el, e) { el.innerHTML = ""; el.appendChild(h("p", { class: "mn-error", text: "No se pudo cargar: " + (e && e.message || e) })); }
  function caja(titulo, extra) { var cuerpo = h("div", { class: "in" }); var c = h("div", { class: "caja" + (extra ? " " + extra : "") }, [h("h2", { text: titulo }), cuerpo]); c.cuerpo = cuerpo; return c; }
  function boton(txt, cls, fn) { return h("button", { type: "button", class: "btn chico " + (cls || ""), text: txt, onclick: fn }); }
  function retrato(pet, tam) {
    var im = h("img", { class: "mn-retrato", alt: "", width: tam || 40, height: tam || 40, loading: "lazy" });
    try { if (pet && window.MitopiaNube) MitopiaNube.retrato(pet, im); } catch (e) {}
    return im;
  }

  /* ---------- estructura: pestañas ---------- */
  var local = h("section", { class: "mn-panel", id: "pm-local", role: "tabpanel", "aria-labelledby": "pt-local", hidden: true });
  while (raiz.firstChild) local.appendChild(raiz.firstChild);
  var PEST = [["resumen", "🌍", "Resumen"], ["jugadores", "👥", "Jugadores"], ["moderacion", "🛡️", "Moderación"], ["avisos", "📣", "Avisos y premios"], ["local", "📱", "Este dispositivo"]];
  var APARTE = window.MITOPIA_PANELES || [];
  APARTE.forEach(function (p) { PEST.splice(-1, 0, [p.id, p.icono, p.titulo]); });
  var paneles = {}, botones = {};
  var barra = h("div", { class: "mn-estado" }, [h("span", { class: "mn-punto medio", "aria-hidden": "true" }), h("span", { class: "mn-estado-t", text: "Verificando tu sesión con el servidor…" }),
    h("a", { class: "btn chico gris", href: "ajustes.html?accion=salir", text: "Salir" })]);
  var nav = h("div", { class: "mn-pestanas", role: "tablist", "aria-label": "Secciones del Centro de mando" });
  PEST.forEach(function (p, i) {
    var b = h("button", { type: "button", role: "tab", id: "pt-" + p[0], "aria-controls": "pm-" + p[0], "aria-selected": "false", tabindex: "-1" }, [h("span", { "aria-hidden": "true", text: p[1] }), " " + p[2], h("b", { class: "mn-cuenta", hidden: true })]);
    b.addEventListener("click", function () { abre(p[0], true); });
    b.addEventListener("keydown", function (e) {
      var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
      e.preventDefault(); var n = PEST[(i + d + PEST.length) % PEST.length][0]; abre(n, true); botones[n].focus();
    });
    botones[p[0]] = b; nav.appendChild(b);
    paneles[p[0]] = p[0] === "local" ? local : h("section", { class: "mn-panel", id: "pm-" + p[0], role: "tabpanel", "aria-labelledby": "pt-" + p[0], hidden: true });
  });
  raiz.appendChild(barra); raiz.appendChild(nav);
  PEST.forEach(function (p) { raiz.appendChild(paneles[p[0]]); });
  var cargado = {};
  function abre(n, guarda) {
    PEST.forEach(function (p) { var si = p[0] === n; paneles[p[0]].hidden = !si; botones[p[0]].setAttribute("aria-selected", si ? "true" : "false"); botones[p[0]].tabIndex = si ? 0 : -1; });
    if (guarda) { try { sessionStorage.setItem("mitopia_mando_pest", n); history.replaceState(null, "", "#" + n); } catch (e) {} }
    if (n !== "local" && C && !cargado[n]) { cargado[n] = 1; CARGA[n](); }
  }
  function marca(n, k) { var b = botones[n] && botones[n].querySelector(".mn-cuenta"); if (!b) return; b.hidden = !k; b.textContent = k > 99 ? "99+" : String(k); }
  var inicial = (location.hash || "").slice(1); if (!paneles[inicial]) inicial = sessionStorage.getItem("mitopia_mando_pest") || "resumen"; if (!paneles[inicial]) inicial = "resumen";
  abre(inicial === "local" ? "local" : inicial, false);
  addEventListener("hashchange", function () { var cual = location.hash.slice(1); if (paneles[cual]) { cargado[cual] = 0; abre(cual, true); } });

  /* ---------- Resumen ---------- */
  function cargaResumen() {
    var P = paneles.resumen; cargando(P);
    rpc("adm_resumen").then(function (r) {
      P.innerHTML = ""; cache.resumen = r;
      marca("moderacion", (r.alertas | 0) + (r.reportes | 0));
      var T = [
        ["En línea ahora", r.ahora, "visto en los últimos 10 min", "si"], ["Activos hoy", r.hoy, "últimas 24 horas"], ["Activos en la semana", r.semana, "últimos 7 días"],
        ["Jugadores", r.jugadores, num(r.nuevos_hoy) + " nuevos hoy"], ["Mitopuntos en la nube", r.mitopuntos, num(r.partidas) + " partidas guardadas"],
        ["Gran Tablero hoy", (r.tablero || {}).partidas, num((r.tablero || {}).mitopuntos) + " MP en cofres"], ["Regalos hoy", r.regalos_hoy, num(r.mensajes_hoy) + " mensajes en muros"],
        ["Récords mundiales", r.records, "en todos los juegos"],
        ["Alertas por revisar", r.alertas, "saltos raros y récords imposibles", r.alertas ? "ojo" : ""], ["Reportes por atender", r.reportes, "de otros jugadores", r.reportes ? "ojo" : ""],
        ["Cuentas en pausa", r.suspendidos, "no pueden escribir"], ["Premios sin recibir", r.premios, "esperando a su jugador"]];
      var g = h("div", { class: "mn-tiles" });
      T.forEach(function (t) { g.appendChild(h("div", { class: "mn-tile" + (t[3] ? " " + t[3] : "") }, [h("small", { text: t[0] }), h("b", { text: num(t[1]) }), h("span", { text: t[2] })])); });
      P.appendChild(lineaDeSalud()); P.appendChild(g);
      if (r.aviso && r.aviso.texto) P.appendChild(h("p", { class: "mn-aviso-actual tono-" + (r.aviso.tono || "info") }, [h("b", { text: "Aviso publicado: " }), r.aviso.texto]));
      var lt = h("p", { class: "mn-aviso-actual mn-tema-actual", hidden: true }); P.appendChild(lt);
      rpc("tema_vigente").then(function (t) { if (!t || !t.piel) return; lt.hidden = false; lt.appendChild(h("b", { text: "Tema para todos: " })); lt.appendChild(document.createTextNode(textoTema(t))); }).catch(function () {});
      var ls = h("p", { class: "mn-aviso-actual tono-alerta", hidden: true }); P.appendChild(ls);
      rpc("silencio_vigente").then(function (s) { if (!s) return; ls.hidden = false; ls.appendChild(h("b", { text: "🔇 Mitopía está en silencio: " })); ls.appendChild(document.createTextNode(textoSilencio(s))); }).catch(function () {});
      var dos = h("div", { class: "dos" });
      /* jugadores nuevos por día: una serie, barras finas, valor al pasar el dedo o el ratón, y tabla para lectores de pantalla */
      var cs = caja("Jugadores nuevos, últimos 14 días"), serie = r.serie || [], max = Math.max(1, Math.max.apply(null, serie.map(function (x) { return x.nuevos | 0; })));
      var graf = h("div", { class: "mn-barras", role: "img", "aria-label": "Jugadores nuevos por día: " + serie.map(function (x) { return x.nuevos; }).join(", ") });
      serie.forEach(function (x, i) {
        var d = new Date(x.dia + "T12:00:00"), et = d.toLocaleDateString("es-MX", { weekday: "short", day: "numeric" });
        var col = h("div", { class: "mn-barra", tabindex: "0", "data-tip": et + ": " + x.nuevos + (x.nuevos === 1 ? " jugador nuevo" : " jugadores nuevos") }, [
          h("i", { style: "--v:" + Math.round((x.nuevos | 0) / max * 100) }), h("small", { text: i % 2 === serie.length % 2 ? "" : String(d.getDate()) })]);
        graf.appendChild(col);
      });
      cs.cuerpo.appendChild(h("p", { class: "mn-eje", text: "máximo: " + max + " por día" })); cs.cuerpo.appendChild(graf);
      var tb = h("table", { class: "tabla mn-oculta" }, [h("tr", null, [h("th", { text: "Día" }), h("th", { text: "Nuevos" })])]);
      serie.forEach(function (x) { tb.appendChild(h("tr", null, [h("td", { text: x.dia }), h("td", { text: String(x.nuevos) })])); });
      cs.cuerpo.appendChild(h("details", { class: "mn-tabla-datos" }, [h("summary", { text: "Ver como tabla" }), tb]));
      dos.appendChild(cs);
      var cj = caja("Juegos con más récords");
      if ((r.juegos || []).length) {
        var t2 = h("table", { class: "tabla" }, [h("tr", null, [h("th", { text: "Juego" }), h("th", { text: "Jugadores" }), h("th", { text: "Mejor puntaje" })])]);
        r.juegos.forEach(function (j) { t2.appendChild(h("tr", null, [h("td", { text: nombreJuego(j.juego) }), h("td", { class: "n", text: num(j.jugadores) }), h("td", { class: "n", text: num(j.mejor) })])); });
        cj.cuerpo.appendChild(t2);
      } else cj.cuerpo.appendChild(h("p", { text: "Todavía nadie tiene récords mundiales." }));
      dos.appendChild(cj); P.appendChild(dos);
      P.appendChild(h("p", { class: "fila" }, [boton("Actualizar", "azul", cargaResumen)]));
    }).catch(function (e) { fallo(P, e); });
  }

  /* ---------- Jugadores ---------- */
  var busca = "", orden = "visto";
  function cargaJugadores() {
    var P = paneles.jugadores; P.innerHTML = "";
    var q = h("input", { type: "search", placeholder: "Buscar por nombre", value: busca, "aria-label": "Buscar jugador", maxlength: "20" });
    var o = h("select", { "aria-label": "Ordenar" }); [["visto", "Vistos hace poco"], ["nuevos", "Más nuevos"], ["mitopuntos", "Más Mitopuntos"], ["nivel", "Nivel más alto"]].forEach(function (x) { o.appendChild(h("option", { value: x[0], text: x[1], selected: x[0] === orden })); });
    var f = h("form", { class: "mn-filtros", role: "search" }, [q, o, h("button", { class: "btn chico azul", text: "Buscar" })]);
    var lista = h("div", { class: "mn-lista" }), ficha = h("div", { class: "mn-ficha", hidden: true });
    f.addEventListener("submit", function (e) { e.preventDefault(); busca = q.value.trim(); orden = o.value; pide(); });
    o.addEventListener("change", function () { orden = o.value; pide(); });
    P.appendChild(f); P.appendChild(ficha); P.appendChild(lista);
    function pide() {
      cargando(lista);
      rpc("adm_jugadores", { p_busca: busca, p_orden: orden, p_limite: 100 }).then(function (js) {
        lista.innerHTML = "";
        if (!js.length) { lista.appendChild(h("p", { class: "centro", text: busca ? "Nadie se llama así." : "Todavía no hay jugadores en el Mundo en línea." })); return; }
        var t = h("table", { class: "tabla mn-jugadores" }, [h("tr", null, ["", "Jugador", "Nivel", "Mitopuntos", "Última vez", "Estado", ""].map(function (x) { return h("th", { text: x }); }))]);
        js.forEach(function (j) {
          var est = h("td", { class: "mn-etiquetas" });
          if (j.visto && Date.now() - new Date(j.visto).getTime() < 6e5) est.appendChild(h("span", { class: "etiq verde", text: "En línea" }));
          if (j.admin) est.appendChild(h("span", { class: "etiq azul", text: "Admin" }));
          if (j.suspendido) est.appendChild(h("span", { class: "etiq rosa", text: j.bloqueado ? "Bloqueado" : "En pausa" }));
          if (j.alertas) est.appendChild(h("span", { class: "etiq naranja", text: j.alertas + (j.alertas === 1 ? " alerta" : " alertas") }));
          if (j.reportes) est.appendChild(h("span", { class: "etiq naranja", text: j.reportes + (j.reportes === 1 ? " reporte" : " reportes") }));
          t.appendChild(h("tr", null, [h("td", { class: "c" }, [retrato(j.criatura, 40)]), h("td", null, [h("b", { text: j.nick }), h("br"), h("small", { text: "desde " + cuando(j.creado) })]),
            h("td", { class: "n", text: String(j.nivel) }), h("td", { class: "n", text: j.mitopuntos == null ? "—" : num(j.mitopuntos) }), h("td", { text: cuando(j.visto) }), est,
            h("td", { class: "c mn-acciones" }, [boton("Ver ficha", "", function () { abreFicha(j.id, ficha); })].concat(j.admin || cache.yo === j.id ? [] : [boton(j.bloqueado ? "Desbloquear" : "Bloquear", j.bloqueado ? "verde-b" : "naranja", function () { bloquea(j, pide); }), boton("Eliminar", "rojo", function () { elimina(j, pide); })]))]));
        });
        lista.appendChild(h("div", { class: "mn-desliza" }, [t]));
        if (js.length >= 100) lista.appendChild(h("p", { class: "nota", text: "Se muestran los primeros 100. Usa el buscador para encontrar a alguien en específico." }));
      }).catch(function (e) { fallo(lista, e); });
    }
    pide();
  }
  /* ---------- (v24.5) Bloquear temporalmente y Eliminar, junto a «Ver ficha» ---------- */
  function modal(titulo, partes, botones) {
    var caja0 = h("div", { class: "mn-modal-caja", role: "document" }, [h("h3", { text: titulo })].concat(partes));
    var pie = h("p", { class: "fila mn-modal-pie" }); caja0.appendChild(pie);
    var m = h("div", { class: "mn-modal", role: "dialog", "aria-modal": "true", "aria-label": titulo }, [caja0]);
    function cierra() { m.remove(); document.removeEventListener("keydown", tecla); }
    function tecla(e) { if (e.key === "Escape") cierra(); }
    botones.forEach(function (b0) { pie.appendChild(boton(b0[0], b0[1], function () { if (b0[2]) { if (b0[2](cierra) !== false) cierra(); } else cierra(); })); });
    m.addEventListener("click", function (e) { if (e.target === m) cierra(); });
    document.addEventListener("keydown", tecla); document.body.appendChild(m);
    var f = m.querySelector("input,select"); (f || pie.lastChild).focus();
    return m;
  }
  function bloquea(j, recarga) {
    if (j.bloqueado) {
      modal("Desbloquear a " + j.nick, [h("p", { text: "Podrá volver a jugar y a escribir en la Plaza, los muros y los clubes." })], [["Cancelar", "gris"], ["Desbloquear", "verde-b", function () {
        rpc("adm_bloquear", { p_id: j.id, p_dias: 0, p_motivo: "" }).then(function () { aviso(j.nick + " ya no está bloqueado."); recarga(); }).catch(function (e) { aviso(e.message, true); });
      }]]);
      return;
    }
    var dias = h("select", { "aria-label": "Duración del bloqueo" }); [[1, "1 día"], [3, "3 días"], [7, "1 semana"], [14, "2 semanas"], [30, "1 mes"]].forEach(function (x) { dias.appendChild(h("option", { value: x[0], text: x[1] })); });
    var mot = h("input", { type: "text", maxlength: "160", placeholder: "Motivo (lo verá el jugador)", "aria-label": "Motivo" });
    modal("Bloquear temporalmente a " + j.nick, [h("p", { text: "Mientras dure el bloqueo verá una pantalla de cuenta en pausa y no podrá escribir en la Plaza, los muros, los clubes ni mandar regalos. Al terminar el plazo se desbloquea sola." }),
      h("label", { class: "mn-modal-campo" }, ["Duración ", dias]), h("label", { class: "mn-modal-campo" }, ["Motivo ", mot])],
      [["Cancelar", "gris"], ["Bloquear", "naranja", function () {
        rpc("adm_bloquear", { p_id: j.id, p_dias: +dias.value, p_motivo: mot.value.trim() }).then(function () { aviso(j.nick + " quedó bloqueado " + dias.options[dias.selectedIndex].text + "."); recarga(); cargado.resumen = 0; }).catch(function (e) { aviso(e.message, true); });
      }]]);
  }
  function elimina(j, recarga) {
    var conf = h("input", { type: "text", maxlength: "20", autocomplete: "off", placeholder: j.nick, "aria-label": "Escribe el nombre del jugador para confirmar" });
    var mot = h("input", { type: "text", maxlength: "160", placeholder: "Motivo (queda en el registro)", "aria-label": "Motivo" });
    var msg = h("p", { class: "mn-error", role: "alert" });
    modal("Eliminar a " + j.nick, [h("p", { class: "mn-peligro" }, [h("b", { text: "No se puede deshacer." }), " Se borra su cuenta del Mundo en línea con todo lo suyo: partida en la nube, perfil, muro, regalos, récords, trueques, club y estatua. Queda una línea en el registro de eliminados."]),
      h("label", { class: "mn-modal-campo" }, ["Para confirmar, escribe ", h("b", { text: j.nick }), conf]), h("label", { class: "mn-modal-campo" }, ["Motivo ", mot]), msg],
      [["Cancelar", "gris"], ["Eliminar para siempre", "rojo", function (cierra) {
        if (conf.value.trim() !== j.nick) { msg.textContent = "El nombre no coincide."; conf.focus(); return false; }
        rpc("adm_eliminar_jugador", { p_id: j.id, p_confirma: conf.value.trim(), p_motivo: mot.value.trim() }).then(function () { cierra(); aviso("Se eliminó la cuenta de " + j.nick + "."); recarga(); cargado.resumen = 0; })
          .catch(function (e) { msg.textContent = e.message; });
        return false;
      }]]);
  }
  function abreFicha(id, ficha) {
    ficha.hidden = false; cargando(ficha); ficha.scrollIntoView({ behavior: "smooth", block: "start" });
    rpc("adm_jugador", { p_id: id }).then(function (d) {
      ficha.innerHTML = ""; var pf = d.perfil || {}, pa = d.partida, su = d.suspension;
      var cab = h("div", { class: "mn-ficha-cab" }, [retrato(pf.criatura, 84), h("div", null, [h("h3", { text: pf.nick || "?" }),
        h("p", { text: "Nivel " + (pf.nivel || 1) + " · " + (pf.criaturas || 0) + (pf.criaturas === 1 ? " criatura" : " criaturas") + " · entró " + cuando(pf.creado) + " · visto " + cuando(pf.visto) }),
        pf.lema ? h("p", { class: "nota", text: "«" + pf.lema + "»" }) : null]), boton("Cerrar", "gris", function () { ficha.hidden = true; })]);
      ficha.appendChild(cab);
      var dos = h("div", { class: "dos" });
      var c1 = caja("Partida en la nube");
      if (pa) {
        c1.cuerpo.appendChild(h("ul", { class: "mn-datos" }, [h("li", null, [h("b", { text: num(pa.mitopuntos) }), " Mitopuntos"]), h("li", null, [h("b", { text: num(pa.boveda || 0) }), " en la bóveda del banco"]),
          h("li", null, [h("b", { text: num(pa.comida) }), " comidas en la mochila"]), h("li", null, [h("b", { text: num(pa.accesorios) }), " accesorios"]),
          h("li", { text: "Criaturas: " + ((pa.criaturas || []).map(function (c) { return c.nombre + " (" + ((D.esp || {})[c.especie] || [c.especie])[0] + ")"; }).join(", ") || "ninguna") }),
          h("li", { class: "nota", text: "Guardada " + cuando(pa.actualizado) + " desde " + (pa.dispositivo || "?") + " · versión " + pa.version })]));
      } else c1.cuerpo.appendChild(h("p", { text: "Todavía no guarda su partida en la nube." }));
      dos.appendChild(c1);
      /* acciones */
      var c2 = caja("Acciones");
      if (su) c2.cuerpo.appendChild(h("p", { class: "mn-pausa" }, [h("b", { text: "En pausa hasta " + fecha(su.hasta) }), su.motivo ? " · " + su.motivo : "", " ", boton("Quitar la pausa", "verde-b", function () { pausa(id, 0, ""); })]));
      var dias = h("select", { "aria-label": "Duración" }); [[1, "1 día"], [3, "3 días"], [7, "1 semana"], [30, "1 mes"], [3650, "Sin fecha"]].forEach(function (x) { dias.appendChild(h("option", { value: x[0], text: x[1] })); });
      var mot = h("input", { type: "text", maxlength: "160", placeholder: "Motivo (lo verá el jugador)", "aria-label": "Motivo" });
      var fp = h("form", { class: "mn-form" }, [h("label", { text: "Pausar la cuenta (no podrá escribir en la Plaza, los muros ni mandar regalos):" }), h("div", { class: "fila" }, [dias, mot, h("button", { class: "btn chico rosa", text: su ? "Cambiar pausa" : "Pausar" })])]);
      fp.addEventListener("submit", function (e) { e.preventDefault(); if (confirm("¿Pausar a " + pf.nick + "?")) pausa(id, +dias.value, mot.value); });
      if (!(d.perfil && cache.yo === id)) c2.cuerpo.appendChild(fp);
      c2.cuerpo.appendChild(formPremio(function (args) { args.p_id = id; return args; }, pf.nick, false, function () { abreFicha(id, ficha); }));
      /* (v23.9) PIN familiar olvidado */
      var bf = h("button", { class: "btn chico gris", type: "button", text: "Quitar la cuenta familiar (PIN olvidado)" }); bf.addEventListener("click", function () { if (confirm("¿Quitar la cuenta familiar de " + pf.nick + "? Solo hazlo si un adulto de su casa lo pidió.")) rpc("adm_familiar_quitar", { p_id: id }).then(function (x) { aviso(x.habia ? "Se quitó la cuenta familiar." : "Esa cuenta no tenía cuenta familiar."); }).catch(function (e) { aviso(e.message, true); }); }); c2.cuerpo.appendChild(h("p", {}, [bf]));
      dos.appendChild(c2); ficha.appendChild(dos);
      if (cache.yo !== id) ficha.appendChild(revisionDePartida({ id: id, nick: pf.nick }));
      var tres = h("div", { class: "dos" });
      tres.appendChild(lista3("Récords", d.records, function (r) { return [nombreJuego(r.juego) + (r.talento ? " (con talento)" : ""), num(r.puntos) + " pts", cuando(r.fecha)]; }));
      tres.appendChild(lista3("Regalos recientes", d.regalos, function (g) { return [(g.de || "?") + " → " + (g.para || "?"), g.cantidad + " × " + nombreObj("com", g.objeto), cuando(g.creado)]; }));
      tres.appendChild(lista3("Alertas", d.alertas, function (a) { return [a.tipo + (a.revisada ? " (revisada)" : ""), detalle(a), cuando(a.creado)]; }));
      tres.appendChild(lista3("Reportes sobre esta cuenta", d.reportes, function (r) { return [r.motivo + " · de " + (r.de || "?") + (r.atendido ? " (atendido)" : ""), r.texto || "", cuando(r.creado)]; }));
      tres.appendChild(lista3("Premios enviados", d.premios, function (p) { return [premioTxt(p), p.reclamado ? "recibido " + cuando(p.reclamado) : "sin recibir", cuando(p.creado)]; }));
      ficha.appendChild(tres);
    }).catch(function (e) { fallo(ficha, e); });
    function pausa(id2, dd, m) {
      rpc("adm_suspender", { p_id: id2, p_dias: dd, p_motivo: m }).then(function (x) { aviso(x.suspendido ? "Cuenta en pausa." : "Se quitó la pausa."); abreFicha(id2, ficha); cargado.resumen = 0; })
        .catch(function (e) { aviso(e.message, true); });
    }
  }
  function lista3(t, filas, f) {
    var c = caja(t); filas = filas || [];
    if (!filas.length) { c.cuerpo.appendChild(h("p", { class: "nota", text: "Nada por aquí." })); return c; }
    var ul = h("ul", { class: "mn-mini" }); filas.forEach(function (x) { var v = f(x); ul.appendChild(h("li", null, [h("b", { text: v[0] }), v[1] ? " · " + v[1] : "", h("small", { text: v[2] })])); });
    c.cuerpo.appendChild(ul); return c;
  }
  function detalle(a) {
    var d = a.detalle || {};
    if (a.tipo === "salto") return "+" + num(d.monedas) + " MP y +" + num(d.objetos) + " objetos en " + num(d.minutos) + " min";
    if (a.tipo === "record") return nombreJuego(d.juego) + ": " + num(d.puntos) + " pts en " + num(d.segundos) + " s";
    if (a.tipo === "tablero") return "intentó cobrar el cofre dos veces";
    return JSON.stringify(d).slice(0, 80);
  }
  function premioTxt(p) { var a = []; if (p.mitopuntos) a.push(num(p.mitopuntos) + " MP"); if (p.objeto) a.push(p.cantidad + " × " + nombreObj(p.tipo, p.objeto)); return a.join(" + ") + (p.nota ? " · «" + p.nota + "»" : ""); }

  /* formulario de premio (para un jugador o para todos) */
  function formPremio(arma, nick, todos, listo) {
    var campos = camposDePremio(null, { mitopuntos: 1e7, cantidad: 99 });
    var nota = h("input", { type: "text", maxlength: "120", placeholder: "Mensaje para " + (todos ? "todos" : nick), "aria-label": "Mensaje" });
    var f = h("form", { class: "mn-form mn-premio" }, [h("label", { text: todos ? "Premio para todos los jugadores del Mundo en línea:" : "Mandar un premio (le aparece al entrar):" }),
      h("div", { class: "mn-premio-campos" }, campos.campos.concat([h("label", { class: "ancho" }, ["Mensaje", nota])])),
      h("button", { class: "btn chico verde-b", text: todos ? "Mandar a todos 🎁" : "Mandar premio 🎁" })]);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var premio = campos.lee(); if (!premio) return;
      var args = { p_mitopuntos: premio.mitopuntos, p_tipo: premio.tipo || null, p_objeto: premio.objeto || null, p_cantidad: premio.cantidad || 0, p_nota: nota.value.trim().slice(0, 120), p_todos: !!todos };
      var txt = premioTxt(premio);
      if (!confirm("¿Mandar " + txt + (todos ? " a TODOS los jugadores?" : " a " + nick + "?"))) return;
      args = arma(args);
      rpc("adm_premiar", args).then(function (x) { aviso("Premio enviado" + (todos ? " a " + num(x.enviados) + " jugadores." : ".")); f.reset(); campos.limpia(); cargado.resumen = 0; if (listo) listo(); })
        .catch(function (e2) { aviso(e2.message, true); });
    });
    return f;
  }

/* moderación */
  /* ---------- Silencio general ---------- */
  function textoSilencio(s) { return (s.hasta ? "hasta " + fecha(s.hasta) : "hasta que lo quites") + (s.motivo ? " · «" + s.motivo + "»" : ""); }
  function silencioGeneral(el) {
    cargando(el);
    rpc("silencio_vigente").then(function (s) {
      el.innerHTML = "";
      el.appendChild(h("p", { class: "mn-silencio" + (s ? " si" : "") }, s ? [h("b", { text: "🔇 Mitopía está en silencio" }), " " + textoSilencio(s)] : [h("b", { text: "✓ Todos pueden escribir." })]));
      el.appendChild(h("p", { class: "fila" }, s ? [boton("Quitar el silencio", "verde-b", quita), boton("Cambiar…", "gris", pon)] : [boton("Poner en silencio…", "naranja", pon)]));
      el.appendChild(h("p", { class: "nota", text: "Es el freno de emergencia: mientras dure, nadie escribe en la Plaza, los muros, los clubes ni los lemas, y los regalos y trueques van sin nota. Se puede seguir jugando. Tú sí puedes escribir." }));
    }).catch(function (e) { fallo(el, e); });
    function listo(texto) {
      aviso(texto); avisaAlMundo(); silencioGeneral(el);
    }
    function quita() { rpc("adm_quitar_silencio").then(function () { listo("Listo: ya todos pueden escribir."); }).catch(function (e) { aviso(e.message, true); }); }
    function pon() {
      var dur = h("select", { "aria-label": "Duración del silencio" });
      [[30, "30 minutos"], [60, "1 hora"], [360, "6 horas"], [1440, "1 día"], [0, "Hasta que lo quite"]].forEach(function (x) { dur.appendChild(h("option", { value: x[0], text: x[1] })); });
      var mot = h("input", { type: "text", maxlength: "160", placeholder: "Ej.: Estamos arreglando la Plaza, volvemos pronto", "aria-label": "Motivo" });
      modal("Poner a Mitopía en silencio", [h("p", { text: "Le toca a todos los jugadores, estén donde estén. En menos de un minuto verán un letrero con el motivo y la hora en que termina." }),
        h("label", { class: "mn-modal-campo" }, ["Duración ", dur]), h("label", { class: "mn-modal-campo" }, ["Motivo (lo leen los jugadores) ", mot])],
        [["Cancelar", "gris"], ["Silenciar Mitopía", "naranja", function () {
          rpc("adm_silenciar", { p_minutos: +dur.value, p_motivo: mot.value.trim() }).then(function () { listo("Mitopía quedó en silencio."); }).catch(function (e) { aviso(e.message, true); });
        }]]);
    }
  }

  /* ---------- Reportes: la cola y la respuesta a quien avisó ---------- */
  var MOTIVOS = { groserias: "Groserías", datos_personales: "Datos personales", acoso: "Acoso", spam: "Spam", otro: "Otro" };
  var ESPERA_LARGA = 86400, ESPERA_MUY_LARGA = 3 * 86400;     // segundos: a partir de ahí la espera se pinta de amarillo y de rojo
  var verContestados = false;
  function duracion(s) {
    if (s < 90) return "1 min"; if (s < 3600) return Math.round(s / 60) + " min"; if (s < 86400) return Math.round(s / 3600) + " h";
    var d = Math.round(s / 86400); return d + (d === 1 ? " día" : " días");
  }
  function segundos(desde, hasta) { return Math.max(0, ((hasta ? new Date(hasta).getTime() : Date.now()) - new Date(desde).getTime()) / 1000); }
  function verJugador(id) { abre("jugadores", true); setTimeout(function () { var f = paneles.jugadores.querySelector(".mn-ficha"); if (f) abreFicha(id, f); }, 300); }
  function reportes(el) {
    cargando(el);
    Promise.all([rpc("adm_reportes", { p_todos: verContestados }), rpc("adm_reportes_tiempos")]).then(function (x) {
      var rs = x[0], t = x[1], titulos = {}; el.innerHTML = "";
      t.respuestas.forEach(function (r) { titulos[r.clave] = r.titulo; });
      marca("moderacion", t.pendientes + ((cache.resumen || {}).alertas | 0));
      el.appendChild(h("ul", { class: "mn-tiempos" }, [
        h("li", null, [h("b", { text: num(t.pendientes) }), t.pendientes === 1 ? " espera respuesta" : " esperan respuesta"]),
        t.mas_antiguo && h("li", null, ["El que más ha esperado: ", h("b", { text: duracion(segundos(t.mas_antiguo)) })]),
        t.contestados > 0 && h("li", null, ["Sueles contestar en ", h("b", { text: duracion(t.espera_s) }), " (" + num(t.contestados) + " en 30 días)"])]));
      var todos = h("input", { type: "checkbox", checked: verContestados }); todos.addEventListener("change", function () { verContestados = todos.checked; reportes(el); });
      el.appendChild(h("p", { class: "fila" }, [h("label", null, [todos, " Ver también los contestados"]), boton("Actualizar", "azul", function () { reportes(el); })]));
      if (!t.pendientes) el.appendChild(h("p", { class: "mn-ok", text: "✓ No hay reportes esperando." }));
      if (rs.length) el.appendChild(h("ul", { class: "mn-mini mn-cola" }, rs.map(function (r) { return renglon(r, titulos); })));
      el.appendChild(h("p", { class: "nota", text: "Primero sale el que más ha esperado. Al responder, quien avisó recibe tu respuesta en la página donde esté y en el Reglamento. La persona reportada nunca se entera de quién avisó." }));
      function renglon(r, titulos) {
        var s = segundos(r.creado, r.atendido_en);
        return h("li", { class: r.atendido ? "contestado" : "" }, [
          h("span", { class: "mn-espera" + (r.atendido ? " si" : s >= ESPERA_MUY_LARGA ? " roja" : s >= ESPERA_LARGA ? " ambar" : ""), text: r.atendido ? "Contestado en " + duracion(s) : "Espera " + duracion(s) }),
          h("b", { text: (MOTIVOS[r.motivo] || r.motivo) + ": " + (r.sobre_nick || "?") }), " · avisó " + (r.de_nick || "?"),
          r.texto ? h("p", { class: "mn-msg", text: "«" + r.texto + "»" }) : null,
          r.atendido ? h("small", { text: "Respuesta: " + (titulos[r.respuesta] || "sin respuesta") + " · " + cuando(r.atendido_en) }) : boton("Responder…", "verde-b", function () { responde(r, t.respuestas, function () { reportes(el); }); }),
          r.sobre ? boton("Ver jugador", "", function () { verJugador(r.sobre); }) : null]);
      }
    }).catch(function (e) { fallo(el, e); });
  }
  function responde(r, respuestas, luego) {
    var opciones = h("div", { class: "mn-respuestas", role: "radiogroup", "aria-label": "Respuesta" }, respuestas.map(function (x, i) {
      return h("label", null, [h("input", { type: "radio", name: "mn-respuesta", value: x.clave, checked: i === 0 }), h("span", null, [h("b", { text: x.titulo }), x.texto])]);
    }));
    modal("Responder a " + (r.de_nick || "quien avisó"), [h("p", { text: "Leerá una de estas respuestas, tal como está aquí. Responder no sanciona a nadie: si hace falta borrar algo o pausar una cuenta, hazlo antes con «Ver jugador»." }), opciones],
      [["Cancelar", "gris"], ["Enviar respuesta", "verde-b", function () {
        rpc("adm_atender_reporte", { p_id: r.id, p_respuesta: opciones.querySelector("input:checked").value }).then(function (x) {
          aviso(x.ok ? "Respuesta enviada." : "Ese reporte ya estaba contestado."); cargado.resumen = 0; luego();
        }).catch(function (e) { aviso(e.message, true); });
      }]]);
  }
/* fin moderación */
/* centro */
  /* ---------- piezas para las pestañas que viven en su propio archivo (mando-mundo.js, mando-heraldo.js…) ---------- */
  function piezas() {
    return { h: h, num: num, cuando: cuando, fecha: fecha, aviso: aviso, rpc: rpc, avisaAlMundo: avisaAlMundo, cargando: cargando, fallo: fallo, caja: caja, boton: boton, retrato: retrato,
      modal: modal, barras: barras, camposDePremio: camposDePremio, premioTxt: premioTxt, verJugador: verJugador, nombreJuego: nombreJuego, temas: TEMAS, nombreTema: nombreTema, datos: D };
  }
  /* barras acostadas, una por renglón: [[nombre, cantidad, lo que se lee], …]. La más larga llena el ancho; `clase` cambia su color. */
  function barras(filas, clase) {
    var mayor = Math.max.apply(null, [1].concat(filas.map(function (f) { return +f[1] || 0; })));
    return h("ul", { class: "mn-renglones" + (clase ? " " + clase : "") }, filas.map(function (f) {
      return h("li", null, [h("span", { text: f[0] }), h("b", { text: f[2] == null ? num(f[1]) : f[2] }), h("i", { style: "--v:" + (+f[1] || 0) / mayor * 100, "aria-hidden": "true" })]);
    }));
  }
  /* lo que lleva un premio: Mitopuntos y, si se quiere, un objeto. `lee()` devuelve los datos, o null si falta algo (y lo dice). */
  var listasDeObjetos = 0;
  function camposDePremio(puesto, topes) {
    puesto = puesto || {}; topes = topes || { mitopuntos: 1e6, cantidad: 20 };
    var id = "mn-obj-" + (++listasDeObjetos), OBJETOS = { com: D.com || {}, pin: D.pin || {}, acc: D.acc || {} };
    var mp = h("input", { type: "number", min: "0", max: String(topes.mitopuntos), step: "100", value: String(puesto.mitopuntos || 0), "aria-label": "Mitopuntos" });
    var tipo = h("select", { "aria-label": "Tipo de objeto" }, [["", "Sin objeto"], ["com", "Comida"], ["pin", "Pincel"], ["acc", "Accesorio"]].map(function (x) { return h("option", { value: x[0], text: x[1], selected: x[0] === (puesto.tipo || "") }); }));
    var lista = h("datalist", { id: id }), obj = h("input", { type: "text", list: id, placeholder: "Escribe para buscar el objeto", "aria-label": "Objeto" });
    var cant = h("input", { type: "number", min: "1", max: String(topes.cantidad), value: String(puesto.cantidad || 1), "aria-label": "Cantidad" });
    function conSuClave(k) { return OBJETOS[tipo.value][k][0] + " (" + k + ")"; }
    function cambiaDeTipo() {
      var hay = OBJETOS[tipo.value] || {};
      lista.innerHTML = ""; obj.value = ""; obj.disabled = !tipo.value; cant.disabled = !tipo.value || tipo.value === "acc"; if (tipo.value === "acc") cant.value = "1";
      Object.keys(hay).filter(function (k) { return /^[a-z0-9_-]{1,40}$/.test(k); }).sort(function (a, b) { return String(hay[a][0]).localeCompare(String(hay[b][0]), "es"); })
        .forEach(function (k) { lista.appendChild(h("option", { value: conSuClave(k) })); });
    }
    tipo.addEventListener("change", cambiaDeTipo); cambiaDeTipo();
    if (puesto.objeto && (OBJETOS[puesto.tipo] || {})[puesto.objeto]) obj.value = conSuClave(puesto.objeto);
    function entre(x, minimo, maximo) { return Math.max(minimo, Math.min(maximo, Math.floor(+x || 0))); }
    return {
      campos: [h("label", null, ["Mitopuntos", mp]), h("label", null, ["Objeto", tipo]), h("label", { class: "ancho" }, ["¿Cuál?", obj, lista]), h("label", null, ["Cantidad", cant])],
      lee: function () {
        var m = /\(([a-z0-9_-]{1,40})\)\s*$/.exec(obj.value), premio = { mitopuntos: entre(mp.value, 0, topes.mitopuntos) };
        if (tipo.value && !(m && OBJETOS[tipo.value][m[1]])) { aviso("Elige el objeto de la lista.", true); obj.focus(); return null; }
        if (tipo.value) { premio.tipo = tipo.value; premio.objeto = m[1]; premio.cantidad = entre(cant.value, 1, topes.cantidad); }
        if (!premio.mitopuntos && !premio.objeto) { aviso("Escribe Mitopuntos o elige un objeto.", true); return null; }
        return premio;
      },
      limpia: cambiaDeTipo
    };
  }

  /* ---------- la salud del sitio en una línea, para el Resumen (la mide mando-salud.js) ---------- */
  function lineaDeSalud() {
    var frase = h("span", { text: "⏱️ Midiendo la salud del sitio…" });
    window.MITOPIA_SEMAFORO(piezas()).then(function (dicho) { frase.textContent = dicho; });
    return h("p", { class: "mn-salud-linea" }, [frase, boton("Ver Salud", "", function () { abre("salud", true); })]);
  }

  /* ---------- alertas por jugador, y qué tanto hace falta para que avisen ---------- */
  function alertas(el) {
    cargando(el);
    rpc("adm_alertas_por_jugador", { p_todas: false }).then(function (quienes) {
      el.innerHTML = "";
      if (!quienes.length) el.appendChild(h("p", { class: "mn-ok", text: "✓ Nada raro por revisar." }));
      else el.appendChild(h("ul", { class: "mn-mini mn-quienes" }, quienes.map(unJugador)));
      el.appendChild(h("p", { class: "nota", text: "Una alerta no castiga a nadie: solo avisa que algo subió más rápido de lo normal. Revisa la ficha del jugador antes de decidir." }));
      el.appendChild(aTuMedida());
    }).catch(function (e) { fallo(el, e); });
    function unJugador(q) {
      var faltan = q.nuevas - q.recientes.length;
      return h("li", null, [retrato(q.criatura, 40), h("div", null, [
        h("b", { text: q.nick }), h("span", { class: "mn-espera", text: q.nuevas + (q.nuevas === 1 ? " alerta" : " alertas") }), q.congelado ? h("span", { class: "mn-espera ambar", text: "❄️ Congelada" }) : null,
        h("ul", null, q.recientes.map(function (a) { return h("li", null, [detalle(a), h("small", { text: " · " + cuando(a.creado) })]); }).concat(faltan > 0 ? [h("li", { text: "y " + faltan + " más" })] : [])),
        boton("Ver jugador", "", function () { verJugador(q.jugador); }),
        boton("Todo en orden", "verde-b", function () { rpc("adm_revisar_alertas_de", { p_jugador: q.jugador }).then(function () { cargado.resumen = 0; aviso("Listo: las alertas de " + q.nick + " quedaron revisadas."); alertas(el); }).catch(function (e) { aviso(e.message, true); }); }),
        q.congelado ? null : boton("Congelar partida…", "naranja", function () { congela({ id: q.jugador, nick: q.nick }, function () { alertas(el); }); })])]);
    }
  }
  /* cada medida son dos números: lo que se permite de entrada y lo que se suma por cada minuto o segundo jugado */
  var MEDIDAS = [["Mitopuntos de golpe", "salto_base", "salto_minuto", "por cada minuto jugado"], ["Objetos de golpe", "objetos_base", "objetos_minuto", "por cada minuto jugado"],
    ["Puntos en un récord", "record_base", "record_segundo", "por cada segundo de partida"]];
  function aTuMedida() {
    var dentro = h("div"), d = h("details", { class: "mn-medidas" }, [h("summary", { text: "Cambiar qué me avisa" }), dentro]);
    d.addEventListener("toggle", function () { if (d.open && !dentro.firstChild) pide(); });
    function pide() { cargando(dentro); rpc("adm_ajustes").then(function (a) { pinta(a.alertas.valor, a.alertas.fabrica); }).catch(function (e) { fallo(dentro, e); }); }
    function guarda(valor, dicho) { return rpc("adm_ajustar", { p_clave: "alertas", p_valor: valor }).then(function () { aviso(dicho); pide(); }).catch(function (e) { aviso(e.message, true); }); }
    function pinta(vale, fabrica) {
      var campos = {};
      function campo(clave, etiqueta) { return (campos[clave] = h("input", { type: "number", min: "0", max: "100000000", required: true, value: String(vale[clave]), "aria-label": etiqueta })); }
      var f = h("form", { class: "mn-form" }, MEDIDAS.map(function (m) {
        return h("fieldset", { class: "mn-medida" }, [h("legend", { text: m[0] }), "Avísame si pasan de ", campo(m[1], m[0] + ": de entrada"), " más ", campo(m[2], m[0] + ": " + m[3]), " " + m[3] + ".",
          h("small", { text: "De fábrica: " + num(fabrica[m[1]]) + " más " + num(fabrica[m[2]]) + "." })]);
      }).concat([h("p", { class: "fila" }, [h("button", { class: "btn chico verde-b", text: "Guardar medidas" }), boton("Volver a las de fábrica", "gris", function () { guarda(null, "Las alertas volvieron a sus medidas de fábrica."); })])]));
      f.addEventListener("submit", function (e) {
        e.preventDefault(); var valor = {}; Object.keys(campos).forEach(function (k) { valor[k] = Math.floor(+campos[k].value || 0); });
        guarda(valor, "Medidas guardadas: valen desde la siguiente partida.");
      });
      dentro.innerHTML = ""; dentro.appendChild(f);
    }
    return d;
  }

  /* ---------- congelar una partida y regresarla a una copia (en la ficha del jugador) ---------- */
  function congela(j, listo) {
    var mot = h("input", { type: "text", maxlength: "160", placeholder: "Ej.: Ganó 20 millones en un minuto" });
    modal("Congelar la partida de " + j.nick, [h("p", { text: "Podrá seguir jugando y su partida se guarda, pero no podrá regalar, hacer trueques ni lanzar botellas, y no saldrá en las tablas. Nada se borra: al descongelarla, todo vuelve." }),
      h("label", { class: "mn-modal-campo" }, ["Motivo (solo lo ves tú) ", mot])],
      [["Cancelar", "gris"], ["Congelar", "naranja", function () {
        rpc("adm_congelar", { p_id: j.id, p_motivo: mot.value.trim() }).then(function () { aviso("La partida de " + j.nick + " quedó congelada."); listo(); }).catch(function (e) { aviso(e.message, true); });
      }]]);
  }
  function revisionDePartida(j) {
    var c = caja("Revisar su partida"), estado = h("div"), copias = h("div");
    c.cuerpo.appendChild(estado); c.cuerpo.appendChild(h("h4", { text: "Copias de los últimos días" })); c.cuerpo.appendChild(copias);
    function pideEstado() {
      rpc("adm_congelado", { p_id: j.id }).then(function (x) {
        estado.innerHTML = "";
        estado.appendChild(x
          ? h("p", { class: "mn-pausa" }, [h("b", { text: "❄️ Congelada " + cuando(x.desde) }), x.motivo ? " · " + x.motivo : "", " ", boton("Descongelar", "verde-b", function () {
            rpc("adm_descongelar", { p_id: j.id }).then(function () { aviso("La partida de " + j.nick + " ya no está congelada."); pideEstado(); }).catch(function (e) { aviso(e.message, true); }); })])
          : h("p", null, ["Puede regalar, hacer trueques y salir en las tablas. ", boton("Congelar partida…", "naranja", function () { congela(j, pideEstado); })]));
      }).catch(function (e) { fallo(estado, e); });
    }
    function pideCopias() {
      cargando(copias);
      rpc("adm_copias", { p_jugador: j.id }).then(function (cs) {
        copias.innerHTML = "";
        if (!cs.length) { copias.appendChild(h("p", { class: "nota", text: "Todavía no hay copias. Se toma una al día, la primera vez que guarda." })); return; }
        copias.appendChild(h("ul", { class: "mn-mini" }, cs.map(function (x) {
          var deCuando = (x.motivo === "diaria" ? "Como estaba el " : "Antes de regresarla el ") + fecha(x.tomada);
          return h("li", null, [h("b", { text: deCuando }), " · " + num(x.mitopuntos) + " MP · nivel " + (x.nivel || 1) + " · " + x.criaturas + (x.criaturas === 1 ? " criatura" : " criaturas") + " · " + num(x.comida) + " comidas · " + num(x.accesorios) + " accesorios ",
            boton("Regresar a esta…", "gris", function () { regresa(x, deCuando); })]);
        })));
      }).catch(function (e) { fallo(copias, e); });
    }
    function regresa(x, deCuando) {
      modal("Regresar la partida de " + j.nick, [h("p", { text: deCuando + ", con " + num(x.mitopuntos) + " Mitopuntos." }), h("p", { text: "Le llega la próxima vez que se conecte. Lo que tiene ahora queda guardado como otra copia, por si hay que deshacerlo." })],
        [["Cancelar", "gris"], ["Regresar la partida", "naranja", function () {
          rpc("adm_restaurar_copia", { p_copia: x.id }).then(function () { aviso("Listo: la partida de " + j.nick + " regresó a esa copia."); pideCopias(); }).catch(function (e) { aviso(e.message, true); });
        }]]);
    }
    pideEstado(); pideCopias();
    return c;
  }
/* fin centro */
  /* ---------- Moderación ---------- */
  function cargaModeracion() {
    var P = paneles.moderacion; P.innerHTML = "";
    var cA = caja("Alertas automáticas"), cR = caja("Reportes de jugadores"), cM = caja("Mensajes recientes"), cRe = caja("Récords mundiales (los 3 mejores de cada juego)");
    var cC = caja("Chat de los clubes");
    var cS = caja("Silencio general");
    [cS, cR, cA, cC].forEach(function (c) { P.appendChild(c); }); P.appendChild(cM); P.appendChild(cRe);
    function mensajes() {
      cargando(cM.cuerpo);
      rpc("adm_mensajes").then(function (ms) {
        cM.cuerpo.innerHTML = "";
        if (!ms.length) { cM.cuerpo.appendChild(h("p", { class: "nota", text: "No hay mensajes recientes (la Plaza borra sola lo de hace más de 10 minutos; aquí salen los muros de los últimos 3 días)." })); return; }
        var t = h("table", { class: "tabla" }, [h("tr", null, ["Dónde", "Quién", "Mensaje", "Cuándo", ""].map(function (x) { return h("th", { text: x }); }))]);
        ms.forEach(function (m) {
          t.appendChild(h("tr", null, [h("td", { text: m.donde === "plaza" ? "Plaza · " + m.lugar : "Muro de " + m.lugar }), h("td", { text: m.de_nick || "?" }), h("td", { class: "mn-msg", text: m.texto }), h("td", { text: cuando(m.creado) }),
            h("td", null, [boton("Borrar", "rosa", function () { if (!confirm("¿Borrar este mensaje?")) return; rpc("adm_borrar_mensaje", { p_donde: m.donde, p_id: m.id }).then(function () { aviso("Mensaje borrado."); mensajes(); }).catch(function (e) { aviso(e.message, true); }); })])]));
        });
        cM.cuerpo.appendChild(h("div", { class: "mn-desliza" }, [t]));
        cM.cuerpo.appendChild(boton("Actualizar", "azul", mensajes));
      }).catch(function (e) { fallo(cM.cuerpo, e); });
    }
    var soloRep = true;
    function chatClubes() {
      cargando(cC.cuerpo);
      rpc("adm_chat", { p_solo_reportados: soloRep }).then(function (ms) {
        cC.cuerpo.innerHTML = "";
        var sel = h("select", { "aria-label": "Qué mensajes ver" }); [["1", "Solo los reportados"], ["0", "Todos (últimos 14 días)"]].forEach(function (x) { sel.appendChild(h("option", { value: x[0], text: x[1], selected: (x[0] === "1") === soloRep })); });
        sel.addEventListener("change", function () { soloRep = sel.value === "1"; chatClubes(); });
        cC.cuerpo.appendChild(h("p", null, ["Ver: ", sel, " ", boton("Actualizar", "azul", chatClubes)]));
        if (!ms.length) { cC.cuerpo.appendChild(h("p", { class: "mn-ok", text: soloRep ? "✓ No hay mensajes reportados en el chat de los clubes." : "Nadie ha escrito en los chats de los clubes estos días." })); }
        else {
          var t = h("table", { class: "tabla" }, [h("tr", null, ["Club", "Quién", "Mensaje", "Reportes", "Cuándo", ""].map(function (x) { return h("th", { text: x }); }))]);
          ms.forEach(function (m) {
            t.appendChild(h("tr", { class: m.oculto ? "mn-oculto" : "" }, [h("td", { text: m.club || "?" }), h("td", { text: m.de_nick || "?" }), h("td", { class: "mn-msg", text: m.texto }),
              h("td", { class: "c", text: (m.reportes | 0) + (m.oculto ? " · oculto" : "") }), h("td", { text: cuando(m.creado) }),
              h("td", null, [boton("Borrar", "rosa", function () { if (!confirm("¿Borrar este mensaje del chat?")) return; rpc("adm_borrar_mensaje", { p_donde: "club", p_id: m.id }).then(function () { aviso("Mensaje borrado."); chatClubes(); }).catch(function (e) { aviso(e.message, true); }); }),
                m.reportes > 0 ? boton(m.oculto ? "Está bien, mostrarlo" : "Está bien, quitar reportes", "verde-b", function () { rpc("adm_chat_mostrar", { p_id: m.id }).then(function () { aviso("Listo."); chatClubes(); }).catch(function (e) { aviso(e.message, true); }); }) : null,
                boton("Ver jugador", "", function () { verJugador(m.de); })])]));
          });
          cC.cuerpo.appendChild(h("div", { class: "mn-desliza" }, [t]));
        }
        cC.cuerpo.appendChild(h("p", { class: "nota", text: "El servidor no deja pasar groserías, teléfonos, correos, direcciones, enlaces, redes ni contraseñas. Si dos jugadores reportan un mensaje, se oculta solo hasta que lo revises. Para pausar una cuenta usa «Ver jugador»." }));
      }).catch(function (e) { fallo(cC.cuerpo, e); });
    }
    function records() {
      cargando(cRe.cuerpo);
      rpc("adm_records", { p_juego: "" }).then(function (rs) {
        cRe.cuerpo.innerHTML = "";
        if (!rs.length) { cRe.cuerpo.appendChild(h("p", { class: "nota", text: "Todavía no hay récords mundiales." })); return; }
        var t = h("table", { class: "tabla" }, [h("tr", null, ["Juego", "Tabla", "Lugar", "Jugador", "Puntos", "Fecha", ""].map(function (x) { return h("th", { text: x }); }))]);
        rs.forEach(function (r) {
          t.appendChild(h("tr", null, [h("td", { text: nombreJuego(r.juego) }), h("td", { text: r.talento ? "Con talento" : "Sin talento" }), h("td", { class: "c", text: ["", "🥇", "🥈", "🥉"][r.lugar] || String(r.lugar) }), h("td", { text: r.nick || "?" }), h("td", { class: "n", text: num(r.puntos) }), h("td", { text: cuando(r.fecha) }),
            h("td", null, [boton("Quitar", "gris", function () { if (!confirm("¿Quitar el récord " + (r.talento ? "con talento" : "sin talento") + " de " + r.nick + " en " + nombreJuego(r.juego) + "?")) return; rpc("adm_borrar_record", { p_jugador: r.jugador, p_juego: r.juego, p_talento: r.talento || "" }).then(function () { aviso("Récord quitado."); records(); }); })])]));
        });
        cRe.cuerpo.appendChild(h("div", { class: "mn-desliza" }, [t]));
      }).catch(function (e) { fallo(cRe.cuerpo, e); });
    }
    silencioGeneral(cS.cuerpo); reportes(cR.cuerpo); alertas(cA.cuerpo); chatClubes(); mensajes(); records();
  }

  /* ---------- Avisos y premios ---------- */
  function cargaAvisos() {
    var P = paneles.avisos; P.innerHTML = "";
    var cA = caja("Aviso para todo el mundo"), cH = caja("Avisos anteriores"), cP = caja("Premio para todos");
    var cT = caja("Tema del portal para todos", "mn-tema-caja");
    P.appendChild(cA); P.appendChild(cT); P.appendChild(h("div", { class: "dos" }, [cP, cH]));
    temaGlobal(cT.cuerpo);
    var tx = h("textarea", { maxlength: "200", rows: "2", placeholder: "Ej.: ¡Este fin de semana el Gran Tablero da doble premio!", "aria-label": "Texto del aviso" });
    var tonos = h("div", { class: "mn-tonos", role: "radiogroup", "aria-label": "Estilo" });
    [["info", "📢 Noticia"], ["fiesta", "🎉 Fiesta"], ["alerta", "⚠️ Importante"]].forEach(function (x, i) { tonos.appendChild(h("label", null, [h("input", { type: "radio", name: "mn-tono", value: x[0], checked: i === 0 }), " " + x[1]])); });
    var dur = h("select", { "aria-label": "Duración" }); [[0, "Hasta que lo quite"], [1, "1 hora"], [6, "6 horas"], [24, "1 día"], [72, "3 días"], [168, "1 semana"]].forEach(function (x) { dur.appendChild(h("option", { value: x[0], text: x[1] })); });
    var vista = h("div", { class: "aviso mn-vista", "data-tono": "info" }, [h("span", { class: "aviso-mundo", text: "📢 Así se verá tu aviso arriba de cada página." })]);
    function pinta() { var t = (P.querySelector("input[name=mn-tono]:checked") || {}).value || "info"; vista.dataset.tono = t; vista.firstChild.textContent = (t === "fiesta" ? "🎉 " : t === "alerta" ? "⚠️ " : "📢 ") + (tx.value.trim() || "Así se verá tu aviso arriba de cada página."); }
    tx.addEventListener("input", pinta); tonos.addEventListener("change", pinta);
    var f = h("form", { class: "mn-form" }, [tx, h("div", { class: "fila" }, [tonos, dur]), h("p", { class: "nota", text: "Vista previa:" }), vista,
      h("div", { class: "fila" }, [h("button", { class: "btn verde-b", text: "Publicar aviso" }), boton("Quitar el aviso actual", "gris", function () { publica(""); })])]);
    f.addEventListener("submit", function (e) { e.preventDefault(); if (!tx.value.trim()) { aviso("Escribe el aviso.", true); tx.focus(); return; } publica(tx.value.trim()); });
    function publica(t) {
      rpc("adm_aviso", { p_texto: t, p_tono: (P.querySelector("input[name=mn-tono]:checked") || {}).value || "info", p_horas: +dur.value })
        .then(function () { aviso(t ? "Aviso publicado para todo el mundo." : "Aviso quitado."); avisaAlMundo(); f.reset(); pinta(); historial(); })
        .catch(function (e) { aviso(e.message, true); });
    }
    cA.cuerpo.appendChild(f);
    cA.cuerpo.appendChild(h("p", { class: "nota", text: "Lo ven todas las personas que abran Mitopía, tengan cuenta o no. Solo puede haber uno a la vez: al publicar otro, el anterior se retira." }));
    function historial() {
      cargando(cH.cuerpo);
      rpc("adm_avisos").then(function (as) {
        cH.cuerpo.innerHTML = ""; if (!as.length) { cH.cuerpo.appendChild(h("p", { class: "nota", text: "Todavía no has publicado avisos." })); return; }
        var ul = h("ul", { class: "mn-mini" }), ahora = Date.now();
        as.forEach(function (a) { var vivo = !a.hasta || new Date(a.hasta).getTime() > ahora; ul.appendChild(h("li", null, [h("b", { text: (vivo ? "● " : "") + a.texto }), h("small", { text: fecha(a.desde) + (a.hasta ? " → " + fecha(a.hasta) : " · sin fecha de fin") })])); });
        cH.cuerpo.appendChild(ul);
      }).catch(function (e) { fallo(cH.cuerpo, e); });
    }
    historial();
    cP.cuerpo.appendChild(formPremio(function (a) { a.p_id = null; return a; }, "", true));
    cP.cuerpo.appendChild(h("p", { class: "nota", text: "Les aparece una ventanita de regalo la próxima vez que entren. Lo reciben en su partida de la nube, así que funciona en cualquier dispositivo." }));
  }
  /* ---------- v23.1 · tema del portal que JROV fija para todos ---------- */
  var TEMAS = [["principal", "Principal"], ["bosque", "Bosque dorado"], ["aurora", "Aurora"], ["real", "Real"], ["nevada", "Navidad nevada"], ["nochebuena", "Nochebuena"], ["jengibre", "Casita de jengibre"], ["clasico", "Clásico"], ["auto", "Por temporada"]];
  function nombreTema(id) { var t = TEMAS.filter(function (x) { return x[0] === id; })[0]; return t ? t[1] : id; }
  function textoTema(t) { return nombreTema(t.piel) + (t.modo === "omision" ? " · solo para quien no ha elegido" : " · para todos (evento)") + (t.hasta ? " · hasta " + fecha(t.hasta) : " · sin fecha de fin"); }
  function temaGlobal(el) {
    var elegido = null, estado = h("p", { class: "mn-aviso-actual mn-tema-actual", text: "Revisando el tema actual…" });
    var rejilla = h("div", { class: "mn-temas", role: "radiogroup", "aria-label": "Tema" });
    TEMAS.forEach(function (x) {
      var vista = x[0] === "clasico" ? h("span", { class: "mn-tema-vista clasica", "aria-hidden": "true" }) : x[0] === "auto" ? h("span", { class: "mn-tema-vista auto", "aria-hidden": "true", text: "🗓️" }) :
        h("img", { class: "mn-tema-vista", src: "img/pieles/vista-" + x[0] + ".webp", srcset: "img/pieles/vista-" + x[0] + ".webp 480w, img/pieles/vista-" + x[0] + "-2x.webp 960w", sizes: "180px", width: "480", height: "270", alt: "", loading: "lazy" });
      var b = h("button", { type: "button", role: "radio", "aria-checked": "false", "data-tema": x[0], onclick: function () { elegido = x[0]; Array.prototype.forEach.call(rejilla.children, function (o) { o.setAttribute("aria-checked", o === b ? "true" : "false"); }); } }, [vista, h("b", { text: x[1] })]);
      rejilla.appendChild(b);
    });
    var modos = h("div", { class: "mn-tonos", role: "radiogroup", "aria-label": "Quién lo ve" });
    [["forzar", "🎉 Todos, aunque hayan elegido otro (evento)"], ["omision", "✨ Solo quien no ha elegido tema"]].forEach(function (x, i) { modos.appendChild(h("label", null, [h("input", { type: "radio", name: "mn-tema-modo", value: x[0], checked: i === 0 }), " " + x[1]])); });
    var dur = h("select", { "aria-label": "Duración del tema" });
    [[0, "Hasta que lo quite"], [6, "6 horas"], [24, "1 día"], [72, "3 días"], [168, "1 semana"], [336, "2 semanas"], [720, "30 días"]].forEach(function (x) { dur.appendChild(h("option", { value: x[0], text: x[1] })); });
    var hist = h("ul", { class: "mn-mini" });
    function pon(piel) {
      if (piel && !elegido) { aviso("Elige un tema.", true); rejilla.querySelector("button").focus(); return; }
      rpc("adm_tema", { p_piel: piel ? elegido : "", p_modo: (el.querySelector("input[name=mn-tema-modo]:checked") || {}).value || "forzar", p_horas: +dur.value })
        .then(function () {
          aviso(piel ? "Listo: " + nombreTema(elegido) + " ya es el tema de Mitopía. Cada jugador lo ve en menos de un minuto." : "Tema quitado: cada quien vuelve a ver el suyo.");
          avisaAlMundo(); actual();
        }).catch(function (e) { aviso(e.message, true); });
    }
    function actual() {
      rpc("tema_vigente").then(function (t) { estado.textContent = t && t.piel ? "Ahora: " + textoTema(t) : "Ahora no hay tema para todos: cada quien ve el que eligió (o el Principal)."; }).catch(function (e) { estado.textContent = "No se pudo leer el tema actual: " + e.message; });
      rpc("adm_temas").then(function (as) {
        hist.innerHTML = ""; var ahora = Date.now();
        (as || []).slice(0, 5).forEach(function (a) { var vivo = !a.hasta || new Date(a.hasta).getTime() > ahora; hist.appendChild(h("li", null, [h("b", { text: (vivo ? "● " : "") + nombreTema(a.piel) + (a.modo === "omision" ? " (sin forzar)" : " (evento)") }), h("small", { text: fecha(a.desde) + (a.hasta ? " → " + fecha(a.hasta) : " · sin fecha de fin") })])); });
        if (!hist.children.length) hist.appendChild(h("li", null, [h("small", { text: "Todavía no has puesto ningún tema para todos." })]));
      }).catch(function () {});
    }
    el.appendChild(estado);
    el.appendChild(h("div", { class: "mn-form" }, [rejilla, h("div", { class: "fila" }, [modos, dur]),
      h("div", { class: "fila" }, [boton("Poner este tema", "verde-b", function () { pon(true); }), boton("Quitar (cada quien ve el suyo)", "gris", function () { pon(false); })])]));
    el.appendChild(h("p", { class: "nota", text: "«Todos» cambia el portal de cada persona mientras dure; al terminar, cada quien vuelve a su tema. «Solo quien no ha elegido» cambia el tema de siempre sin tocar a quien ya escogió el suyo. Llega a todos, con cuenta o sin ella, en menos de 3 minutos." }));
    el.appendChild(h("details", { class: "mn-tabla-datos" }, [h("summary", { text: "Temas anteriores" }), hist]));
    actual();
  }
  var CARGA = { resumen: cargaResumen, jugadores: cargaJugadores, moderacion: cargaModeracion, avisos: cargaAvisos };
  APARTE.forEach(function (p) { CARGA[p.id] = function () { p.carga(piezas(), paneles[p.id]); }; });

  /* ---------- arranque: el servidor confirma que esta sesión es de JROV ---------- */
  function sinNube(t) {
    barra.querySelector(".mn-punto").className = "mn-punto no"; barra.querySelector(".mn-estado-t").textContent = t;
    PEST.forEach(function (p) { if (p[0] !== "local") { paneles[p[0]].innerHTML = ""; paneles[p[0]].appendChild(h("p", { class: "mn-error", text: t })); } });
  }
  (function espera(n) {
    if (window.MitopiaNube) {
      if (!MitopiaNube.activo) return sinNube("Esta copia de Mitopía no tiene conexión con el Mundo en línea. Solo funciona la pestaña «Este dispositivo».");
      return MitopiaNube.listo().then(function (r) {
        if (!r || !r.cliente) { var e = MitopiaNube.estado(); return sinNube("No se pudo conectar con el servidor" + (e.detalle ? ": " + e.detalle : ".")); }
        C = r.cliente; cache.yo = r.yo && r.yo.id;
        return rpc("es_admin").then(function (si) {
          if (si !== true) return sinNube("El servidor no reconoce esta sesión como administradora.");
          barra.querySelector(".mn-punto").className = "mn-punto si";
          barra.querySelector(".mn-estado-t").textContent = "Sesión de JROV verificada por el servidor ✓";
          var act = PEST.filter(function (p) { return !paneles[p[0]].hidden; })[0][0]; abre(act, false);
          if (act !== "resumen") rpc("adm_resumen").then(function (x) { cache.resumen = x; marca("moderacion", (x.alertas | 0) + (x.reportes | 0)); }).catch(function () {});
        });
      }).catch(function (e) { sinNube("No se pudo conectar con el servidor: " + (e && e.message || e)); });
    }
    if (n > 80) return sinNube("No se pudo cargar la conexión con el Mundo en línea.");
    setTimeout(function () { espera(n + 1); }, 100);
  })(0);
}
})();
