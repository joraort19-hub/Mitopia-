/* Mitopía · Mundo en línea: jugadores, perfiles, muro, regalos y salón de la fama mundial (v21.0) */
(function () {
  "use strict";
  var raiz = document.getElementById("jugadores-dyn"); if (!raiz) return;
  var N = window.MitopiaNube, Q = new URLSearchParams(location.search), MD = window.MDAT || {};
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function caja(titulo, id) { var s = el("section", "caja"); if (id) s.id = id; s.appendChild(el("h2", null, titulo)); var i = el("div", "in"); s.appendChild(i); raiz.appendChild(s); return i; }
  function hace(f) {
    var s = Math.max(0, (Date.now() - new Date(f).getTime()) / 1000);
    return s < 90 ? "hace un momento" : s < 3600 ? "hace " + Math.round(s / 60) + " min" : s < 86400 ? "hace " + Math.round(s / 3600) + " h" : "hace " + Math.round(s / 86400) + " d";
  }
  function aviso(t, mal) { var a = document.getElementById("aviso"); if (!a) return; a.textContent = t; a.hidden = false; a.classList.toggle("mal", !!mal); }
  function nombreJuego(j) { var x = (MD.juegos || {})[j]; return x && x[0] || j; }
  function nombreObjeto(o) { var x = (MD.com || {})[o]; return x && x[0] || o; }
  function ico(o, t) { try { return window.MITOPIA_CLASICA.ico("com", o, t || 40); } catch (e) { return ""; } }
  function tarjeta(p, extra) {
    var a = el("a", "jug-tar"); a.href = "plaza.html?hoja=jugadores&j=" + encodeURIComponent(p.id);
    var im = el("img"); im.alt = ""; im.width = 88; im.height = 88; N.retrato(p.criatura || p.pet, im); a.appendChild(im);
    a.appendChild(el("b", null, p.nick)); a.appendChild(el("small", null, "Nivel " + (p.nivel || 1) + (extra ? " · " + extra : "")));
    return a;
  }

  if (!N || !N.activo) {
    var i0 = caja("El mundo en línea aún no está encendido");
    i0.innerHTML = "<p>Esta copia de Mitopía todavía no está conectada a un servidor, así que cada quien juega en su propio dispositivo.</p><p>Quien administra el sitio puede encenderlo en unos minutos siguiendo la guía <b>SUPABASE.md</b> del repositorio. Mientras tanto puedes probar la <a href=\"plaza.html\">Plaza en vivo</a> entre pestañas.</p>";
    return;
  }
  var ESTADO = window.MITOPIA_ESTADO;
  /* Deja pasar lo que contestó el servidor; si contestó una falla, la explica en `lugar` y ahí se queda. */
  function oFalla(lugar, otraVez) {
    return function (r) {
      if (!r.error) return r;
      ESTADO.fallo(lugar, r.error, { chica: true, alReintentar: otraVez });
      return new Promise(function () { /* ya no hay nada que pintar */ });
    };
  }

  function pideClave(msg) {
    raiz.innerHTML = "";
    var i = caja("Conecta tu cuenta al mundo en línea");
    i.appendChild(el("p", null, "Para que otros jugadores te vean, escribe la contraseña de tu cuenta de Mitopía. Solo se pide una vez en este dispositivo."));
    if (msg) { var m = el("p", "jug-error", msg); i.appendChild(m); }
    var f = el("form", "plz-form"); var inp = el("input"); inp.type = "password"; inp.autocomplete = "current-password"; inp.placeholder = "Tu contraseña de Mitopía"; inp.setAttribute("aria-label", "Contraseña"); inp.required = true;
    var b = el("button", "btn", "Conectar"); b.type = "submit"; f.appendChild(inp); f.appendChild(b); i.appendChild(f);
    i.appendChild(el("p", "plz-nota", "Tu contraseña no viaja tal cual: se convierte en una llave cifrada antes de salir de tu dispositivo."));
    f.addEventListener("submit", function (e) { e.preventDefault(); b.disabled = true; b.textContent = "Conectando…"; N.conectar(inp.value).then(function (r) { if (r) location.reload(); else { pideClave(N.estado().detalle || "No se pudo conectar."); } }); });
  }

  function empieza() {
    ESTADO.pon(raiz, "espera", { texto: "Conectando con el Mundo en línea.", alReintentar: empieza });
    N.listo().then(function (r) {
      var st = N.estado();
      if (!r && st.estado === "falta-clave") return pideClave(st.detalle);
      if (!r) { ESTADO.sinMundo(raiz, { para: "conocer a otros jugadores", alReintentar: empieza }); return; }
      raiz.innerHTML = "";
      if (Q.get("j")) return perfil(r.cliente, r.yo, Q.get("j"));
      portada(r.cliente, r.yo);
    });
  }
  empieza();

  /* ---------- portada ---------- */
  function portada(C, YO) {
    var res = el("div", "jug-resumen"); raiz.appendChild(res);
    C.rpc("mitopia_resumen").then(function (r) { var d = r.data || {}; res.innerHTML = ""; [["🌍", d.jugadores, "jugadores en Mitopía"], ["☀️", d.hoy, "vinieron hoy"], ["💌", d.mensajes, "mensajes hoy"]].forEach(function (x) { var c = el("div", "jug-dato"); c.appendChild(el("span", null, x[0])); c.appendChild(el("b", null, String(x[1] == null ? "–" : x[1]))); c.appendChild(el("small", null, x[2])); res.appendChild(c); }); });

    var iv = caja("En línea ahora"), lista = el("div", "jug-grid"); iv.appendChild(lista);
    function pintaGente() {
      var g = N.gente(), ids = Object.keys(g).filter(function (k) { return !g[k].yo; });
      lista.innerHTML = "";
      if (!ids.length) { lista.appendChild(el("p", "plz-nota", "Por ahora solo estás tú. Cuando alguien más abra Mitopía aparecerá aquí, con el lugar donde anda.")); return; }
      ids.slice(0, 60).forEach(function (k) { var p = g[k]; var t = tarjeta(p, ""); var d = el("a", "jug-donde", "📍 " + (p.t || p.p)); d.href = p.u; t.appendChild(d); lista.appendChild(t); });
    }
    pintaGente(); N.on("gente", pintaGente);
    var pz = el("p"); pz.innerHTML = '<a class="btn" href="plaza.html">💬 Ir a la Plaza en vivo</a>'; iv.appendChild(pz);

    var bz = caja("Tu buzón de regalos", "buzon"); buzon(C, YO, bz);

    var bs = caja("Buscar jugador"), f = el("form", "plz-form"), q = el("input"); q.type = "search"; q.placeholder = "Nombre de jugador"; q.setAttribute("aria-label", "Nombre de jugador"); q.maxLength = 20;
    var bb = el("button", "btn", "Buscar"); bb.type = "submit"; f.appendChild(q); f.appendChild(bb); bs.appendChild(f); var rs = el("div", "jug-grid"); bs.appendChild(rs);
    f.addEventListener("submit", function (e) { e.preventDefault(); var t = N.texto(q.value, 20).replace(/[%_\\,()]/g, ""); if (t.length < 2) return; C.from("perfiles").select("id,nick,nivel,criatura").ilike("nick", "%" + t + "%").limit(24).then(oFalla(rs, function () { f.requestSubmit(); })).then(function (r) { rs.innerHTML = ""; (r.data || []).forEach(function (p) { rs.appendChild(tarjeta(p)); }); if (!(r.data || []).length) rs.appendChild(el("p", "plz-nota", "No encontré a nadie con ese nombre.")); }); });

    var rc = caja("Llegaron hace poco"), rg = el("div", "jug-grid"); rc.appendChild(rg);
    function recientes() { C.from("perfiles").select("id,nick,nivel,criatura,visto").order("visto", { ascending: false }).limit(24).then(oFalla(rg, recientes)).then(function (r) { rg.innerHTML = ""; (r.data || []).forEach(function (p) { if (p.id !== YO.id) rg.appendChild(tarjeta(p, hace(p.visto))); }); if (!rg.children.length) rg.appendChild(el("p", "plz-nota", "Aún no hay más jugadores registrados.")); }); }
    recientes();

    var fm = caja("Salón de la fama mundial"), sel = el("select"), cat = el("select"); sel.setAttribute("aria-label", "Juego"); cat.setAttribute("aria-label", "Tabla");
    [["", "Sin talento"], ["1", "Con talento"]].forEach(function (c) { var o = el("option", null, c[1]); o.value = c[0]; cat.appendChild(o); });
    Object.keys(MD.juegos || {}).forEach(function (j) { var o = el("option", null, nombreJuego(j)); o.value = j; sel.appendChild(o); });
    fm.appendChild(sel); fm.appendChild(cat); var tb = el("ol", "jug-fama"); fm.appendChild(tb);
    fm.appendChild(el("p", "plz-nota", "Cada partida la cronometra el servidor: solo entran los récords que se juegan conectado y que son posibles en el tiempo jugado. Las partidas con talento tienen su propia tabla."));
    function fama() { C.from("records").select("puntos,fecha,jugador,perfiles(nick,nivel)").eq("juego", sel.value)[cat.value ? "neq" : "eq"]("talento", "").order("puntos", { ascending: false }).limit(10).then(oFalla(tb, fama)).then(function (r) { tb.innerHTML = ""; (r.data || []).forEach(function (x) { var li = el("li"); var a = el("a", null, (x.perfiles || {}).nick || "Jugador"); a.href = "plaza.html?hoja=jugadores&j=" + x.jugador; li.appendChild(a); li.appendChild(el("b", null, Number(x.puntos).toLocaleString("es-MX") + " pts")); if (x.jugador === YO.id) li.classList.add("yo"); tb.appendChild(li); }); if (!tb.children.length) tb.appendChild(el("li", "vacio", "Nadie ha marcado récord aquí todavía. ¡Sé la primera persona!")); }); }
    sel.addEventListener("change", fama); cat.addEventListener("change", fama); fama();
    if (location.hash === "#buzon") setTimeout(function () { var b = document.getElementById("buzon"); b && b.scrollIntoView(); }, 300);
  }

  /* ---------- buzón ---------- */
  function buzon(C, YO, cont) {
    C.from("regalos").select("id,objeto,cantidad,nota,creado,de,perfiles!regalos_de_fkey(nick)").eq("para", YO.id).is("reclamado", null).order("creado", { ascending: false }).limit(50).then(oFalla(cont, function () { buzon(C, YO, cont); })).then(function (r) {
      var rs = r.data || []; cont.innerHTML = "";
      if (!rs.length) { cont.appendChild(el("p", "plz-nota", "No tienes regalos pendientes. Los regalos que te envíen aparecerán aquí.")); return; }
      var ul = el("ul", "jug-regalos");
      rs.forEach(function (g) { var li = el("li"); var ic = el("span"); ic.innerHTML = ico(g.objeto, 36); li.appendChild(ic); var de = el("span", null, g.cantidad + " × " + nombreObjeto(g.objeto) + " de " + ((g.perfiles || {}).nick || "alguien")); if (g.nota) de.insertAdjacentHTML("beforeend", ": «" + window.MITOPIA_CLASICA.calcomanias.enTexto(N.amable(g.nota, 80)) + "»"); li.appendChild(de); ul.appendChild(li); });
      cont.appendChild(ul);
      var b = el("button", "btn", "Recibir " + (rs.length === 1 ? "el regalo" : "los " + rs.length + " regalos")); b.type = "button"; cont.appendChild(b);
      b.addEventListener("click", function () {
        b.disabled = true;
        N.sincronizaAhora().then(function (alDia) { return alDia ? C.rpc("reclamar_regalos") : { error: { message: "tu partida se está poniendo al día con la nube, intenta otra vez en un momento" } }; }).then(function (x) {
          if (x.error || !x.data || !x.data.ok) { aviso("No se pudieron recibir: " + ((x.error || {}).message || "intenta de nuevo"), true); b.disabled = false; return; }
          var L = N.local(), M = window.MITOPIA_CLASICA, d = M.lee(L.uid), n = 0;
          (x.data.regalos || []).forEach(function (g) { n += g.cantidad | 0; });
          if (x.data.inv && typeof x.data.inv === "object") d.inv = x.data.inv;
          d.last = Date.now(); M.escribe(L.uid, d); N.anotaVersion(x.data.version);
          location.replace("plaza.html?hoja=jugadores&recibidos=" + n + "#buzon");
        });
      });
    });
    if (Q.get("recibidos")) aviso("¡Listo! Guardaste " + Q.get("recibidos") + " objetos de regalo en tu mochila.");
  }

  /* ---------- perfil de otro jugador ---------- */
  function perfil(C, YO, id) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) { raiz.appendChild(el("p", null, "Ese jugador no existe.")); return; }
    C.from("perfiles").select("id,nick,nivel,criatura,criaturas,lema,visto,creado,tarjeta").eq("id", id).maybeSingle().then(oFalla(raiz, empieza)).then(function (r) {
      var p = r.data; if (p) p.criatura = N.limpiaPet(p.criatura); else { caja("No encontré a ese jugador").appendChild(el("p", null, "Puede que haya cerrado su cuenta.")); return; }
      var soy = p.id === YO.id, enl = N.gente()[p.id];
      document.title = p.nick + " · Mitopía";
      var h1 = document.querySelector(".titulo-pag h1"); if (h1) h1.textContent = p.nick;
      var cab = caja(soy ? "Así te ven los demás" : "Perfil de " + p.nick), fila = el("div", "jug-perfil"); cab.appendChild(fila);
      var im = el("img"); im.alt = (p.criatura && p.criatura.name) || ""; im.width = 200; im.height = 200; N.retrato(p.criatura, im); fila.appendChild(im);
      var dd = el("div"); fila.appendChild(dd);
      var nom = el("h3", null, p.nick), tj = p.tarjeta || {}; nom.insertAdjacentHTML("afterbegin", window.MITOPIA_CLASICA.medallon(tj.avatar, 56, tj.marco));
      dd.appendChild(nom); dd.appendChild(el("p", null, "Nivel " + p.nivel + " · " + p.criaturas + (p.criaturas === 1 ? " Mitpet" : " Mitpets") + (p.criatura ? " · con " + p.criatura.name : "")));
      dd.appendChild(el("p", "plz-nota", enl ? "🟢 En línea ahora: " + (enl.t || enl.p) : "Visto " + hace(p.visto) + " · en Mitopía desde el " + MITOPIA_VOZ.dia(p.creado)));
      if (p.lema) dd.appendChild(el("p", "jug-lema", "«" + N.amable(p.lema, 80) + "»"));
      if (soy) {
        var fl = el("form", "plz-form"), il = el("input"); il.maxLength = 80; il.value = p.lema || ""; il.placeholder = "Tu lema (lo verán los demás)"; il.setAttribute("aria-label", "Tu lema");
        var bl = el("button", "btn", "Guardar lema"); bl.type = "submit"; fl.appendChild(il); fl.appendChild(bl); dd.appendChild(fl);
        N.respeta("silencio", fl, [fl], "Por ahora no se puede cambiar el lema.");
        fl.addEventListener("submit", function (e) { e.preventDefault(); C.from("perfiles").update({ lema: N.amable(il.value, 80) }).eq("id", YO.id).then(function (x) { aviso(x.error ? "No se guardó: " + x.error.message : "Lema guardado.", !!x.error); }); });
      } else if (enl) { var ap = el("a", "btn", "Ir a donde está"); ap.href = enl.u; dd.appendChild(ap); }
      muro(C, YO, p, soy);
      if (!soy) { regalar(C, YO, p); trueque239(p); reportar(C, YO, p); }
      var vr = el("p"); var va = el("a", null, "← Volver al mundo en línea"); va.href = "plaza.html?hoja=jugadores"; vr.appendChild(va); raiz.appendChild(vr);
    });
  }
  function muro(C, YO, p, soy) {
    var m = caja(soy ? "Tu muro" : "Muro de " + p.nick), lista = el("ul", "jug-muro");
    if (!soy || true) {
      var f = el("form", "plz-form"), i = el("input"); i.maxLength = 160; i.placeholder = soy ? "Escribe algo en tu muro" : "Déjale un mensaje amable a " + p.nick; i.setAttribute("aria-label", "Mensaje");
      var b = el("button", "btn", "Publicar"); b.type = "submit"; f.appendChild(i); f.appendChild(b); m.appendChild(f);
      N.respeta("silencio", f, [f], "Por ahora nadie puede escribir, pero puedes seguir jugando.");
      window.MITOPIA_CLASICA.calcomanias.pon(f, i);
      f.addEventListener("submit", function (e) { e.preventDefault(); var t = N.amable(i.value, 160); if (!t) return; b.disabled = true; C.from("muro").insert({ para: p.id, texto: t }).then(function (x) { b.disabled = false; if (x.error) aviso(x.error.message, true); else { i.value = ""; carga(); } }); });
    }
    m.appendChild(lista);
    function carga() {
      C.from("muro").select("id,texto,creado,de,perfiles!muro_de_fkey(nick,criatura)").eq("para", p.id).order("creado", { ascending: false }).limit(40).then(oFalla(lista, carga)).then(function (r) {
        lista.innerHTML = "";
        (r.data || []).forEach(function (x) {
          var li = el("li"), im = el("img"); im.alt = ""; im.width = 40; im.height = 40; N.retrato((x.perfiles || {}).criatura, im); li.appendChild(im);
          var tx = el("div"), a = el("a", null, (x.perfiles || {}).nick || "Jugador"); a.href = "plaza.html?hoja=jugadores&j=" + x.de; tx.appendChild(a); tx.appendChild(el("time", null, " · " + hace(x.creado))); var dice = el("p"); dice.innerHTML = window.MITOPIA_CLASICA.calcomanias.enTexto(N.amable(x.texto, 160)); tx.appendChild(dice); li.appendChild(tx);
          if (soy || x.de === YO.id) { var bo = el("button", "jug-borrar", "Borrar"); bo.type = "button"; bo.addEventListener("click", function () { C.from("muro").delete().eq("id", x.id).then(carga); }); li.appendChild(bo); }
          lista.appendChild(li);
        });
        if (!lista.children.length) lista.appendChild(el("li", "vacio", "Todavía no hay mensajes."));
      });
    }
    carga();
  }
  /* (v23.9) trueques y retos con este jugador; en pausa no se ofrecen (v32.0) */
  function trueque239(p) {
    var q = "plaza.html?hoja=trueques&nick=" + encodeURIComponent(p.nick);
    var hay = [["trueques", "Proponer un trueque", q], ["retos", "Retarle en un juego", q + "#retos"]].filter(function (x) { return !window.MITOPIA_MUNDO.cerrado(x[0]); });
    if (!hay.length) return;
    var g = caja("Para hacer con " + p.nick), f = el("p", "fila");
    hay.forEach(function (x, i) { var a = el("a", i ? "btn" : "btn verde-b", x[1]); a.href = x[2]; f.appendChild(a); });
    g.appendChild(f);
  }
  function regalar(C, YO, p) {
    var g = caja("Enviar un regalo a " + p.nick), L = N.local(), d = window.MITOPIA_CLASICA.lee(L.uid) || {}, inv = d.inv || {};
    var ids = Object.keys(inv).filter(function (k) { return (inv[k] | 0) > 0 && (MD.com || {})[k]; });
    if (!ids.length) { g.appendChild(el("p", "plz-nota", "No tienes comida en tu mochila para regalar. Consigue algo en el Supermercado o en las diarias.")); return; }
    var f = el("form", "jug-regalo"), s = el("select"); s.setAttribute("aria-label", "Objeto");
    ids.forEach(function (k) { var o = el("option", null, nombreObjeto(k) + " (tienes " + inv[k] + ")"); o.value = k; s.appendChild(o); });
    var cn = el("select"); cn.setAttribute("aria-label", "Cantidad"); [1, 2, 3, 4, 5].forEach(function (n) { var o = el("option", null, "× " + n); o.value = n; cn.appendChild(o); });
    var nt = el("input"); nt.maxLength = 80; nt.placeholder = "Nota (opcional)"; nt.setAttribute("aria-label", "Nota");
    var b = el("button", "btn", "Enviar regalo 🎁"); b.type = "submit";
    [s, cn, nt, b].forEach(function (x) { f.appendChild(x); }); g.appendChild(f);
    N.respeta("silencio", f, [nt], "Los regalos sí se pueden mandar, sin nota.");
    N.respeta("regalos", f, [f], "Los que ya te mandaron siguen en tu buzón.");
    N.respeta("congelado", f, [f], "");
    window.MITOPIA_CLASICA.calcomanias.pon(f, nt, { soloEscribe: true });
    g.appendChild(el("p", "plz-nota", "El objeto sale de tu partida guardada en la nube (el servidor revisa que lo tengas) y le llega a " + p.nick + " a su buzón. Máximo 15 regalos al día."));
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var k = s.value, n = Math.max(1, Math.min(5, +cn.value || 1)), d2 = window.MITOPIA_CLASICA.lee(L.uid);
      if (((d2.inv || {})[k] | 0) < n) { aviso("No tienes suficientes.", true); return; }
      b.disabled = true;
      N.sincronizaAhora().then(function (ok) {
        if (!ok) { b.disabled = false; aviso("No se pudo poner al día tu partida con la nube. Intenta otra vez en un momento.", true); return; }
        return C.rpc("enviar_regalo", { p_para: p.id, p_objeto: k, p_cantidad: n, p_nota: N.amable(nt.value, 80) }).then(function (x) {
          if (x.error || !x.data || !x.data.ok) { b.disabled = false; aviso((x.error || {}).message || "No se pudo enviar.", true); return; }
          var d3 = window.MITOPIA_CLASICA.lee(L.uid); d3.inv = d3.inv || {};
          if (x.data.quedan > 0) d3.inv[k] = x.data.quedan; else delete d3.inv[k];
          d3.last = Date.now(); window.MITOPIA_CLASICA.escribe(L.uid, d3); N.anotaVersion(x.data.version);
          location.replace("plaza.html?hoja=jugadores&j=" + p.id + "&enviado=" + encodeURIComponent(k));
        });
      });
    });
    if (Q.get("enviado")) aviso("¡Regalo enviado a " + p.nick + "!");
  }
  function reportar(C, YO, p) {
    var d = el("details", "caja plz-reglas"); d.appendChild(el("summary", null, "Reportar a " + p.nick)); var i = el("div", "in"); d.appendChild(i); raiz.appendChild(d);
    var f = el("form", "jug-regalo"), s = el("select"); s.setAttribute("aria-label", "Motivo");
    [["groserias", "Groserías"], ["datos_personales", "Pide o comparte datos personales"], ["acoso", "Acoso o burlas"], ["spam", "Mensajes repetidos"], ["otro", "Otro"]].forEach(function (x) { var o = el("option", null, x[1]); o.value = x[0]; s.appendChild(o); });
    var t = el("input"); t.maxLength = 300; t.placeholder = "¿Qué pasó? (opcional)"; t.setAttribute("aria-label", "Detalle"); var b = el("button", "btn", "Enviar reporte"); b.type = "submit";
    [s, t, b].forEach(function (x) { f.appendChild(x); }); i.appendChild(f);
    var nota = el("p", "plz-nota", "Nunca le decimos a nadie quién avisó. Las reglas y tus reportes están en el "), re = el("a", null, "Reglamento");
    re.href = "ayuda.html?hoja=reglamento"; nota.appendChild(re); nota.appendChild(document.createTextNode(".")); i.appendChild(nota);
    f.addEventListener("submit", function (e) { e.preventDefault(); b.disabled = true; C.from("reportes").insert({ sobre: p.id, motivo: s.value, texto: N.texto(t.value, 300) }).then(function (x) {
      b.disabled = false; aviso(x.error ? x.error.message : "Gracias por avisar. Lo vamos a revisar y aquí mismo te contestaremos.", !!x.error);
      if (!x.error) { f.reset(); d.open = false; }
    }); });
  }
})();
