/* Mitopía · conteos anónimos y errores (pestaña «Salud» del Centro de mando)

   Sirve para saber qué se usa, dónde se quedan los que llegan y qué página falla, sin saber de quién se trata. Al servidor
   solo le llega «hoy alguien abrió el juego Trineo»: ni cuenta, ni nombre, ni un número que distinga a un dispositivo de
   otro. Lo que evita contar dos veces lo mismo se queda en este dispositivo:

     mitopia_conteos = { llegada: el día en que llegó ("" si ya venía de antes), pasos: [los del embudo que ya dio],
                         dia, vistas: [lo que ya se contó ese día] }

   No cuenta quien lo pide en su navegador (No rastrear, Global Privacy Control) ni la cuenta de JROV.
   Para contar algo más basta con `MITOPIA_CONTEOS.cuenta("juego:trineo")`; las claves que valen las dice el servidor
   (`mitopia_es_conteo`, en supabase). Lo carga pref.js en todas las páginas. Fuente: herramientas/centro/recursos/conteos.js */
(function () {
  "use strict";
  if (window.MITOPIA_CONTEOS || navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
  var NOTA = "mitopia_conteos", AL_ABRIR = window.MITOPIA_AL_ABRIR, PAGINA = document.body.dataset;
  var TIENDAS = ["mercado", "boutique", "bazar", "pinceles", "farmacia", "curiosidades", "puesto", "tiendas"];

  function hoy() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function lee(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }

  /* ---------- con quién se habla ---------- */
  function conexion() {
    if (window.MITOPIA_SOCIAL) return Promise.resolve(window.MITOPIA_SOCIAL);
    return new Promise(function (listo, no) {          /* el portal es quien la pide; si se rompió, aquí también hace falta */
      var s = document.createElement("script"); s.src = "social-config.js";
      s.onload = function () { listo(window.MITOPIA_SOCIAL || {}); }; s.onerror = no;
      document.head.appendChild(s);
    });
  }
  function manda(funcion, datos) {
    return conexion().then(function (con) {
      if (!con.url || !con.clave) throw new Error("sin Mundo en línea");
      return fetch(con.url.replace(/\/+$/, "") + "/rest/v1/rpc/" + funcion, { method: "POST", keepalive: true, headers: { apikey: con.clave, "Content-Type": "application/json" }, body: JSON.stringify(datos) });
    }).then(function (r) { if (!r.ok) throw new Error(funcion); });
  }

  /* ---------- conteos ---------- */
  function esJrov() { try { return !!(sessionStorage.getItem("mitopia_adm") || window.MITOPIA_CLASICA && MITOPIA_CLASICA.admin()); } catch (e) { return false; } }
  function nota() {
    var n = lee(NOTA);
    if (!n || !Array.isArray(n.pasos)) n = { llegada: AL_ABRIR && AL_ABRIR.estrena ? hoy() : "", pasos: [] };
    if (n.dia !== hoy() || !Array.isArray(n.vistas)) { n.dia = hoy(); n.vistas = []; }
    return n;
  }
  function guarda(n) { try { localStorage.setItem(NOTA, JSON.stringify(n)); return true; } catch (e) { return false; } }
  /* Suma uno a cada clave que este dispositivo no haya sumado hoy (las del embudo, nunca). Se anota antes de mandar: si la
     red falla se pierde un conteo, que es mejor que contarlo dos veces. */
  function cuenta(claves) {
    if (esJrov()) return;
    var n = nota(), nuevas = [].concat(claves).filter(function (k) { return (/^embudo:/.test(k) ? n.pasos : n.vistas).indexOf(k) < 0; });
    if (!nuevas.length) return;
    nuevas.forEach(function (k) { (/^embudo:/.test(k) ? n.pasos : n.vistas).push(k); });
    if (guarda(n)) manda("anota_conteos", { p_claves: nuevas, p_llegada: n.llegada || null }).catch(function () { /* se perdió uno */ });
  }

  function partida() {
    var uid = null; try { uid = sessionStorage.getItem("mitopia_sesion_tmp") || localStorage.getItem("mitopia_sesion"); } catch (e) { /* sin sesión */ }
    try { return uid && MITOPIA_CLASICA.lee(uid) || null; } catch (e) { return null; }
  }
  /* lo que esta página cuenta */
  function deLaPagina() {
    if (PAGINA.pagina === "isla") return ["lugar:isla"];
    if (PAGINA.pagina === "ciudad") return ["lugar:" + PAGINA.id];
    return TIENDAS.indexOf(PAGINA.pagina) >= 0 ? ["tienda:" + PAGINA.pagina] : [];
  }
  /* los pasos que ya dio quien llegó por primera vez con esta versión o después */
  function delEmbudo() {
    var llegada = nota().llegada, p = partida();
    if (!llegada) return [];
    return [["llega", true], ["cuenta", !!p], ["adopta", !!(p && (p.pets || []).length)], ["juega", !!(p && (p.stats || {}).games)], ["regresa", llegada !== hoy()]]
      .filter(function (paso) { return paso[1]; }).map(function (paso) { return "embudo:" + paso[0]; });
  }

  /* ---------- errores ---------- */
  var mandados = 0;
  /* solo los de Mitopía: ni extensiones del navegador ni cortes de la red */
  function esNuestro(error, archivo) {
    var de = String(archivo || "") + String(error && error.stack || "");
    return de.indexOf(location.origin) >= 0 && !/fetch|network|load failed|ResizeObserver/i.test(String(error && error.message || ""));
  }
  function falla(e, donde) {
    var error = e.error || e.reason, mensaje = String(error && error.message || e.message || "");
    if (!mensaje || !esNuestro(error, e.filename)) return;
    var ya = []; try { ya = JSON.parse(sessionStorage.getItem("mitopia_fallas")) || []; } catch (x) { /* la primera */ }
    if (mandados >= 5 || ya.indexOf(mensaje) >= 0) return;
    mandados++; ya.push(mensaje); try { sessionStorage.setItem("mitopia_fallas", JSON.stringify(ya.slice(-20))); } catch (x) { /* se mandará otra vez */ }
    manda("anota_error", { p_mensaje: (donde || "") + mensaje, p_pagina: location.pathname.split("/").pop() || "index.html", p_version: String((window.MDAT || {}).ver || "") }).catch(function () { /* sin red no hay a quién decirle */ });
  }

  window.MITOPIA_CONTEOS = { cuenta: cuenta };
  cuenta(deLaPagina().concat(delEmbudo()));
  (AL_ABRIR ? AL_ABRIR.fallas : []).forEach(function (e) { falla(e); });
  addEventListener("error", function (e) { falla(e); });
  addEventListener("unhandledrejection", function (e) { falla(e); });
  /* un juego avisa cuando ya se puede jugar: ahí cuenta, y desde ahí también se oyen sus errores */
  var oidos = [];
  addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data || e.data.tipo !== "listo" || PAGINA.pagina !== "juego") return;
    cuenta(["juego:" + PAGINA.id].concat(nota().llegada ? ["embudo:juega"] : []));
    if (oidos.indexOf(e.source) < 0) { oidos.push(e.source); e.source.addEventListener("error", function (x) { falla(x, "Juego: "); }); }
  });
})();
