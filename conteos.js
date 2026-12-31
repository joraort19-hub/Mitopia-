/* Mitopía · conteos anónimos y errores (pestaña «Salud» del Centro de mando)

   Sirve para saber qué se usa, dónde se quedan los que llegan y qué página falla, sin saber de quién se trata. Al servidor
   solo le llega «hoy alguien abrió el juego Trineo»: ni cuenta, ni nombre, ni un número que distinga a un dispositivo de
   otro. Lo que evita contar dos veces lo mismo se queda en este dispositivo:

     mitopia_conteos = { llegada: el día en que llegó ("" si ya venía de antes), pasos: [los del embudo que ya dio],
                         jugados: [los juegos que ya empezó alguna vez], dia, vistas: [lo que ya se contó ese día] }

   No cuenta quien lo pide en su navegador (No rastrear, Global Privacy Control), quien lo apaga en Ajustes o en el Aviso
   de privacidad (la preferencia «conteos»), ni la cuenta de JROV.
   Para contar algo más basta con `MITOPIA_CONTEOS.cuenta("tienda:mercado")`; las claves que valen las dice el servidor
   (`mitopia_es_conteo`, en supabase). Un juego que no vive en su marco avisa con `empieza` y `termina`. Lo carga pref.js en todas las páginas. Fuente: herramientas/centro/recursos/conteos.js */
(function () {
  "use strict";
  if (window.MITOPIA_CONTEOS || navigator.globalPrivacyControl || navigator.doNotTrack === "1") return;
  var NOTA = "mitopia_conteos", AL_ABRIR = window.MITOPIA_AL_ABRIR, PAGINA = document.body.dataset;
  var TIENDAS = ["mercado", "boutique", "bazar", "pinceles", "farmacia", "curiosidades", "puesto", "subastas", "tiendas"];

  function hoy() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function diasDesde(dia) { return Math.round((new Date(hoy()) - new Date(dia)) / 864e5); }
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
  function estaApagado() { return (lee("mitopia_pref") || {}).conteos === false; }
  function esJrov() { try { return !!(sessionStorage.getItem("mitopia_adm") || window.MITOPIA_CLASICA && MITOPIA_CLASICA.admin()); } catch (e) { return false; } }
  function nota() {
    var n = lee(NOTA);
    if (!n || !Array.isArray(n.pasos)) n = { llegada: AL_ABRIR && AL_ABRIR.estrena ? hoy() : "", pasos: [] };
    if (!Array.isArray(n.jugados)) n.jugados = [];
    if (n.dia !== hoy() || !Array.isArray(n.vistas)) { n.dia = hoy(); n.vistas = []; }
    return n;
  }
  function guarda(n) { try { localStorage.setItem(NOTA, JSON.stringify(n)); return true; } catch (e) { return false; } }
  function delCamino(clave) { return /^embudo:/.test(clave); }
  /* Suma uno a cada clave que este dispositivo no haya sumado hoy (las del embudo, nunca). Se anota antes de mandar: si la
     red falla se pierde un conteo, que es mejor que contarlo dos veces. El día en que llegó solo va con los del embudo. */
  function cuenta(claves) {
    if (estaApagado() || esJrov()) return;
    var n = nota(), nuevas = [].concat(claves).filter(function (k) { return (delCamino(k) ? n.pasos : n.vistas).indexOf(k) < 0; });
    if (!nuevas.length) return;
    nuevas.forEach(function (k) { (delCamino(k) ? n.pasos : n.vistas).push(k); });
    if (guarda(n)) manda("anota_conteos", { p_claves: nuevas, p_llegada: nuevas.some(delCamino) && n.llegada || null }).catch(function () { /* se perdió uno */ });
  }

  var VISITA = "visita";      /* la partida de quien juega sin cuenta (portal, cuenta/sesion.js) */
  function cuentaDeAqui() { try { return sessionStorage.getItem("mitopia_sesion_tmp") || localStorage.getItem("mitopia_sesion") || ""; } catch (e) { return ""; } }
  function partida() {
    try { return MITOPIA_CLASICA.lee(cuentaDeAqui() || VISITA) || null; } catch (e) { return null; }
  }
  /* lo que esta página cuenta: que alguien la abrió y, si es una tierra o una tienda, cuál */
  function deLaPagina() {
    var esta = ["pagina:" + MITOPIA_HOJA.nombre];
    if (PAGINA.pagina === "isla") return esta.concat("lugar:isla");
    if (PAGINA.pagina === "ciudad") return esta.concat("lugar:" + PAGINA.id);
    return TIENDAS.indexOf(PAGINA.pagina) >= 0 ? esta.concat("tienda:" + PAGINA.pagina) : esta;
  }
  /* los pasos que ya dio quien llegó por primera vez con esta versión o después; los de la mudanza son su primera hora */
  function delEmbudo() {
    var llegada = nota().llegada, p = partida();
    if (!llegada) return [];
    var dias = diasDesde(llegada), guia = p && p.clasico && (p.clasico.m236 || {}).guia || {}, mudanza = guia.vet ? 0 : guia.p | 0;
    var pasos = [["llega", true], ["cuenta", !!cuentaDeAqui()], ["adopta", !!(p && (p.pets || []).length)], ["juega", !!(p && (p.stats || {}).games)], ["regresa", dias > 0], ["semana", dias >= 7]];
    for (var paso = 1; paso <= 6; paso++) pasos.push(["mudanza" + paso, paso <= mudanza]);
    return pasos.filter(function (x) { return x[1]; }).map(function (x) { return "embudo:" + x[0]; });
  }
  /* el juego de esta página: los de la página «juego» y las Aventuras, que corren en un marco y avisan con mensajes */
  function elJuego() { return PAGINA.pagina === "juego" ? PAGINA.id : PAGINA.pagina === "aventura" ? "aventura-" + PAGINA.id : ""; }
  /* al empezar una partida: cuenta el juego y, si este dispositivo ya lo había empezado antes, que lo repite */
  function empieza(juego) {
    var n = nota(), claves = ["juego:" + juego];
    if (n.jugados.indexOf(juego) >= 0) claves.push("repite:" + juego);
    else if (!estaApagado() && !esJrov()) { n.jugados.push(juego); guarda(n); }
    cuenta(n.llegada ? claves.concat("embudo:juega") : claves);
  }
  function termina(juego) { cuenta("termina:" + juego); }

  /* ---------- errores ---------- */
  var mandados = 0;
  /* solo los de Mitopía: ni extensiones del navegador ni cortes de la red */
  function esNuestro(error, guion) {
    var de = String(guion || "") + String(error && error.stack || "");
    return de.indexOf(location.origin) >= 0 && !/fetch|network|load failed|ResizeObserver/i.test(String(error && error.message || ""));
  }
  function falla(e, donde) {
    var error = e.error || e.reason, mensaje = String(error && error.message || e.message || "");
    if (!mensaje || !esNuestro(error, e.filename)) return;
    var ya = []; try { ya = JSON.parse(sessionStorage.getItem("mitopia_fallas")) || []; } catch (x) { /* la primera */ }
    if (estaApagado() || mandados >= 5 || ya.indexOf(mensaje) >= 0) return;
    mandados++; ya.push(mensaje); try { sessionStorage.setItem("mitopia_fallas", JSON.stringify(ya.slice(-20))); } catch (x) { /* se mandará otra vez */ }
    manda("anota_error", { p_mensaje: (donde || "") + mensaje, p_pagina: MITOPIA_HOJA.nombre + ".html", p_version: String((window.MDAT || {}).ver || "") }).catch(function () { /* sin red no hay a quién decirle */ });
  }

  window.MITOPIA_CONTEOS = { cuenta: cuenta, empieza: empieza, termina: termina };
  cuenta(deLaPagina().concat(delEmbudo()));
  (AL_ABRIR ? AL_ABRIR.fallas : []).forEach(function (e) { falla(e); });
  addEventListener("error", function (e) { falla(e); });
  addEventListener("unhandledrejection", function (e) { falla(e); });
  /* un juego avisa cada vez que una partida está por empezar y cada vez que termina; desde la primera se oyen también sus errores */
  var oidos = [];
  addEventListener("message", function (e) {
    var juego = elJuego();
    if (e.origin !== location.origin || !e.data || !juego) return;
    if (e.data.tipo === "fin") { termina(juego); return; }
    if (e.data.tipo !== "listo") return;
    empieza(juego);
    if (oidos.indexOf(e.source) < 0) { oidos.push(e.source); e.source.addEventListener("error", function (x) { falla(x, "Juego: "); }); }
  });
})();
