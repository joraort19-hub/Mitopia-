"""Cargas y errores con salida (P15), en lo que habla con el servidor: la conexión, Mundo en línea, la Plaza, tus
reportes y el Centro de mando. Una falla se ve como falla, nunca como una lista vacía.
"""
from comun import parches
from comun.parches import Cambio

# ---------- en-linea.js: la conexión ----------

CAMBIOS_EN_LA_CONEXION: tuple[Cambio, ...] = (
    ('la conexión que no se pudo abrir, en palabras',
     'ponEstado("error", e && e.message === "biblioteca" ? "No se pudo cargar la conexión." : texto(e && e.message, 80));',
     'ponEstado("error", texto(MITOPIA_ESTADO.dicho(e), 120));'),
    ('y la cuenta que no se pudo conectar',
     ' : texto(e && e.message, 80)); return null; });', ' : texto(MITOPIA_ESTADO.dicho(e), 120)); return null; });'),
    ('la conexión se puede volver a intentar sin abrir otra vez la página',
     '  function listo() { return iniciado.then(function () { return esperando || null; }); }\n\n',
     '  function listo() { return iniciado.then(function () { return esperando || null; }); }\n'
     '  /* Si la conexión falló, la vuelve a intentar. Devuelve lo mismo que listo(). */\n'
     '  function reconecta() {\n'
     '    if (estado === "error") { ponEstado("conectando"); inicia2(); }\n'
     '    return listo();\n'
     '  }\n'
     '  addEventListener("online", reconecta);\n\n'),
    ('y la pueden pedir los demás archivos', 'activo: activo, listo: listo, retrato:', 'activo: activo, listo: listo, reconecta: reconecta, retrato:'),
)

# ---------- jugadores.js: Mundo en línea ----------

CAMBIOS_EN_JUGADORES: tuple[Cambio, ...] = (
    ('la espera y las fallas de cada lista',
     '  var cargando = el("p", "plz-nota", "Conectando con el mundo en línea…"); raiz.appendChild(cargando);\n',
     '  var ESTADO = window.MITOPIA_ESTADO;\n'
     '  /* Deja pasar lo que contestó el servidor; si contestó una falla, la explica en `lugar` y ahí se queda. */\n'
     '  function oFalla(lugar, otraVez) {\n'
     '    return function (r) {\n'
     '      if (!r.error) return r;\n'
     '      ESTADO.fallo(lugar, r.error, { chica: true, alReintentar: otraVez });\n'
     '      return new Promise(function () { /* ya no hay nada que pintar */ });\n'
     '    };\n'
     '  }\n'),
    ('por qué no hay conexión',
     '  N.listo().then(function (r) {\n'
     '    var st = N.estado();\n'
     '    if (!r) {\n'
     '      if (st.estado === "sin-cuenta" || !N.local()) { raiz.innerHTML = ""; caja("Necesitas una cuenta").innerHTML = '
     '\'<p>Entra o crea tu cuenta para conocer a otros jugadores.</p><p><a class="btn" href="entrar.html?volver=jugadores.html">Entrar o crear cuenta</a></p>\'; return; }\n'
     '      return pideClave(st.detalle);\n'
     '    }\n'
     '    raiz.innerHTML = "";\n'
     '    var C = r.cliente, YO = r.yo;\n'
     '    if (Q.get("j")) return perfil(C, YO, Q.get("j"));\n'
     '    portada(C, YO);\n'
     '  });\n',
     '  function empieza() {\n'
     '    ESTADO.pon(raiz, "espera", { texto: "Conectando con el Mundo en línea.", alReintentar: empieza });\n'
     '    N.listo().then(function (r) {\n'
     '      var st = N.estado();\n'
     '      if (!r && st.estado === "falta-clave") return pideClave(st.detalle);\n'
     '      if (!r) { ESTADO.sinMundo(raiz, { para: "conocer a otros jugadores", alReintentar: empieza }); return; }\n'
     '      raiz.innerHTML = "";\n'
     '      if (Q.get("j")) return perfil(r.cliente, r.yo, Q.get("j"));\n'
     '      portada(r.cliente, r.yo);\n'
     '    });\n'
     '  }\n'
     '  empieza();\n'),
    ('buscar a alguien', '.limit(24).then(function (r) { rs.innerHTML = "";',
     '.limit(24).then(oFalla(rs, function () { f.requestSubmit(); })).then(function (r) { rs.innerHTML = "";'),
    ('los que llegaron hace poco',
     '    C.from("perfiles").select("id,nick,nivel,criatura,visto").order("visto", { ascending: false }).limit(24).then(function (r) { (r.data || [])',
     '    function recientes() { C.from("perfiles").select("id,nick,nivel,criatura,visto").order("visto", { ascending: false }).limit(24).then(oFalla(rg, recientes)).then(function (r) { rg.innerHTML = ""; (r.data || [])'),
    ('los que llegaron hace poco, al abrir', '"Aún no hay más jugadores registrados.")); });\n', '"Aún no hay más jugadores registrados.")); }); }\n    recientes();\n'),
    ('el salón de la fama', '.limit(10).then(function (r) { tb.innerHTML = "";', '.limit(10).then(oFalla(tb, fama)).then(function (r) { tb.innerHTML = "";'),
    ('el buzón (una falla decía «No tienes regalos pendientes»)',
     '.limit(50).then(function (r) {\n      var rs = r.data || []; cont.innerHTML = "";',
     '.limit(50).then(oFalla(cont, function () { buzon(C, YO, cont); })).then(function (r) {\n      var rs = r.data || []; cont.innerHTML = "";'),
    ('un perfil (una falla decía «No encontré a ese jugador»)',
     '.eq("id", id).maybeSingle().then(function (r) {\n      var p = r.data;',
     '.eq("id", id).maybeSingle().then(oFalla(raiz, empieza)).then(function (r) {\n      var p = r.data;'),
    ('un muro (una falla decía «Todavía no hay mensajes»)',
     '.limit(40).then(function (r) {\n        lista.innerHTML = "";', '.limit(40).then(oFalla(lista, carga)).then(function (r) {\n        lista.innerHTML = "";'),
)

# ---------- plaza.js, reglamento.js y mando-nube.js ----------

CAMBIOS_EN_LA_PLAZA: tuple[Cambio, ...] = (
    ('por qué no se puede entrar a la Plaza',
     'else if (e === "sin-nube") { var st = NUBE.estado(); linea("sis", null, (st.detalle ? st.detalle + " " : "") + "Para entrar a la plaza, conecta tu cuenta en Mundo en línea."); '
     'var ln = el("p", "plz-l sis"); var la = el("a", null, "Conectar mi cuenta →"); la.href = "jugadores.html"; ln.appendChild(la); log.appendChild(ln); }',
     'else if (e === "sin-nube") MITOPIA_ESTADO.sinMundo(log, { para: "platicar en la Plaza", chica: true, alReintentar: function () { sala(id); } });'),
)

CAMBIOS_EN_EL_REGLAMENTO: tuple[Cambio, ...] = (
    ('la nota de antes', '  var SIN_CONEXION = ["Aquí verás la respuesta de cada reporte que envíes con tu cuenta conectada al mundo en línea.", ["Conectar mi cuenta", "jugadores.html"]];\n  if (!N ||', '  if (!N ||'),
    ('la espera, por qué no hay conexión y la falla',
     '  N.listo().then(function (r) {\n    if (!r) { nota.apply(null, SIN_CONEXION); return; }\n'
     '    return N.misReportes().then(function (reportes) { pinta(reportes); N.leiMisRespuestas(); });\n'
     '  }).catch(function () { nota("No se pudieron cargar tus reportes. Vuelve a abrir esta página en un momento."); });\n',
     '  function pide() {\n    var estado = window.MITOPIA_ESTADO, opciones = { para: "ver aquí la respuesta de cada reporte que envíes", chica: true, alReintentar: pide };\n'
     '    estado.pon(raiz, "espera", { chica: true, texto: "Buscamos tus reportes.", alReintentar: pide });\n'
     '    N.listo().then(function (r) {\n      if (!r) { estado.sinMundo(raiz, opciones); return; }\n'
     '      return N.misReportes().then(function (reportes) { pinta(reportes); N.leiMisRespuestas(); });\n'
     '    }).catch(function (error) { estado.fallo(raiz, error, opciones); });\n  }\n  pide();\n'),
)

CAMBIOS_EN_EL_MANDO: tuple[Cambio, ...] = (
    ('la espera de cada panel',
     'function cargando(el) { el.innerHTML = ""; el.appendChild(h("p", { class: "mn-cargando", text: "Cargando…" })); }',
     'function cargando(el) { MITOPIA_ESTADO.pon(el, "espera", { chica: true }); }'),
    ('la falla de cada panel',
     'function fallo(el, e) { el.innerHTML = ""; el.appendChild(h("p", { class: "mn-error", text: "No se pudo cargar: " + (e && e.message || e) })); }',
     'function fallo(el, e) { MITOPIA_ESTADO.fallo(el, e, { titulo: "Esta parte no cargó", chica: true }); }'),
    ('sin conexión con el servidor',
     'paneles[p[0]].innerHTML = ""; paneles[p[0]].appendChild(h("p", { class: "mn-error", text: t }));',
     'MITOPIA_ESTADO.fallo(paneles[p[0]], motivo || new Error(t), { titulo: "Sin conexión con el servidor", chica: true });'),
    ('y su motivo, para distinguir la señal de una falla', '  function sinNube(t) {', '  function sinNube(t, motivo) {'),
    ('el motivo si no se conecta',
     'sinNube("No se pudo conectar con el servidor" + (e.detalle ? ": " + e.detalle : ".")); }',
     'sinNube(e.detalle || "No se pudo conectar con el servidor.", e.detalle); }'),
    ('el motivo si no contesta',
     'sinNube("No se pudo conectar con el servidor: " + (e && e.message || e)); });',
     'sinNube(MITOPIA_ESTADO.dicho(e), e); });'),
)
