/* Mitopía · Plaza en vivo (v20.9)
   Presencia, charla y gestos entre jugadores. No guarda nada en ningún servidor:
   los mensajes solo viajan a quienes están en la misma sala en ese momento. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var raiz = $("#plaza-dyn"); if (!raiz) return;
  var CFG = window.MITOPIA_SOCIAL || {};
  var SALAS = [
    { id: "plaza", n: "Plaza central", d: "Para saludar y platicar de todo" },
    { id: "mercado", n: "Rincón del mercado", d: "Tiendas, trueques y hallazgos" },
    { id: "juegos", n: "Salón de juegos", d: "Récords, trucos y retos" },
    { id: "nuevos", n: "Bienvenida", d: "Dudas de quienes acaban de llegar" }
  ];
  var FRASES = ["¡Hola a todos!", "¡Qué lindo Mitpet!", "¿Alguien quiere jugar?", "Gracias ♡", "¡Felicidades!", "Ya me voy, ¡hasta luego!"];
  var GESTOS = {
    saludo: ["👋", "Saludar", "saluda a", "Saludaste a", "te saluda"],
    abrazo: ["🤗", "Abrazar", "abraza a", "Abrazaste a", "te abraza"],
    corazon: ["💗", "Mandar un corazón", "le manda un corazón a", "Le mandaste un corazón a", "te manda un corazón"],
    estrella: ["🌟", "Regalar una estrella", "le regala una estrella a", "Le regalaste una estrella a", "te regala una estrella"]
  };
  var MAX_TXT = 160, MAX_GENTE = 60, LATIDO = 25000, CADUCA = 65000;

  /* ---------- quién soy ---------- */
  function lee(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  var uid = null; try { uid = sessionStorage.getItem("mitopia_sesion_tmp") || localStorage.getItem("mitopia_sesion"); } catch (e) {}
  var cuenta = uid && (lee("mitopia_cuentas") || {})[uid];
  /* la cuenta administradora (JROV) no está en mitopia_cuentas */
  try { if (window.MITOPIA_CLASICA && MITOPIA_CLASICA.admin && MITOPIA_CLASICA.admin()) { uid = "admin-jrov"; cuenta = { uid: uid, nick: "JROV" }; } } catch (e) {}
  var datos = uid && ((window.MITOPIA_CLASICA && MITOPIA_CLASICA.lee && MITOPIA_CLASICA.lee(uid)) || lee("mitopia_v1:" + uid)) || {};
  var mp = uid && lee("mitopia_v1:" + uid + ":pets") || { pets: datos.pets || [], active: datos.active || 0 };
  var miPet = (mp.pets || [])[mp.active || 0] || (mp.pets || [])[0] || null;
  var YO = Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4);
  var silenciados = lee("mitopia_plaza_sil") || {};

  /* ---------- limpieza de lo que llega y de lo que sale ---------- */
  var RE_ID = /^[a-z0-9_-]{1,40}$/, RE_COL = /^#[0-9a-fA-F]{3,8}$/;
  function nombre(s, n) { return String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f<>&"'`]/g, "").replace(/\s+/g, " ").trim().slice(0, n); }
  function limpiaPet(p) {
    if (!p || typeof p !== "object" || !RE_ID.test(p.species || "")) return null;
    var o = { species: p.species, name: nombre(p.name, 16) || "Mitpet", acc: {}, needs: { h: 80, e: 80, f: 80, l: 80 }, born: 0 };
    ["c1", "c2", "c3", "eye"].forEach(function (k) { if (RE_COL.test(p[k] || "")) o[k] = p[k]; });
    ["pattern", "eyes", "mouth", "persona"].forEach(function (k) { if (RE_ID.test(p[k] || "")) o[k] = p[k]; });
    o.cheeks = !!p.cheeks;
    o.size = Math.min(1.4, Math.max(.6, +p.size || 1)); o.build = Math.min(1.4, Math.max(.6, +p.build || 1));
    /* v25.6: los Mitpets ya no llevan nada puesto; «acc» viaja siempre vacío */
    return o;
  }
  var FEO = /\b(put[oa]s?|pendej[oa]s?|cabr[oó]n(?:es)?|ching\w*|verga\w*|mierda\w*|culer[oa]s?|maric\w*|zorra|perra|idiota|est[uú]pid[oa]s?|imb[eé]cil(?:es)?|fuck\w*|shit\w*|bitch\w*|asshole\w*|nigg\w*|porn\w*|sexo)\b/gi;
  function limpiaTexto(s) {
    s = String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f​-‏‪-‮]/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_TXT);
    s = s.replace(/(?:https?:\/\/|www\.)\S+/gi, "✿✿✿").replace(/\S+@\S+\.\S+/g, "✿✿✿").replace(/(?:\d[\s.-]?){7,}/g, "✿✿✿ ");
    return s.replace(FEO, function (m) { return "✿".repeat(Math.min(6, m.length)); }).trim();
  }

  /* ---------- dibujo ---------- */
  function retrato(pet, img) {
    var R = window.MITOPIA_CLASICA && window.MITOPIA_CLASICA.retrato;
    if (!R || !pet) return;
    try { Promise.resolve(R(pet, { ch: true })).then(function (u) { if (u && typeof u === "string") img.src = u; }).catch(function () {}); } catch (e) {}
  }
  var HUEVO = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><ellipse cx="48" cy="54" rx="26" ry="32" fill="#fff6e4" stroke="#c9a56a" stroke-width="4"/><circle cx="39" cy="52" r="4" fill="#5a4630"/><circle cx="57" cy="52" r="4" fill="#5a4630"/><path d="M43 63q5 5 10 0" fill="none" stroke="#5a4630" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="60" r="4" fill="#ffb3c7" opacity=".8"/><circle cx="63" cy="60" r="4" fill="#ffb3c7" opacity=".8"/></svg>');

  function el(t, c, txt) { var e = document.createElement(t); if (c) e.className = c; if (txt != null) e.textContent = txt; return e; }

  /* ---------- sin cuenta ---------- */
  if (!cuenta || !miPet) {
    raiz.innerHTML = '<div class="caja"><h2>La plaza te espera</h2><div class="in plz-vacio"><p>Para entrar a la Plaza en vivo necesitas una cuenta y un Mitpet que te acompañe.</p><p><a class="btn" href="' + (cuenta ? "adoptar.html" : "entrar.html") + '">' + (cuenta ? "Adoptar un Mitpet" : "Entrar o crear cuenta") + "</a></p></div></div>";
    return;
  }
  var YO_DATOS = { n: nombre(cuenta.nick, 20) || "Jugador", l: Math.max(1, Math.min(999, +datos.level || 1)), p: limpiaPet(miPet) };

  /* ---------- transporte: Supabase Realtime o modo de prueba ---------- */
  var NUBE = window.MitopiaNube, enLinea = !!(NUBE && NUBE.activo);
  var cliente = null, canal = null, salaAct = null, estado = "conectando";
  function abre(sala, alRecibir, alEstado) {
    cierra();
    var tema = "mitopia-plaza-" + sala;
    if (enLinea) {
      /* en línea: cada evento pasa por la base de datos, que lo firma con la cuenta real */
      NUBE.listo().then(function (r) {
        if (salaAct !== sala) return;
        if (!r) { alEstado("sin-nube"); return; }
        cliente = r.cliente; YO = r.yo.id; YO_DATOS.id = r.yo.id; yo.nodo.dataset.id = YO;
        var cola = Promise.resolve();
        var llega = function (row, viejo) {
          if (!row || row.sala !== sala || row.de === YO) return;
          cola = cola.then(function () { return perfilDe(row.de); }).then(function (pf) {
            if (!pf || salaAct !== sala) return;
            var base = { u: row.de, id: row.de, n: pf.nick, l: pf.nivel, p: pf.criatura };
            if ((row.tipo === "msg" || row.tipo === "gesto") && !personas[row.de]) recibe(Object.assign({ t: "aqui" }, base));
            if (viejo && row.tipo === "hola") row = Object.assign({}, row, { tipo: "aqui" });
            recibe(Object.assign({ t: row.tipo, x: row.texto, g: row.texto, a: row.a, viejo: viejo }, base));
          });
        };
        var c = cliente.channel("mitopia-plaza-db-" + sala);
        c.on("postgres_changes", { event: "INSERT", schema: "public", table: "plaza", filter: "sala=eq." + sala }, function (m) { llega(m && m.new, false); });
        c.subscribe(function (st) {
          if (!canal || c !== canal.c) return;
          if (st === "SUBSCRIBED") {
            cliente.from("plaza").select("de,tipo,texto,a,creado,sala").eq("sala", sala).order("creado", { ascending: false }).limit(80).then(function (q) {
              var ahora = Date.now();
              (q.data || []).reverse().forEach(function (row) {
                var edad = ahora - new Date(row.creado).getTime();
                if ((row.tipo === "hola" || row.tipo === "aqui") && edad > CADUCA) return;
                if (row.tipo === "adios") return;
                llega(row, true);
              });
              cola.then(function () { alEstado("listo"); });
            });
          } else alEstado(st === "CLOSED" ? "cerrado" : st === "CHANNEL_ERROR" || st === "TIMED_OUT" ? "error" : "conectando");
        });
        canal = { c: c, envia: function (p) {
          var fila = { sala: sala, tipo: p.t, texto: p.t === "msg" ? String(p.x || "") : p.t === "gesto" ? String(p.g || "") : "", a: p.t === "gesto" ? p.a : null };
          return cliente.from("plaza").insert(fila).then(function (x) { if (x && x.error && p.t === "msg") linea("sis", null, x.error.message); });
        }, cierra: function () { try { cliente.removeChannel(c); } catch (e) {} } };
      });
    } else if ("BroadcastChannel" in window) {
      var b = new BroadcastChannel(tema);
      b.onmessage = function (e) { alRecibir(e.data); };
      canal = { c: b, envia: function (p) { try { b.postMessage(p); } catch (e) {} }, cierra: function () { try { b.close(); } catch (e) {} } };
      setTimeout(function () { alEstado("listo"); }, 0);
    } else alEstado("error");
  }
  var perfiles = {};
  function perfilDe(id) {
    if (!/^[0-9a-f-]{36}$/i.test(id || "")) return Promise.resolve(null);
    if (!perfiles[id]) perfiles[id] = cliente.from("perfiles").select("id,nick,nivel,criatura").eq("id", id).maybeSingle().then(function (r) { return r && r.data; }, function () { delete perfiles[id]; return null; });
    return perfiles[id];
  }
  function cierra() { if (canal) { try { canal.envia({ t: "adios", u: YO }); } catch (e) {} canal.cierra(); canal = null; } }

  /* ---------- interfaz ---------- */
  raiz.innerHTML = "";
  var aviso = el("div", "plz-modo"); raiz.appendChild(aviso);
  var salas = el("div", "plz-salas"); salas.setAttribute("role", "tablist"); salas.setAttribute("aria-label", "Salas"); raiz.appendChild(salas);
  var cuerpo = el("div", "plz-cuerpo"); raiz.appendChild(cuerpo);
  var cajaG = el("section", "caja plz-gente"); cajaG.innerHTML = '<h2>En la sala ahora <span class="etiq" id="plz-cuantos">1</span></h2>'; var gente = el("div", "in plz-lista"); gente.setAttribute("aria-live", "polite"); cajaG.appendChild(gente); cuerpo.appendChild(cajaG);
  var cajaC = el("section", "caja plz-charla"); cajaC.innerHTML = "<h2>Charla</h2>"; var cin = el("div", "in"); cajaC.appendChild(cin); cuerpo.appendChild(cajaC);
  var log = el("div", "plz-log"); log.setAttribute("role", "log"); log.setAttribute("aria-live", "polite"); log.tabIndex = 0; cin.appendChild(log);
  var chips = el("div", "plz-chips"); cin.appendChild(chips);
  FRASES.forEach(function (f) { var b = el("button", "plz-chip", f); b.type = "button"; b.addEventListener("click", function () { di(f); }); chips.appendChild(b); });
  var form = el("form", "plz-form"); form.autocomplete = "off";
  var inp = el("input"); inp.type = "text"; inp.maxLength = MAX_TXT; inp.placeholder = "Escribe algo amable…"; inp.setAttribute("aria-label", "Tu mensaje"); inp.enterKeyHint = "send";
  var btn = el("button", "btn", "Enviar"); btn.type = "submit"; form.appendChild(inp); form.appendChild(btn); cin.appendChild(form); window.MITOPIA_CLASICA.calcomanias.pon(form, inp);
  if (enLinea) {
    NUBE.respeta("silencio", chips, [chips, form], "Por ahora nadie puede escribir, pero sí mandar gestos y jugar.");
    NUBE.respeta("plaza", salas, [salas, cuerpo], "Mientras tanto, los juegos y las tierras siguen abiertos.");
  }
  var cuenta2 = el("p", "plz-nota"); cin.appendChild(cuenta2);
  var reglas = el("details", "caja plz-reglas"); reglas.innerHTML = '<summary>Reglas de la plaza y privacidad</summary><div class="in"><ul><li>Sé amable: aquí conviven personas de todas las edades.</li><li>No compartas tu nombre real, dirección, teléfono, escuela ni contraseñas. Los enlaces, correos y números largos se tapan solos.</li><li>Los mensajes se borran solos a los 10 minutos.</li><li>Cada nombre de la plaza lo confirma el servidor: nadie puede escribir haciéndose pasar por otra persona. Aun así, nadie del equipo de Mitopía te pedirá tu contraseña.</li><li>Si alguien te incomoda, toca su tarjeta y elige <b>Silenciar</b>: dejarás de ver sus mensajes en este dispositivo.</li><li>Para avisar a quien cuida Mitopía, toca su nombre y, al final de su perfil, abre <b>Reportar</b>. Todas las reglas están en el <a href="ayuda.html?hoja=reglamento">Reglamento</a>.</li></ul></div>'; raiz.appendChild(reglas);

  if (!enLinea) { var lis = reglas.querySelectorAll("li"); lis[2].textContent = "En modo de prueba los mensajes no se guardan: solo los ven las pestañas abiertas en este dispositivo."; lis[3].textContent = "En modo de prueba los nombres no se verifican. Nadie del equipo de Mitopía te pedirá tu contraseña."; }
  var personas = {};   // id -> {n,l,p,visto,nodo,burbuja,cuenta[]}
  function linea(cls, quien, txt, id) {
    var abajo = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
    var p = el("p", "plz-l " + cls);
    if (quien) { p.appendChild(id ? nombreConTarjeta(quien, id) : el("b", null, quien)); p.appendChild(document.createTextNode(" ")); }
    var dice = el("span"); dice.innerHTML = window.MITOPIA_CLASICA.calcomanias.enTexto(txt); p.appendChild(dice);
    p.appendChild(el("time", null, MITOPIA_VOZ.hora(new Date())));
    log.appendChild(p); while (log.children.length > 120) log.removeChild(log.firstChild);
    if (abajo || cls.indexOf("mio") >= 0) log.scrollTop = log.scrollHeight;
  }
  /* el portal enseña la tarjeta de viajero al tocarlo */
  function nombreConTarjeta(n, id) { var a = el("a", "plz-nom", n); a.href = "plaza.html?hoja=jugadores&j=" + id; a.title = "Ver quién es " + n; return a; }
  function burbuja(per, txt) {
    if (!per || !per.nodo) return;
    per.burbuja.innerHTML = window.MITOPIA_CLASICA.calcomanias.enTexto(txt); per.burbuja.hidden = false; per.nodo.classList.add("habla");
    clearTimeout(per.tb); per.tb = setTimeout(function () { per.burbuja.hidden = true; per.nodo.classList.remove("habla"); }, 6000);
  }
  function tarjeta(id, d, soyYo) {
    var t = el("div", "plz-per" + (soyYo ? " yo" : "")); t.dataset.id = id;
    var bu = el("div", "plz-bur"); bu.hidden = true; t.appendChild(bu);
    var im = el("img"); im.alt = ""; im.width = 96; im.height = 96; im.src = HUEVO; t.appendChild(im);
    t.appendChild(d.id && !soyYo ? nombreConTarjeta(d.n, d.id) : el("b", null, d.n));
    t.appendChild(el("small", null, (d.p ? d.p.name + " · " : "") + "Nivel " + d.l));
    if (soyYo) t.appendChild(el("span", "etiq", "tú"));
    else {
      var acc = el("div", "plz-acc");
      Object.keys(GESTOS).forEach(function (g) { var b = el("button", null, GESTOS[g][0]); b.type = "button"; b.title = GESTOS[g][1]; b.setAttribute("aria-label", b.title + " a " + d.n); b.addEventListener("click", function () { gesto(g, id); }); acc.appendChild(b); });
      var s = el("button", "plz-sil", "Silenciar"); s.type = "button"; s.addEventListener("click", function () { silencia(id); }); acc.appendChild(s);
      t.appendChild(acc);
    }
    retrato(d.p, im);
    return { nodo: t, burbuja: bu };
  }
  function clave(d) { return (d.n || "").toLowerCase(); }
  function pinta() {
    var ids = Object.keys(personas); $("#plz-cuantos").textContent = String(ids.length + 1);
    cuenta2.textContent = ids.length ? "" : "Aún no hay nadie más en esta sala. Deja la pestaña abierta o invita a alguien: aparecerá aquí en cuanto entre.";
  }
  function entra(id, d, anuncia) {
    var per = personas[id];
    if (per) { per.visto = Date.now(); return per; }
    if (Object.keys(personas).length >= MAX_GENTE) return null;
    var limpio = { n: nombre(d.n, 20) || "Jugador", l: Math.max(1, Math.min(999, +d.l || 1)), p: limpiaPet(d.p), id: /^[0-9a-f-]{36}$/i.test(d.id || "") ? d.id : "" };
    if (silenciados[clave(limpio)]) limpio.sil = true;
    var t = tarjeta(id, limpio, false); per = personas[id] = Object.assign(limpio, t, { visto: Date.now(), rafaga: [] });
    if (limpio.sil) per.nodo.classList.add("sil");
    gente.appendChild(per.nodo); pinta();
    if (anuncia && !limpio.sil) linea("sis", null, limpio.n + " entró a la sala.");
    return per;
  }
  function sale(id, anuncia) {
    var per = personas[id]; if (!per) return;
    if (per.nodo.parentNode) per.nodo.parentNode.removeChild(per.nodo); delete personas[id]; pinta();
    if (anuncia && !per.sil) linea("sis", null, per.n + " salió.");
  }
  function silencia(id) {
    var per = personas[id]; if (!per) return;
    per.sil = !per.sil; per.nodo.classList.toggle("sil", per.sil);
    if (per.sil) silenciados[clave(per)] = 1; else delete silenciados[clave(per)];
    try { localStorage.setItem("mitopia_plaza_sil", JSON.stringify(silenciados)); } catch (e) {}
    per.nodo.querySelector(".plz-sil").textContent = per.sil ? "Volver a escuchar" : "Silenciar";
    linea("sis", null, per.sil ? "Silenciaste a " + per.n + "." : "Vuelves a escuchar a " + per.n + ".");
  }

  function recibe(m) {
    if (!m || typeof m !== "object" || typeof m.u !== "string" || m.u === YO || m.u.length > 40) return;
    if (m.t === "adios") return sale(m.u, true);
    if (m.t === "hola" || m.t === "aqui") {
      var nuevo = !personas[m.u]; var per = entra(m.u, m, m.t === "hola" && !m.viejo);
      if (m.t === "hola" && !m.viejo && per && canal) setTimeout(function () { canal && canal.envia(Object.assign({ t: "aqui", u: YO }, YO_DATOS)); }, 200 + Math.random() * 900);
      return nuevo;
    }
    var p = personas[m.u]; if (!p) return;
    p.visto = Date.now();
    var ah = Date.now(); p.rafaga = p.rafaga.filter(function (x) { return ah - x < 10000; }); p.rafaga.push(ah);
    if (!m.viejo && p.rafaga.length > 6) { if (!p.sil) { p.sil = true; p.nodo.classList.add("sil"); linea("sis", null, p.n + " escribía demasiado rápido y quedó en silencio."); } return; }
    if (p.sil) return;
    if (m.t === "msg") { var x = limpiaTexto(m.x); if (x) { linea(m.viejo ? "antes" : "", p.n, x, p.id); if (!m.viejo) burbuja(p, x); } }
    else if (m.t === "gesto" && Object.prototype.hasOwnProperty.call(GESTOS, m.g)) {
      var a = m.a === YO ? "ti" : (personas[m.a] || {}).n; if (!a) return;
      linea("ges" + (m.a === YO ? " ami" : ""), null, GESTOS[m.g][0] + " " + p.n + " " + (m.a === YO ? GESTOS[m.g][4] : GESTOS[m.g][2] + " " + a) + "."); burbuja(p, GESTOS[m.g][0]);
      if (m.a === YO) { yo.nodo.classList.remove("brinca"); void yo.nodo.offsetWidth; yo.nodo.classList.add("brinca"); }
    }
  }

  var envios = [];
  function puedo() {
    var ah = Date.now(); envios = envios.filter(function (x) { return ah - x < 20000; });
    if (estado !== "listo") { linea("sis", null, "Todavía no hay conexión con la sala."); return false; }
    if (envios.length && ah - envios[envios.length - 1] < 1500 || envios.length >= 6) { linea("sis", null, "Un momentito: respira y vuelve a intentarlo en unos segundos."); return false; }
    envios.push(ah); return true;
  }
  function di(txt) {
    var x = limpiaTexto(txt); if (!x || !puedo()) return false;
    canal.envia({ t: "msg", u: YO, x: x }); linea("mio", YO_DATOS.n, x); burbuja(yo, x); return true;
  }
  function gesto(g, a) {
    var per = personas[a]; if (!per || !puedo()) return;
    canal.envia({ t: "gesto", u: YO, g: g, a: a }); linea("ges mio", null, GESTOS[g][0] + " " + GESTOS[g][3] + " " + per.n + ".");
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); if (di(inp.value)) inp.value = ""; inp.focus(); });

  var yo = tarjeta(YO, YO_DATOS, true);
  function sala(id) {
    salaAct = id; estado = "conectando";
    Object.keys(personas).forEach(function (k) { sale(k, false); });
    gente.innerHTML = ""; gente.appendChild(yo.nodo); log.innerHTML = ""; pinta();
    Array.prototype.forEach.call(salas.children, function (b) { var s = b.dataset.s === id; b.setAttribute("aria-selected", s ? "true" : "false"); b.classList.toggle("act", s); });
    var S = SALAS.filter(function (s) { return s.id === id; })[0];
    linea("sis", null, "Entrando a " + S.n + "…");
    abre(id, recibe, function (e) {
      if (salaAct !== id) return; var antes = estado; estado = e;
      if (e === "listo" && antes !== "listo") { linea("sis", null, "Estás en " + S.n + ". " + S.d + "."); canal.envia(Object.assign({ t: "hola", u: YO }, YO_DATOS)); }
      else if (e === "error") linea("sis", null, "No se pudo conectar con la sala. Revisa tu conexión; se volverá a intentar sola.");
      else if (e === "sin-nube") MITOPIA_ESTADO.sinMundo(log, { para: "platicar en la Plaza", chica: true, alReintentar: function () { sala(id); } });
      btn.disabled = e !== "listo";
    });
    try { sessionStorage.setItem("mitopia_plaza_sala", id); } catch (e) {}
  }
  SALAS.forEach(function (s) { var b = el("button", "plz-sala"); b.type = "button"; b.dataset.s = s.id; b.setAttribute("role", "tab"); b.appendChild(el("b", null, s.n)); b.appendChild(el("small", null, s.d)); b.addEventListener("click", function () { if (salaAct !== s.id) sala(s.id); }); salas.appendChild(b); });

  aviso.textContent = enLinea ? "" : "Modo de prueba: la plaza aún no está conectada a internet, así que solo verás a quien abra Mitopía en otra pestaña de este mismo dispositivo.";
  aviso.hidden = enLinea;

  setInterval(function () {
    if (!canal || estado !== "listo" || document.hidden && Math.random() < .5) return;
    canal.envia(Object.assign({ t: "aqui", u: YO }, YO_DATOS));
    var ah = Date.now(); Object.keys(personas).forEach(function (k) { if (ah - personas[k].visto > CADUCA) sale(k, true); });
  }, LATIDO);
  addEventListener("pagehide", cierra);
  var ini = null; try { ini = sessionStorage.getItem("mitopia_plaza_sala"); } catch (e) {}
  sala(SALAS.some(function (s) { return s.id === ini; }) ? ini : "plaza");
  window.__plaza = { yo: YO, personas: personas, estado: function () { return estado; } };
})();
