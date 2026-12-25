  var M = function () { return window.MITOPIA_CLASICA || {}; };
  function metaK() { return "mitopia_nube_sync:" + yo.id; }
  function dispositivo() { var u = navigator.userAgent || ""; return /iPhone|iPad/.test(u) ? "iPhone o iPad" : /Android/.test(u) ? "Android" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : /Linux/.test(u) ? "Linux" : "otro"; }
  var subiendo = null;
  /* huella de la partida sin lo que cambia solo con mirar páginas (visitas, hambre, hora del último guardado) */
  function canon(x) {
    if (Array.isArray(x)) return "[" + x.map(canon).join(",") + "]";
    if (x && typeof x === "object") return "{" + Object.keys(x).sort().map(function (k) { return JSON.stringify(k) + ":" + canon(x[k]); }).join(",") + "}";
    return JSON.stringify(x === undefined ? null : x);
  }
  function huella(S) {
    if (!S) return "";
    var c = JSON.parse(JSON.stringify(S)); delete c.last; delete c.firma; delete c._f;
    if (c.clasico) { delete c.clasico.visitas; delete c.clasico.visReg; delete c.clasico.visRegD; delete c.clasico.visRegF; }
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
    return "nivel " + (S.level || 1) + ", " + Number(S.coins || 0).toLocaleString("es-MX") + " Mitopuntos y " + criaturas + (criaturas === 1 ? " criatura" : " criaturas");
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
