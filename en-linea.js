/* Mitopía · Mundo en línea (v21.0, v22.4: acceso de JROV validado en el servidor, premios y aviso para todo el mundo)
   Conecta la cuenta local con Supabase, mantiene el perfil público, la presencia en todo el mundo
   y el aviso flotante de "quién está aquí". Si no hay configuración, no hace nada. */
(function () {
  "use strict";
  if (window.MitopiaNube) return;
  var CFG = window.MITOPIA_SOCIAL || {};
  var URL_ = String(CFG.url || "").replace(/\/+$/, "");
  var activo = !!(URL_ && CFG.clave && /^https:\/\/[a-z0-9.-]+$/i.test(URL_));
  var oyentes = {}, estado = activo ? "conectando" : "apagado", detalle = "", cliente = null, yo = null, mundo = null, gente = {}, pendientes = 0;
  function emite(ev, x) { (oyentes[ev] || []).slice().forEach(function (f) { try { f(x); } catch (e) { console.error(e); } }); }
  function ponEstado(e, d) { estado = e; detalle = d || ""; emite("estado", { estado: e, detalle: detalle }); pinta(); }
  function lee(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function guarda(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- la cuenta local ---------- */
  function local() {
    var uid = null; try { uid = sessionStorage.getItem("mitopia_sesion_tmp") || localStorage.getItem("mitopia_sesion"); } catch (e) {}
    /* la cuenta administradora (JROV) no vive en mitopia_cuentas: el portal la reconoce por su llave de sesión y tiene prioridad */
    var adm = false; try { adm = !!(window.MITOPIA_CLASICA && window.MITOPIA_CLASICA.admin && window.MITOPIA_CLASICA.admin()); } catch (e) {}
    var c = adm ? { uid: (uid = "admin-jrov"), nick: "JROV" } : uid && (lee("mitopia_cuentas") || {})[uid];
    if (!c) return null;
    var d = (window.MITOPIA_CLASICA && window.MITOPIA_CLASICA.lee && window.MITOPIA_CLASICA.lee(uid)) || lee("mitopia_v1:" + uid) || {};
    var mp = lee("mitopia_v1:" + uid + ":pets") || { pets: d.pets || [], active: d.active || 0 };
    var pets = mp.pets || [], pet = pets[mp.active || 0] || pets[0] || null;
    return { uid: uid, cuenta: c, nick: String(c.nick || ""), nivel: Math.max(1, Math.min(999, +d.level || 1)), pet: pet, criaturas: pets.length, datos: d };
  }

  /* ---------- limpieza ---------- */
  var RE_ID = /^[a-z0-9_-]{1,40}$/, RE_COL = /^#[0-9a-fA-F]{3,8}$/;
  function texto(s, n) { return String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f<>&"'`​-‏‪-‮]/g, "").replace(/\s+/g, " ").trim().slice(0, n); }
  function limpiaPet(p) {
    if (!p || typeof p !== "object" || !RE_ID.test(p.species || "")) return null;
    var o = { species: p.species, name: amable(texto(p.name, 16), 16) || "Mitpet", acc: {}, needs: { h: 80, e: 80, f: 80, l: 80 }, born: 0 };
    ["c1", "c2", "c3", "eye"].forEach(function (k) { if (RE_COL.test(p[k] || "")) o[k] = p[k]; });
    ["pattern", "eyes", "mouth", "persona"].forEach(function (k) { if (RE_ID.test(p[k] || "")) o[k] = p[k]; });
    o.cheeks = !!p.cheeks; o.size = Math.min(1.4, Math.max(.6, +p.size || 1)); o.build = Math.min(1.4, Math.max(.6, +p.build || 1));
    /* v25.6: los Mitpets ya no llevan nada puesto; «acc» viaja siempre vacío */
    return o;
  }
  var FEO = /\b(put[oa]s?|pendej[oa]s?|cabr[oó]n(?:es)?|ching\w*|verga\w*|mierda\w*|culer[oa]s?|maric\w*|zorra|perra|idiota|est[uú]pid[oa]s?|imb[eé]cil(?:es)?|fuck\w*|shit\w*|bitch\w*|asshole\w*|nigg\w*|porn\w*|sexo)\b/gi;
  function amable(s, n) {
    s = String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f​-‏‪-‮]/g, " ").replace(/\s+/g, " ").trim().slice(0, n || 160);
    s = s.replace(/(?:https?:\/\/|www\.)\S+/gi, "✿✿✿").replace(/\S+@\S+\.\S+/g, "✿✿✿").replace(/(?:\d[\s.-]?){7,}/g, "✿✿✿ ");
    return s.replace(FEO, function (m) { return "✿".repeat(Math.min(6, m.length)); }).trim();
  }
  var HUEVO = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><ellipse cx="48" cy="54" rx="26" ry="32" fill="#fff6e4" stroke="#c9a56a" stroke-width="4"/><circle cx="39" cy="52" r="4" fill="#5a4630"/><circle cx="57" cy="52" r="4" fill="#5a4630"/><path d="M43 63q5 5 10 0" fill="none" stroke="#5a4630" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="60" r="4" fill="#ffb3c7" opacity=".8"/><circle cx="63" cy="60" r="4" fill="#ffb3c7" opacity=".8"/></svg>');
  function retrato(pet, img) {
    img.src = img.src || HUEVO; pet = limpiaPet(pet);
    var R = window.MITOPIA_CLASICA && window.MITOPIA_CLASICA.retrato; if (!R || !pet) return;
    try { Promise.resolve(R(pet, { ch: true })).then(function (u) { if (u && typeof u === "string") img.src = u; }).catch(function () {}); } catch (e) {}
  }

  /* ---------- credenciales derivadas (la contraseña real nunca sale del dispositivo) ---------- */
  function sha(s) {
    if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error("https"));
    return crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); });
  }
  /* v25.1: SHA-256 síncrono. Sirve para que la contraseña no quede escrita en la pestaña mientras se conecta la nube:
     se guarda ya derivada (la misma derivación de credenciales()), nunca la contraseña tal cual. */
  function sha256s(s){var K=[],H=[],i,j,p=2,n=0,b=new TextEncoder().encode(s),l=b.length,w=new Uint8Array(((l+72)>>6)<<6),v=new DataView(w.buffer),W=new Int32Array(64),a,c,d,e,f,g,h,k,t1,t2,r=function(x,y){return x>>>y|x<<32-y},o="";
    for(;n<64;p++){for(i=2;i*i<=p&&p%i;i++);if(i*i>p){n<8&&(H[n]=Math.pow(p,.5)*4294967296|0);K[n++]=Math.pow(p,1/3)*4294967296|0}}
    w.set(b);w[l]=128;v.setUint32(w.length-8,l/536870912|0);v.setUint32(w.length-4,l<<3);
    for(j=0;j<w.length;j+=64){for(i=0;i<16;i++)W[i]=v.getInt32(j+i*4);for(;i<64;i++){a=W[i-15];c=W[i-2];W[i]=W[i-16]+(r(a,7)^r(a,18)^a>>>3)+W[i-7]+(r(c,17)^r(c,19)^c>>>10)|0}
      a=H[0];c=H[1];d=H[2];e=H[3];f=H[4];g=H[5];h=H[6];k=H[7];
      for(i=0;i<64;i++){t1=k+(r(f,6)^r(f,11)^r(f,25))+(f&g^~f&h)+K[i]+W[i]|0;t2=(r(a,2)^r(a,13)^r(a,22))+(a&c^a&d^c&d)|0;k=h;h=g;g=f;f=e+t1|0;e=d;d=c;c=a;a=t1+t2|0}
      H[0]=H[0]+a|0;H[1]=H[1]+c|0;H[2]=H[2]+d|0;H[3]=H[3]+e|0;H[4]=H[4]+f|0;H[5]=H[5]+g|0;H[6]=H[6]+h|0;H[7]=H[7]+k|0}
    for(i=0;i<8;i++)o+=("0000000"+(H[i]>>>0).toString(16)).slice(-8);return o}
  function credenciales(nick, clave) {
    var n = nick.toLowerCase(), der = clave && typeof clave === "object" && /^[0-9a-f]{64}$/.test(clave.d || "") ? clave.d : null;
    return Promise.all([sha("mitopia-correo|" + n), der ? Promise.resolve(der) : sha("mitopia-nube|" + n + "|" + clave)]).then(function (h) {
      return { email: "j" + h[0].slice(0, 30) + "@" + (CFG.dominio || "jugadores.mitopia.app"), password: "Mn1-" + h[1] };
    });
  }
  /* al entrar o crear cuenta se guarda la contraseña solo para esta pestaña, hasta conectar */
  document.addEventListener("submit", function (e) {
    var f = e.target; if (!f || !(f.id === "form-entrar" || f.id === "form-crear") || !f.nick || !f.clave) return;
    if (String(f.nick.value || "").trim().toLowerCase() === "jrov") return;
    if (activo && f.id === "form-entrar") {
      var nk = String(f.nick.value || "").trim().toLowerCase(), cs = lee("mitopia_cuentas") || {}, existe = Object.keys(cs).some(function (k) { return String((cs[k] || {}).nick || "").toLowerCase() === nk; });
      if (nk && nk !== "jrov" && !existe) { e.preventDefault(); e.stopImmediatePropagation(); entrarDesdeNube(f); return; }
    }
    if (!activo) return;
    try { var n0 = String(f.nick.value || "").trim(); sessionStorage.setItem("mitopia_nube_pend", JSON.stringify({ n: n0, d: sha256s("mitopia-nube|" + n0.toLowerCase() + "|" + String(f.clave.value || "")) })); } catch (x) {}
  }, true);

  /* ---------- carga de la biblioteca ---------- */
  function biblioteca() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise(function (ok, mal) { var s = document.createElement("script"); s.src = "lib/supabase-2.120.0.js"; s.onload = ok; s.onerror = function () { mal(new Error("biblioteca")); }; document.head.appendChild(s); });
  }
  function crea(adm) {
    if (cliente) return cliente;
    cliente = window.supabase.createClient(URL_, CFG.clave, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "mitopia_nube", storage: adm ? window.sessionStorage : window.localStorage }, realtime: { params: { eventsPerSecond: 8 } } });
    return cliente;
  }
  /* (v22.4) acceso de JROV: la contraseña se convierte en llave, Supabase la revisa y el servidor confirma que es administrador */
  function entrarAdmin(clave) {
    if (!activo) return Promise.reject(new Error("sin-nube"));
    return biblioteca().then(function () { crea(true); return credenciales("JROV", clave); }).then(function (cr) {
      return cliente.auth.signInWithPassword(cr);
    }).then(function (r) {
      if (r.error || !r.data || !r.data.session) throw new Error(/fetch|network|Failed/i.test((r.error || {}).message || "") ? "red" : "clave");
      var uid = r.data.session.user.id;
      return cliente.rpc("es_admin").then(function (x) {
        if (!x.error && x.data === true) {
          try { localStorage.removeItem("mitopia_nube"); } catch (e) {}
          /* en un dispositivo nuevo, la partida de JROV se trae de la nube en vez de empezar otra */
          var ya = null; try { ya = localStorage.getItem("mitopia_v1:admin-jrov"); } catch (e) {}
          if (ya) return uid;
          return cliente.from("partidas").select("datos,version").eq("id", uid).maybeSingle().then(function (p) {
            var f = p && p.data;
            if (f && f.datos && M().escribe) { M().escribe("admin-jrov", f.datos); guarda("mitopia_nube_sync:" + uid, { v: f.version, last: +f.datos.last || 0, h: huella(f.datos) }); }
            return uid;
          }, function () { return uid; });
        }
        return cliente.auth.signOut({ scope: "local" }).then(function () { throw new Error(x.error ? "servidor" : "no-admin"); });
      });
    });
  }
  var esperando = null, avisaInicio, iniciado = new Promise(function (r) { avisaInicio = r; });
  function listo() { return iniciado.then(function () { return esperando || null; }); }
  /* Si la conexión falló, la vuelve a intentar. Devuelve lo mismo que listo(). */
  function reconecta() {
    if (estado === "error") { ponEstado("conectando"); inicia2(); }
    return listo();
  }
  addEventListener("online", reconecta);

  function entrar(L, clave) {
    return credenciales(L.nick, clave).then(function (cr) {
      return cliente.auth.signInWithPassword(cr).then(function (r) {
        if (!r.error) return r.data.session;
        return cliente.auth.signUp({ email: cr.email, password: cr.password, options: { data: { nick: L.nick } } }).then(function (s) {
          if (s.error) {
            if (/already|registered|exists/i.test(s.error.message || "")) throw new Error("ocupado");
            if (/signups? not allowed|disabled/i.test(s.error.message || "")) throw new Error("registro-cerrado");
            throw s.error;
          }
          if (!s.data.session) throw new Error("confirmar");
          return s.data.session;
        });
      });
    });
  }
  function conectarCon(L, clave) {
    ponEstado("conectando");
    return entrar(L, clave).then(function (ses) { try { sessionStorage.removeItem("mitopia_nube_pend"); } catch (e) {} return arranca(L, ses); }).catch(function (e) {
      try { sessionStorage.removeItem("mitopia_nube_pend"); } catch (x) {}
      var m = e && e.message || "";
      ponEstado("falta-clave", m === "ocupado" ? "Ese nombre ya está registrado en el mundo en línea con otra contraseña." : m === "confirmar" ? "Falta desactivar la confirmación por correo en Supabase (lee SUPABASE.md)." : m === "registro-cerrado" ? "Los registros nuevos están cerrados en Supabase." : m === "https" ? "El mundo en línea necesita abrir Mitopía con https." : "No se pudo conectar (" + texto(m, 80) + ").");
      return null;
    });
  }

  function inicia() {
    try { inicia2(); } finally { avisaInicio(); }
  }
  function inicia2() {
    if (!activo) return;
    var L = local();
    if (!L || !L.nick) { ponEstado("sin-cuenta"); return; }
    var adm = L.uid === "admin-jrov";
    esperando = biblioteca().then(function () {
      crea(adm);
      return cliente.auth.getSession();
    }).then(function (r) {
      var ses = r && r.data && r.data.session;
      var suyo = ses && ses.user && (adm || ((ses.user.user_metadata || {}).nick || "").toLowerCase() === L.nick.toLowerCase());
      if (adm && !ses) { ponEstado("falta-clave", "Vuelve a entrar como JROV para conectar el Centro de mando."); return null; }
      var pend = null; try { pend = JSON.parse(sessionStorage.getItem("mitopia_nube_pend")); } catch (e) {}
      if (pend && String(pend.n || "").toLowerCase() !== L.nick.toLowerCase()) pend = null;
      if (ses && !suyo) return cliente.auth.signOut({ scope: "local" }).then(function () { return pend ? conectarCon(L, pend.d ? { d: pend.d } : pend.c) : (ponEstado("falta-clave"), null); });
      if (ses) { try { sessionStorage.removeItem("mitopia_nube_pend"); } catch (e) {} return arranca(L, ses); }
      if (pend) return conectarCon(L, pend.d ? { d: pend.d } : pend.c);
      ponEstado("falta-clave"); return null;
    }).catch(function (e) { ponEstado("error", texto(MITOPIA_ESTADO.dicho(e), 120)); return null; });
  }

  /* ---------- ya conectado ---------- */
  function arranca(L, ses) {
    yo = { id: ses.user.id, nick: L.nick };
    var perfil = { id: yo.id, nick: L.nick, nivel: L.nivel, criatura: limpiaPet(L.pet), criaturas: L.criaturas, pagina: pagina().p };
    if (M().tarjeta) perfil.tarjeta = M().tarjeta(L.datos);
    var firma = JSON.stringify(perfil), ult = lee("mitopia_nube_perfil") || {};
    var p1 = (ult.f === firma && Date.now() - (ult.t || 0) < 3e5) ? Promise.resolve() :
      cliente.from("perfiles").upsert(perfil, { onConflict: "id" }).then(function (r) {
        if (r.error) throw r.error; guarda("mitopia_nube_perfil", { f: firma, t: Date.now() });
      });
    return p1.then(function () {
      ponEstado("conectado");
      presencia(L, perfil);
      sincroniza(L).then(function (alDia) { if (alDia) ofreceElRespaldo(L); });
      /* cada cambio guardado en el dispositivo sube a la nube en unos segundos */
      setInterval(function () {
        if (subiendo || document.hidden && Math.random() < .5) return;
        var raw = null; try { raw = localStorage.getItem("mitopia_v1:" + L.uid); } catch (e) {}
        var m = raw && /"last":(\d+)/.exec(raw), last = m ? +m[1] : 0, meta = lee(metaK()) || { v: 0, last: 0 };
        if (last > meta.last) sincroniza(local() || L);
      }, 4000);
      /* al salir de la página sube lo pendiente; al volver, trae lo que otro dispositivo haya subido */
      document.addEventListener("visibilitychange", function () { sincroniza(local() || L); });
      vigilaJuegos();
      revisaRegalos();
      if (L.uid !== "admin-jrov") { revisaPremios(); revisaRespuestas(); }
      return { cliente: cliente, yo: yo };
    }).catch(function (e) { ponEstado("error", /duplicate|unique/i.test(e && e.message || "") ? "Ese nombre ya lo usa otra persona en el mundo en línea." : /foreign key/i.test(e && e.message || "") ? "Esta cuenta se borró del mundo en línea. Lo que ves solo está en este dispositivo; para quitarlo también de aquí, ve a Ajustes." : texto(MITOPIA_ESTADO.dicho(e), 120)); return null; });
  }
  function pagina() {
    var p = (document.body && document.body.dataset.pagina) || MITOPIA_HOJA.nombre;
    var t = p === "index" ? "Inicio" : (document.querySelector(".titulo-pag h1") || {}).textContent || document.title.split("·")[0];
    return { p: texto(p, 40), t: texto(t, 40), u: texto(MITOPIA_HOJA.direccion, 60) };
  }
  var conocidos251 = {};
  function conoce251(ids, luego) {
    ids = ids.slice(0, 100); ids.forEach(function (k) { conocidos251[k] = 0; });
    var suelta = function () { ids.forEach(function (k) { if (!conocidos251[k]) setTimeout(function () { if (!conocidos251[k]) delete conocidos251[k]; }, 6e4); }); };
    try {
      cliente.from("perfiles").select("id,nick").in("id", ids).then(function (r) {
        (r && r.data || []).forEach(function (p) { if (p && p.id) conocidos251[p.id] = { nick: p.nick }; });
        suelta(); luego();
      }, suelta);
    } catch (e) { suelta(); }
  }
  function presencia(L, perfil) {
    var pg = pagina();
    mundo = cliente.channel("mitopia-mundo", { config: { presence: { key: yo.id } } });
    /* v25.1: el nombre de cada quien sale de su perfil en el servidor, no de lo que anuncia su navegador */
    var alSync = function () {
      var st = mundo.presenceState(), n = {}, faltan = [];
      Object.keys(st).forEach(function (k) {
        var m = st[k] && st[k][st[k].length - 1]; if (!m || typeof m !== "object") return;
        if (k !== yo.id) { if (!/^[0-9a-f-]{36}$/i.test(k)) return; if (!conocidos251[k]) { if (!(k in conocidos251)) faltan.push(k); return; } }
        n[k] = { id: k, nick: texto(k === yo.id ? m.nick : conocidos251[k].nick, 20) || "Jugador", nivel: Math.max(1, Math.min(999, +m.nivel || 1)), pet: limpiaPet(m.pet), p: texto(m.p, 40), t: texto(m.t, 40), u: /^[a-z0-9_-]+\.html(\?hoja=[a-z0-9_-]+)?$/i.test(String(m.u || "").split("?")[0]) ? String(m.u).split("?")[0] : "index.html", yo: k === yo.id };
      });
      gente = n; emite("gente", gente); pinta();
      if (faltan.length) conoce251(faltan, alSync);
    };
    mundo.on("presence", { event: "sync" }, alSync);
    mundo.subscribe(function (s) {
      if (s === "SUBSCRIBED") mundo.track({ nick: perfil.nick, nivel: perfil.nivel, pet: perfil.criatura, p: pg.p, t: pg.t, u: pg.u });
    });
    addEventListener("pagehide", function () { try { mundo.untrack(); cliente.removeChannel(mundo); } catch (e) {} });
  }
  /* ---------- partida en la nube ---------- */
  var M = function () { return window.MITOPIA_CLASICA || {}; };
  function metaK() { return "mitopia_nube_sync:" + yo.id; }
  function dispositivo() { var u = navigator.userAgent || ""; return /iPhone|iPad/.test(u) ? "iPhone o iPad" : /Android/.test(u) ? "Android" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "otro"; }
  var subiendo = null;
  /* huella de la partida sin lo que cambia solo con mirar páginas (visitas, hambre, hora del último guardado, libro del día) */
  function canon(x) {
    if (Array.isArray(x)) return "[" + x.map(canon).join(",") + "]";
    if (x && typeof x === "object") return "{" + Object.keys(x).sort().map(function (k) { return JSON.stringify(k) + ":" + canon(x[k]); }).join(",") + "}";
    return JSON.stringify(x === undefined ? null : x);
  }
  function huella(S) {
    if (!S) return "";
    var c = JSON.parse(JSON.stringify(S)); delete c.last; delete c.firma; delete c._f; delete c.libro;
    if (c.clasico) { delete c.clasico.mirado; delete c.clasico.visitas; delete c.clasico.visReg; delete c.clasico.visRegD; delete c.clasico.visRegF; }
    (c.pets || []).forEach(function (p) { if (p) delete p.needs; });
    var t = canon(c), h1 = 2166136261, h2 = 5381;
    for (var i = 0; i < t.length; i++) { var k = t.charCodeAt(i); h1 = Math.imul(h1 ^ k, 16777619); h2 = Math.imul(h2, 33) ^ k; }
    return (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16) + ":" + t.length;
  }
  /* Manda `S` a la nube como la versión que sigue a `version`. Responde { ok, version }: `ok` es falso cuando la
     nube ya iba en otra versión. Sin conexión (o sin cuenta) responde { error }. */
  function guardaEnLaNube(L, S, version) {
    var cuenta = L.cuenta || (lee("mitopia_cuentas") || {})[L.uid]; if (!cuenta) return Promise.resolve({ error: true });
    return cliente.rpc("guardar_partida", { p_datos: S, p_cuenta: cuenta, p_version: version, p_dispositivo: dispositivo() }).then(function (r) {
      if (r.error || !r.data) { console.warn("Mitopía nube:", (r.error || {}).message); return { error: true }; }
      return r.data;
    });
  }
  function subir(L, version) {
    var S = M().lee && M().lee(L.uid); if (!S) return Promise.resolve(false);
    var last = +S.last || 0;
    return guardaEnLaNube(L, S, version).then(function (r) {
      if (r.error) return false;
      if (!r.ok) return bajar(L);
      guarda(metaK(), { v: r.version, last: last, h: huella(S) }); emite("partida", "subida");
      return true;
    });
  }

  /* v25.6 · La nube manda. Si la partida de la nube es más nueva que la última que este dispositivo vio, se baja
     sola, sin preguntar. (Antes salía el recuadro «Tu partida cambió en dos lugares» casi en cada cambio de
     dispositivo: el portal anota cosas con solo abrir una página, como estampas y visitas, y eso contaba como un
     cambio hecho aquí.)
     Para no perder avance de verdad: si este dispositivo ya traía guardados sin subir desde antes de abrir la
     página (por ejemplo, se jugó sin conexión), esa partida se guarda aparte unos días y un aviso ofrece
     recuperarla. Lo que el portal anota al abrir la página no cuenta como avance propio. */
  var DIAS_DE_RESPALDO = 7, MS_POR_DIA = 864e5;
  function respaldoK() { return "mitopia_nube_respaldo:" + yo.id; }
  function traiaAvanceSinSubir() {
    var meta = lee(metaK()) || {}, alAbrir = M().alAbrir ? M().alAbrir() : 0;
    return alAbrir > (+meta.last || 0);
  }
  function olvidaElRespaldo() { try { localStorage.removeItem(respaldoK()); } catch (e) {} }
  function respaldo(L) {
    var r = lee(respaldoK());
    if (r && r.uid === L.uid && r.datos && Date.now() - r.cuando < DIAS_DE_RESPALDO * MS_POR_DIA) return r;
    if (r) olvidaElRespaldo();
    return null;
  }
  /* Deja `S` como la partida de este dispositivo, al día con la versión `version` de la nube, y recarga la página
     para que el portal la muestre. Si el portal tenía un guardado pendiente al salir, `S` se vuelve a escribir. */
  function estrena(L, S, version) {
    if (!M().escribe(L.uid, S)) return false;
    guarda(metaK(), { v: version, last: +S.last || 0, h: huella(S) });
    /* sin espacio para anotar la versión, cada recarga volvería a bajar la partida: mejor no recargar */
    if ((lee(metaK()) || {}).v !== version) return false;
    addEventListener("pagehide", function () { try { M().escribe(L.uid, S); } catch (e) {} });
    location.reload();
    return true;
  }
  /* Responde falso: la partida todavía no está al día, lo estará cuando la página termine de recargarse. */
  function bajar(L) {
    return cliente.from("partidas").select("datos,cuenta,version").eq("id", yo.id).maybeSingle().then(function (r) {
      var f = r && r.data; if (!f || !f.datos) return false;
      var S = f.datos, deAqui = M().lee(L.uid); if (!S.last) S.last = Date.now();
      if (deAqui && traiaAvanceSinSubir()) guarda(respaldoK(), { uid: L.uid, cuando: Date.now(), datos: deAqui });
      estrena(L, S, f.version);
      return false;
    });
  }
  function sincroniza(L) {
    if (!M().lee || !yo) return Promise.resolve(false);
    if (subiendo) return subiendo;
    subiendo = cliente.rpc("estado_partida").then(function (r) {
      if (r.error) return false;
      var info = r.data, meta = lee(metaK()) || { v: 0, last: 0 }, S = M().lee(L.uid) || {}, last = +S.last || 0;
      if (!info) return subir(L, 0);
      if (info.version !== meta.v) return bajar(L);
      if (meta.h && huella(S) === meta.h) { if (last > meta.last) guarda(metaK(), { v: meta.v, last: last, h: meta.h }); return true; }
      return last > meta.last || !meta.h ? subir(L, meta.v) : true;
    }).then(function (x) { subiendo = null; return x; }, function (e) { subiendo = null; return false; });
    return subiendo;
  }

  /* El aviso del respaldo no pregunta nada para seguir jugando: la partida de la nube ya está puesta. */
  function resumen(S) {
    var criaturas = (S.pets || []).length;
    return "nivel " + (S.level || 1) + ", " + Number(S.coins || 0).toLocaleString("es-MX") + " Mitopuntos y " + criaturas + (criaturas === 1 ? " Mitpet" : " Mitpets");
  }
  function recupera(L, r) {
    var meta = lee(metaK()) || { v: 0 };
    return guardaEnLaNube(L, r.datos, meta.v).then(function (res) {
      if (res.error) return false;
      /* la nube volvió a cambiar: se baja, y el aviso sale otra vez con el respaldo intacto */
      if (!res.ok) { bajar(L); return true; }
      olvidaElRespaldo();
      return estrena(L, r.datos, res.version);
    });
  }
  function ofreceElRespaldo(L) {
    var r = respaldo(L), main = document.querySelector("main"); if (!r || !main) return;
    var c = el("div", "caja nube-respaldo"); c.setAttribute("role", "status");
    c.appendChild(el("h2", null, "Tu partida se actualizó desde la nube"));
    var i = el("div", "in"); c.appendChild(i);
    i.appendChild(el("p", null, "Este dispositivo tenía avance que no se había subido (" + resumen(r.datos) + "). Lo guardamos aparte " + DIAS_DE_RESPALDO + " días por si lo quieres de vuelta."));
    var sigue = el("button", "btn", "Seguir con la de la nube"), vuelve = el("button", "btn", "Recuperar la de este dispositivo"), msg = el("p", "nube-respaldo-msg");
    sigue.type = vuelve.type = "button"; msg.hidden = true; msg.setAttribute("role", "alert");
    i.appendChild(sigue); i.appendChild(document.createTextNode(" ")); i.appendChild(vuelve); i.appendChild(msg);
    sigue.addEventListener("click", function () { olvidaElRespaldo(); c.remove(); });
    vuelve.addEventListener("click", function () {
      sigue.disabled = vuelve.disabled = true; msg.hidden = true;
      recupera(L, r).then(function (hecho) {
        if (hecho) return;
        sigue.disabled = vuelve.disabled = false; msg.textContent = "No se pudo conectar con la nube. Intenta de nuevo."; msg.hidden = false;
      });
    });
    main.insertBefore(c, main.firstChild);
  }
  /* entrar desde otro dispositivo: si la cuenta no existe aquí, se trae de la nube */
  function entrarDesdeNube(f) {
    var nick = String(f.nick.value || "").trim(), clave = String(f.clave.value || ""), msg = document.getElementById("msg-entrar");
    var di = function (t) { if (msg) { msg.textContent = t; msg.hidden = false; } };
    di("Buscando tu cuenta en la nube…");
    return biblioteca().then(function () {
      crea(false);
      return credenciales(nick, clave);
    }).then(function (cr) { return cliente.auth.signInWithPassword(cr); }).then(function (r) {
      if (r.error) { f.clave.value = ""; di("Nombre o contraseña incorrectos."); return; }
      return cliente.from("partidas").select("datos,cuenta,version").eq("id", r.data.session.user.id).maybeSingle().then(function (p) {
        var fila = p && p.data;
        if (!fila || !fila.cuenta || !fila.cuenta.uid) { di("Tu cuenta existe en el mundo en línea, pero aún no tiene partida guardada. Entra primero desde tu otro dispositivo."); return; }
        var cu = fila.cuenta, todas = lee("mitopia_cuentas") || {};
        if (!/^[A-Za-z0-9_-]{4,40}$/.test(cu.uid)) { di("La partida en la nube está dañada."); return; }
        todas[cu.uid] = cu; guarda("mitopia_cuentas", todas);
        M().escribe(cu.uid, fila.datos);
        guarda("mitopia_nube_sync:" + r.data.session.user.id, { v: fila.version, last: +fila.datos.last || 0, h: huella(fila.datos) });
        if (f.mantener && f.mantener.checked) { localStorage.setItem("mitopia_sesion", cu.uid); sessionStorage.removeItem("mitopia_sesion_tmp"); }
        else { localStorage.removeItem("mitopia_sesion"); sessionStorage.setItem("mitopia_sesion_tmp", cu.uid); }
        var v = new URLSearchParams(location.search).get("volver") || "index.html";
        if (!/^[a-z0-9_-]+\.html(\?[a-z0-9=&_.-]*)?$/i.test(v) || /[?&](accion|aviso|mal|volver)=/i.test(v)) v = "index.html";
        try { sessionStorage.setItem("mitopia_paso251a", JSON.stringify({ t: Date.now() })); } catch (e) {} location.href = v + (v.indexOf("?") < 0 ? "?" : "&") + "aviso=" + encodeURIComponent("¡Hola, " + cu.nick + "! Trajimos tu partida desde la nube.");
      });
    }).catch(function (e) { di(e && e.message === "https" ? "Para traer tu partida necesitas abrir Mitopía con https." : "No se pudo conectar con la nube."); });
  }
  /* minijuegos: el servidor cronometra cada partida y valida el récord */
  function vigilaJuegos() {
    if (document.body.dataset.pagina !== "juego") return;
    var juego = document.body.dataset.id, sesion = null;
    addEventListener("message", function (ev) {
      var d = ev.data || {}, fr = Array.prototype.filter.call(document.querySelectorAll('iframe[src*="modo=juego"], iframe[src*="juegos3d/"]'), function (x) { return x.contentWindow === ev.source; })[0];
      if (!fr) return;
      if (d.tipo === "listo") sesion = cliente.rpc("iniciar_juego", { p_juego: juego }).then(function (r) { return r.error ? null : r.data; });
      if (d.tipo === "fin" && d.juego === juego && sesion) {
        var pts = Math.max(0, Math.floor(+d.puntos || 0)), s0 = sesion; sesion = null;
        s0.then(function (id) { if (!id) return; var anota = juego === "escalada" ? cliente.rpc("escalada_registrar", { p_sesion: id, p_registro: d.escalada && d.escalada.registro })
            : cliente.rpc("registrar_record", { p_sesion: id, p_puntos: pts, p_talento: typeof d.talento === "string" ? d.talento : "" });
          return anota.then(function (r) { emite("record", r.data); }); });
      }
    });
  }
  function revisaRegalos() {
    cliente.from("regalos").select("id", { count: "exact", head: true }).eq("para", yo.id).is("reclamado", null).then(function (r) { pendientes = (r && r.count) || 0; emite("regalos", pendientes); pinta(); avisaDeLosRegalos(); });
  }

  /* (v22.4) premios que manda JROV desde el Centro de mando */
  function nombreObjeto(t, k) { var D = window.MDAT || {}, x = t === "acc" ? (D.acc || {})[k] : t === "pin" ? (D.pin || {})[k] : (D.com || {})[k]; return x ? x[0] : k; }
  var premioEnFila = false;      /* ya hay uno armado, esperando a que se cierre otra ventana */
  function revisaPremios() {
    if (premioEnFila || document.querySelector(".premio-jrov")) return;
    cliente.rpc("mis_premios").then(function (r) {
      var ps = (r && !r.error && Array.isArray(r.data)) ? r.data : []; if (!ps.length) return;
      var mp = 0, cosas = [], notas = [];
      ps.forEach(function (p) { mp += p.mitopuntos | 0; if (p.objeto && p.cantidad > 0) cosas.push(p.cantidad + " × " + nombreObjeto(p.tipo, p.objeto)); if (p.nota) notas.push(texto(p.nota, 120)); });
      var d = el("div", "premio-jrov"); d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Premio de JROV");
      var cj = el("div", "premio-caja"); d.appendChild(cj);
      cj.appendChild(el("div", "premio-moño", "🎁"));
      cj.appendChild(el("h2", null, ps.length === 1 ? "¡JROV te mandó un premio!" : "¡JROV te mandó " + ps.length + " premios!"));
      var ul = el("ul", "premio-lista");
      if (mp) ul.appendChild(el("li", null, mp.toLocaleString("es-MX") + " Mitopuntos"));
      cosas.forEach(function (c) { ul.appendChild(el("li", null, c)); });
      cj.appendChild(ul);
      notas.slice(0, 3).forEach(function (n) { cj.appendChild(el("p", "premio-nota", "«" + amable(n, 120) + "»")); });
      var msg = el("p", "premio-msg"); msg.setAttribute("role", "status"); cj.appendChild(msg);
      var b = el("button", "btn verde-b", "Recibir"); b.type = "button"; cj.appendChild(b);
      var l = el("button", "btn gris", "Después"); l.type = "button"; cj.appendChild(l);
      l.addEventListener("click", function () { d.remove(); });
      b.addEventListener("click", function () {
        b.disabled = l.disabled = true; msg.textContent = "Guardando en tu partida…";
        sincroniza(local(), true).then(function () { return cliente.rpc("reclamar_premios"); }).then(function (x) {
          if (x.error || !x.data || !x.data.ok) { msg.textContent = "No se pudo recibir: " + texto((x.error || {}).message || "intenta de nuevo", 80); b.disabled = l.disabled = false; return; }
          var L = local(), S = M().lee(L.uid) || {};
          if (typeof x.data.coins === "number") S.coins = x.data.coins;
          if (x.data.inv && typeof x.data.inv === "object") S.inv = x.data.inv;
          if (x.data.brushes && typeof x.data.brushes === "object") S.brushes = x.data.brushes;
          if (Array.isArray(x.data.owned)) S.owned = x.data.owned;
          M().anota(S, "premios"); S.last = Date.now(); M().escribe(L.uid, S);
          guarda(metaK(), { v: x.data.version, last: S.last, h: huella(S) });
          try { sessionStorage.setItem("mitopia_paso251a", JSON.stringify({ t: Date.now() })); } catch (e) {} location.replace(MITOPIA_HOJA.con("aviso=" + encodeURIComponent("¡Recibiste el premio de JROV! Ya está en tu partida.")));
        }).catch(function () { msg.textContent = "No se pudo conectar. Intenta de nuevo."; b.disabled = l.disabled = false; });
      });
      premioEnFila = true;
      window.MITOPIA_AVISOS.cuandoSeDesocupe(function () { premioEnFila = false; document.body.appendChild(d); b.focus(); });
    });
  }
/* mundo */
  /* ---------- el mundo de hoy ----------
     Lo que JROV decide desde el Centro de mando y vale para todos llega con una sola pregunta y queda en el dispositivo
     (MITOPIA_MUNDO, en pref.js), así que sirve a todas las páginas y pestañas. Se repite cada minuto con la página a la
     vista. Lo que se ve lo pinta mundo.js, que solo se carga cuando hay algo que enseñar.
     El que manda es el servidor: los letreros de aquí evitan intentar algo en balde, pero quien lo rechaza es él. */
  var CADA_MINUTO = 6e4, MUNDO = window.MITOPIA_MUNDO, preguntando = null, detenibles = [];
  function consulta(funcion, datos) {      /* lo que cualquiera puede preguntar al servidor, aunque no tenga cuenta */
    return fetch(URL_ + "/rest/v1/rpc/" + funcion, { method: "POST", headers: { apikey: CFG.clave, "Content-Type": "application/json" }, body: JSON.stringify(datos || {}) })
      .then(function (r) { if (!r.ok) throw new Error(funcion); return r.status === 204 ? null : r.json(); });
  }
  function elMundo(fresco) {
    if (!activo || !MUNDO) return Promise.resolve();
    if (!fresco && MUNDO.edad() < CADA_MINUTO) { ponElMundo(); return Promise.resolve(); }
    if (!preguntando) {
      preguntando = consulta("mundo_vigente").then(function (m) { MUNDO.guarda(m, URL_); }).catch(function () { /* sin conexión vale lo último que llegó */ })
        .then(function () { preguntando = null; ponElMundo(); });
    }
    return preguntando;
  }
  function ponElMundo() {
    ponElTema(); MUNDO.marca(); revisaLosLetreros();
    if (MUNDO.hayQueVer() && !document.querySelector('script[src="mundo.js"]')) {
      var s = document.createElement("script"); s.src = "mundo.js"; document.head.appendChild(s);
    }
    dispatchEvent(new Event("mitopia-mundo"));
  }
  /* el tema del portal para todos también se guarda aparte: pref.js lo aplica antes de pintar */
  function ponElTema() {
    var g = MUNDO.lee("tema"), antes = lee("mitopia_tema_global");
    g = g && /^[a-z]{3,12}$/.test(g.piel) ? { piel: g.piel, modo: g.modo === "omision" ? "omision" : "forzar", hasta: g.hasta || null } : null;
    guarda("mitopia_tema_global", { t: Date.now(), g: g });
    if (JSON.stringify(antes && antes.g || null) !== JSON.stringify(g) && window.MITOPIA_PIEL && MITOPIA_PIEL.refresca) MITOPIA_PIEL.refresca();
  }

  /* ---------- letreros: lo que está en pausa ----------
     `respeta(que, lugar, controles, mientras)`: mientras `que` esté en pausa, un letrero antes de `lugar` dice por qué y
     termina con `mientras`, lo que sí se puede hacer; los `controles` se quedan quietos. `que` es "silencio" (nadie
     escribe), "congelado" (la partida de quien mira está en revisión) o un interruptor del Centro de mando: "plaza",
     "trueques", "retos", "clubes", "regalos", "registro" o "juego:<id>". A quien administra no lo detiene nada. */
  var EN_PAUSA = {
    plaza: "La Plaza está cerrada por ahora.", trueques: "Los trueques abren cuando haya más gente en Mitopía.", regalos: "Los regalos están en pausa por ahora.",
    clubes: "Los clubes abren cuando haya más gente en Mitopía.", retos: "Los retos abren cuando haya más gente en Mitopía.",
    registro: "Por ahora no se pueden crear cuentas nuevas.", juego: "Este juego está cerrado por ahora.",
    congelado: "Tu partida está en revisión: puedes seguir jugando, pero por ahora no puedes regalar, hacer trueques ni lanzar botellas."
  };
  function conPunto(frase) { return /[.!?…]$/.test(frase) ? frase : frase + "."; }
  function enRevision() { try { return !!JSON.parse(sessionStorage.getItem("mitopia_bloq245")).d.congelado; } catch (e) { return false; } }   /* lo pregunta portal.js al entrar */
  /* por qué está en pausa: [la frase, el motivo], o null si no lo está */
  function porQueEspera(que) {
    if (que === "congelado") return enRevision() ? [EN_PAUSA.congelado, ""] : null;
    if (que !== "silencio") return MUNDO.cerrado(que) ? [EN_PAUSA[que.split(":")[0]], ""] : null;
    var s = MUNDO.lee("silencio");
    return s && [conPunto("Mitopía está en silencio" + MUNDO.hastaCuando(s.hasta)), s.motivo ? "Motivo: " + conPunto(texto(s.motivo, 160)) : ""];
  }
  function revisaLosLetreros() {
    detenibles = detenibles.filter(function (d) { return d.letrero.isConnected; });
    detenibles.forEach(function (d) {
      var causa = porQueEspera(d.que);
      d.espera = !!causa; d.letrero.hidden = !causa; d.letrero.textContent = "";
      if (!causa) return;
      d.letrero.appendChild(el("b", null, causa[0]));
      d.letrero.appendChild(document.createTextNode([" ", causa[1], d.mientras].join(" ").replace(/\s+/g, " ")));
    });
    detenibles.forEach(function (d) {
      d.controles.forEach(function (c) {
        var quieto = detenibles.some(function (otro) { return otro.espera && otro.controles.indexOf(c) >= 0; });
        c.inert = quieto; c.classList.toggle("nube-callado", quieto);
      });
    });
  }
  function respeta(que, lugar, controles, mientras) {
    var L = local(); if (!activo || !MUNDO || L && L.uid === "admin-jrov") return;
    var letrero = el("p", "nube-silencio"); letrero.setAttribute("role", "status"); letrero.hidden = true;
    lugar.parentNode.insertBefore(letrero, lugar);
    detenibles.push({ que: que, letrero: letrero, controles: controles, mientras: mientras, espera: false });
    revisaLosLetreros();
  }
  /* los lugares del portal que se pueden cerrar y no tienen guion propio */
  function respetaLosDelPortal() {
    var crear = document.getElementById("form-crear"), jugar = document.getElementById("jugar"), cual = document.body.dataset;
    if (crear) respeta("registro", crear, [crear], "Si ya tienes una, entra con ella; los juegos también se pueden probar de visita.");
    if (jugar && cual.pagina === "juego") respeta("juego:" + cual.id, jugar.closest(".applet"), [jugar], "Hay muchos más en el Salón de juegos.");
  }
  function sigueAlMundo() {
    elMundo(false);
    setInterval(function () { if (!document.hidden) elMundo(false); }, CADA_MINUTO);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) elMundo(false); });
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", respetaLosDelPortal) : respetaLosDelPortal();
  }
/* fin mundo */
/* moderación */
  /* ---------- la respuesta a quien reporta ----------
     Cuando la administración contesta un reporte, una tarjeta lo dice en la página donde esté quien avisó. La lista
     completa está en el Reglamento. Se pregunta cada 5 minutos como mucho, no en cada página. */
  var CADA_CINCO_MINUTOS = 3e5;
  function respuestasK() { return "mitopia_respuestas:" + yo.id; }
  function misReportes() { return cliente.rpc("mis_reportes").then(function (r) { if (r.error) throw r.error; return r.data || []; }); }
  function leiMisRespuestas() {
    try { sessionStorage.setItem(respuestasK(), JSON.stringify({ t: Date.now(), nuevas: [] })); } catch (e) {}
    return cliente.rpc("mis_reportes_vistos").then(function (r) { return !r.error; });
  }
  function revisaRespuestas() {
    if (pagina().p === "reglamento") return;
    var c = null; try { c = JSON.parse(sessionStorage.getItem(respuestasK())); } catch (e) {}
    var p = c && Date.now() - c.t < CADA_CINCO_MINUTOS ? Promise.resolve(c.nuevas) : misReportes().then(function (rs) {
      var nuevas = rs.filter(function (r) { return r.nueva; }).sort(function (a, b) { return new Date(b.atendido_en) - new Date(a.atendido_en); });
      try { sessionStorage.setItem(respuestasK(), JSON.stringify({ t: Date.now(), nuevas: nuevas })); } catch (e) {}
      return nuevas;
    });
    p.then(function (nuevas) { if (nuevas.length) muestraLaRespuesta(nuevas); }).catch(function () {});
  }
  function muestraLaRespuesta(nuevas) {
    var r = nuevas[0], otras = nuevas.length - 1, c = el("aside", "nube-respuesta ra-tarjeta"); c.setAttribute("role", "status");
    var cara = el("img"); cara.src = "img/tenderos22/centro-retrato.webp"; cara.alt = ""; cara.width = cara.height = 56; c.appendChild(cara);
    var d = el("div"); c.appendChild(d);
    d.appendChild(el("b", null, "Contestamos tu reporte" + (r.sobre ? " sobre " + texto(r.sobre, 20) : "")));
    d.appendChild(el("p", null, texto(r.respuesta, 200)));
    if (otras) d.appendChild(el("p", null, "Y hay " + otras + (otras === 1 ? " respuesta más." : " respuestas más.")));
    var botones = el("p", "nube-respuesta-botones"), ya = el("button", "btn chico verde-b", "Entendido"), ver = el("a", null, "Ver mis reportes");
    ya.type = "button"; ver.href = "ayuda.html?hoja=reglamento#tus-reportes"; botones.appendChild(ya); botones.appendChild(ver); d.appendChild(botones);
    ya.addEventListener("click", function () { leiMisRespuestas(); window.MITOPIA_AVISOS.quita(c); });
    window.MITOPIA_AVISOS.mensaje(c);
  }
/* fin moderación */
/* borrar cuenta */
  /* ---------- borrar mi cuenta ----------
     La pide Ajustes (borrar-cuenta.js), que ya comprobó la contraseña contra la de este dispositivo. Aquí se vuelve a
     entrar con ella, porque el servidor solo borra a quien acaba de escribirla, y se le pide que quite la cuenta.
     Responde { ok, id } (`id` falta si la cuenta no estaba en línea) o { ok: false, motivo }; el motivo es «red»,
     «espera», «clave», «falta_pin», «pin» o «servidor», este con lo que dijo el servidor en `detalle`.
     Mientras se borra no sube nada: una partida que llegara después volvería a dejar datos en la nube. */
  var NADA_MAS_SUBE = new Promise(function () {});
  function motivoDe(error) {
    var m = String(error && error.message || "");
    if (error && error.status === 429 || /rate limit|too many/i.test(m)) return { ok: false, motivo: "espera" };
    if (/fetch|network|load failed|biblioteca/i.test(m)) return { ok: false, motivo: "red" };
    return { ok: false, motivo: "servidor", detalle: texto(m, 160) };
  }
  /* ¿el perfil con el que está conectada esta página sigue en el servidor? */
  function sigueEnLinea() {
    if (estado !== "conectado" || !yo) return Promise.resolve(false);
    return cliente.from("perfiles").select("id").eq("id", yo.id).maybeSingle().then(function (r) { if (r.error) throw r.error; return !!r.data; });
  }
  function borraLaCuenta(clave, pin) {
    var L = local();
    if (!activo) return Promise.resolve({ ok: true });
    return biblioteca().then(function () {
      crea(false);
      return Promise.all([credenciales(L.nick, clave), subiendo]);
    }).then(function (x) {
      subiendo = NADA_MAS_SUBE;
      return cliente.auth.signInWithPassword(x[0]);
    }).then(function (r) {
      if (r.error) {
        if (!/invalid login|invalid credentials/i.test(r.error.message || "")) throw r.error;
        /* con esa contraseña no hay cuenta en línea: nunca se conectó o ya se había borrado desde otro dispositivo */
        return sigueEnLinea().then(function (sigue) { return sigue ? { ok: false, motivo: "clave" } : { ok: true }; });
      }
      var id = r.data.session.user.id;
      return cliente.rpc("borrar_mi_cuenta", { p_confirma: L.nick, p_pin: pin || null }).then(function (s) {
        if (s.error) throw s.error;
        if (!s.data || !s.data.ok) return { ok: false, motivo: s.data && s.data.motivo || "servidor" };
        var listo = { ok: true, id: id };
        return cliente.auth.signOut({ scope: "local" }).then(function () { return listo; }, function () { return listo; });
      });
    }).catch(motivoDe).then(function (final) { if (!final.ok) subiendo = null; return final; });
  }
/* fin borrar cuenta */
/* avisos */
  /* ---------- un regalo que espera ----------
     La cuenta va en la pastilla (en el celular, en el menú); la primera vez en cada visita también sale una tarjeta en
     el rincón de avisos. Fuente: herramientas/avisos-y-errores/recursos/avisos.en-linea.js */
  function avisaDeLosRegalos() {
    var YA_LO_DIJE = "mitopia_regalos_dichos", DURA = 9000, dichos = 0;
    try { dichos = +sessionStorage.getItem(YA_LO_DIJE) || 0; } catch (e) { /* sin memoria: se vuelve a decir */ }
    if (pendientes <= dichos || !window.MITOPIA_AVISOS || pagina().p === "jugadores") return;
    try { sessionStorage.setItem(YA_LO_DIJE, pendientes); } catch (e) { /* sin memoria: se vuelve a decir */ }
    var tarjeta = el("a", "ra-tarjeta aviso236");
    tarjeta.href = "plaza.html?hoja=jugadores#buzon";
    tarjeta.setAttribute("role", "status");
    tarjeta.appendChild(el("span", "a236-ic", "🎁"));
    tarjeta.appendChild(el("b", null, pendientes === 1 ? "Tienes un regalo esperando" : "Tienes " + pendientes + " regalos esperando"));
    tarjeta.appendChild(el("small", null, "Ábrelos en tu buzón del Mundo en línea."));
    window.MITOPIA_AVISOS.mensaje(tarjeta, { dura: DURA });
  }
/* fin avisos */
  /* ---------- aviso flotante ---------- */
  var caja = null, abierto = false;
  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function pinta() {
    if (!activo || estado === "apagado" || estado === "sin-cuenta" || !document.body) return;
    if (/^(jugadores)$/.test((document.body.dataset || {}).pagina || "")) return;
    if (!window.MITOPIA_AVISOS) return;      /* sin el portal no hay dónde ponerla */
    if (!caja) {
      caja = el("div", "nube-aviso"); caja.setAttribute("role", "region"); caja.setAttribute("aria-label", "Mundo en línea");
      window.MITOPIA_AVISOS.base().appendChild(caja);
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && abierto) { abierto = false; pinta(); } });
    }
    var ids = Object.keys(gente), aqui = ids.filter(function (k) { return !gente[k].yo && gente[k].p === pagina().p; });
    var teniaElFoco = !!document.activeElement && document.activeElement.classList.contains("nube-pildora");
    caja.innerHTML = "";
    var b = el("button", "nube-pildora"); b.type = "button"; b.setAttribute("aria-expanded", abierto ? "true" : "false");
    var punto = el("i", "nube-punto " + (estado === "conectado" ? "si" : estado === "conectando" ? "medio" : "no")); punto.setAttribute("aria-hidden", "true"); b.appendChild(punto);
    if (estado === "conectado") {
      b.appendChild(el("span", "nube-cuenta", ids.length)); b.appendChild(el("span", "nube-texto", " en línea"));
      aqui.slice(0, 4).forEach(function (k) { var im = el("img", "nube-mini"); im.alt = ""; im.width = 26; im.height = 26; retrato(gente[k].pet, im); b.appendChild(im); });
      if (pendientes) b.appendChild(el("span", "nube-regalo", "🎁 " + pendientes));
    } else b.appendChild(el("span", "nube-texto", estado === "conectando" ? "Conectando…" : "Sin conectar"));
    b.addEventListener("click", function () { abierto = !abierto; pinta(); });
    caja.appendChild(b);
    if (teniaElFoco) b.focus({ preventScroll: true });
    if (!abierto) return;
    var pan = el("div", "nube-panel");
    if (estado === "conectado") {
      pan.appendChild(el("b", null, aqui.length ? "Aquí contigo" : "Nadie más en esta página"));
      var ul = el("ul", "nube-lista");
      aqui.slice(0, 12).forEach(function (k) { var g = gente[k], li = el("li"), a = el("a"); a.href = "plaza.html?hoja=jugadores&j=" + encodeURIComponent(k); var im = el("img"); im.alt = ""; im.width = 34; im.height = 34; retrato(g.pet, im); a.appendChild(im); a.appendChild(el("span", null, g.nick + " · Nv " + g.nivel)); li.appendChild(a); ul.appendChild(li); });
      if (aqui.length) pan.appendChild(ul);
      var otros = ids.length - aqui.length - 1;
      if (otros > 0) pan.appendChild(el("p", null, otros + (otros === 1 ? " persona más está" : " personas más están") + " en otros rincones de Mitopía."));
      if (pendientes) { var rg = el("a", "nube-enlace", "🎁 Tienes " + pendientes + (pendientes === 1 ? " regalo" : " regalos") + " esperando"); rg.href = "plaza.html?hoja=jugadores#buzon"; pan.appendChild(rg); }
    } else {
      pan.appendChild(el("p", null, detalle || (estado === "falta-clave" ? "Conecta tu cuenta para ver y platicar con otros jugadores." : "Conectando con el mundo en línea…")));
    }
    var a1 = el("a", "nube-enlace", "🌍 Mundo en línea"); a1.href = "plaza.html?hoja=jugadores"; pan.appendChild(a1);
    var a2 = el("a", "nube-enlace", "💬 Plaza en vivo"); a2.href = "plaza.html"; pan.appendChild(a2);
    caja.appendChild(pan);
  }

  window.MitopiaNube = {
    activo: activo, listo: listo, reconecta: reconecta, retrato: retrato, limpiaPet: limpiaPet, amable: amable, texto: texto, local: local, HUEVO: HUEVO,
    estado: function () { return { estado: estado, detalle: detalle }; },
    yo: function () { return yo; }, cliente: function () { return cliente; }, gente: function () { return gente; }, pendientes: function () { return pendientes; },
    on: function (ev, f) { (oyentes[ev] = oyentes[ev] || []).push(f); },
    conectar: function (clave) { var L = local(); if (!L) return Promise.resolve(null); esperando = biblioteca().then(function () { crea(L.uid === "admin-jrov"); return conectarCon(L, clave); }); return esperando; },
    entrarAdmin: entrarAdmin, revisaPremios: function () { if (cliente && yo) revisaPremios(); }, mundo: elMundo, consulta: consulta, respeta: respeta,
    borraLaCuenta: borraLaCuenta,
    misReportes: misReportes, leiMisRespuestas: leiMisRespuestas,
    salir: function () { return cliente ? cliente.auth.signOut({ scope: "local" }) : Promise.resolve(); },
    revisaRegalos: function () { if (cliente && yo) revisaRegalos(); },
    sincronizaAhora: function () { var L = local(); return L && yo ? sincroniza(L) : Promise.resolve(false); },
    anotaVersion: function (v) { var L = local(), S = L && M().lee(L.uid); if (S && yo) guarda(metaK(), { v: v, last: +S.last || 0, h: huella(S) }); }
  };
  if (!activo) avisaInicio();
  if (activo) {
    var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "en-linea.css"; document.head.appendChild(css);
    document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", inicia) : setTimeout(inicia, 0);
    setTimeout(sigueAlMundo, 30);
  }
})();
