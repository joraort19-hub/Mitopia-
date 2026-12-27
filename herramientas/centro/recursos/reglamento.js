/* Mitopía · Reglamento: la lista «Tus reportes», con la respuesta de cada uno.
   Fuente: herramientas/moderacion/recursos/reglamento.js */
(function () {
  "use strict";
  var raiz = document.getElementById("tus-reportes-dyn"), N = window.MitopiaNube; if (!raiz) return;
  var MOTIVOS = { groserias: "Groserías", datos_personales: "Datos personales", acoso: "Acoso o burlas", spam: "Mensajes repetidos", otro: "Otro motivo" };

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function dia(f) { return new Date(f).toLocaleDateString("es-MX", { day: "numeric", month: "long" }); }
  function muestra(partes) { raiz.textContent = ""; partes.forEach(function (p) { raiz.appendChild(p); }); }
  function nota(texto, enlace) {
    var p = el("p", "nota", texto);
    if (enlace) { var a = el("a", null, enlace[0]); a.href = enlace[1]; p.appendChild(document.createTextNode(" ")); p.appendChild(a); }
    muestra([p]);
  }
  function renglon(r) {
    var li = el("li"), cab = el("div");
    cab.appendChild(el("b", null, (MOTIVOS[r.motivo] || MOTIVOS.otro) + (r.sobre ? " · sobre " + r.sobre : "")));
    cab.appendChild(el("span", "regl-estado" + (r.atendido ? " si" : ""), r.atendido ? "Contestado" : "En revisión"));
    li.appendChild(cab); li.appendChild(el("small", null, "Lo enviaste el " + dia(r.creado)));
    if (r.atendido) li.appendChild(el("p", "regl-respuesta", r.respuesta));
    return li;
  }
  function pinta(reportes) {
    if (!reportes.length) { nota("No has enviado reportes en los últimos 90 días. Ojalá nunca haga falta."); return; }
    var lista = el("ul", "regl-reportes"); reportes.forEach(function (r) { lista.appendChild(renglon(r)); });
    muestra([lista]);
  }

  if (!N || !N.activo) { nota("El mundo en línea está apagado en esta copia de Mitopía, así que no hay reportes."); return; }
  function pide() {
    var estado = window.MITOPIA_ESTADO, opciones = { para: "ver aquí la respuesta de cada reporte que envíes", chica: true, alReintentar: pide };
    estado.pon(raiz, "espera", { chica: true, texto: "Buscamos tus reportes.", alReintentar: pide });
    N.listo().then(function (r) {
      if (!r) { estado.sinMundo(raiz, opciones); return; }
      return N.misReportes().then(function (reportes) { pinta(reportes); N.leiMisRespuestas(); });
    }).catch(function (error) { estado.fallo(raiz, error, opciones); });
  }
  pide();
})();
