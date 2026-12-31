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
