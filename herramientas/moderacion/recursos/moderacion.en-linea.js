  /* ---------- silencio general ----------
     Lo pone JROV desde el Centro de mando y lo hace valer el servidor: nadie guarda un texto mientras dure. Aquí solo
     se avisa, para que nadie escriba en balde: cada lugar donde se escribe lleva un letrero con el porqué y el hasta
     cuándo, y sus controles quedan quietos. Se revisa cada minuto con la página a la vista. */
  var SILENCIO_K = "mitopia_silencio", CADA_MINUTO = 6e4, dondeSeEscribe = [], relojDelSilencio = null;
  function silencio(fresco) {
    if (!activo) return Promise.resolve(null);
    var c = null; try { c = JSON.parse(sessionStorage.getItem(SILENCIO_K)); } catch (e) {}
    var p = !fresco && c && Date.now() - c.t < CADA_MINUTO ? Promise.resolve(c.s) :
      consulta("silencio_vigente").then(function (s) {
        try { sessionStorage.setItem(SILENCIO_K, JSON.stringify({ t: Date.now(), s: s })); } catch (e) {}
        return s;
      }).catch(function () { return c && c.s; });
    return p.then(function (s) { return s && (!s.hasta || new Date(s.hasta) > Date.now()) ? s : null; });
  }
  function hastaCuando(f) {
    if (!f) return "";
    var d = new Date(f), hora = (d.getHours() % 12 === 1 ? "la " : "las ") + d.toLocaleTimeString("es-MX", { hour: "numeric", minute: "2-digit" });
    return d.toDateString() === new Date().toDateString() ? " hasta " + hora : " hasta el " + d.toLocaleDateString("es-MX", { day: "numeric", month: "long" }) + " a " + hora;
  }
  function conPunto(frase) { return /[.!?…]$/.test(frase) ? frase : frase + "."; }
  function revisaElSilencio(fresco) {
    dondeSeEscribe = dondeSeEscribe.filter(function (l) { return l.letrero.isConnected; });
    if (!dondeSeEscribe.length) return;
    silencio(fresco).then(function (s) {
      dondeSeEscribe.forEach(function (l) {
        l.letrero.hidden = !s; l.letrero.textContent = "";
        if (s) {
          l.letrero.appendChild(el("b", null, conPunto("Mitopía está en silencio" + hastaCuando(s.hasta))));
          l.letrero.appendChild(document.createTextNode((s.motivo ? " Motivo: " + conPunto(texto(s.motivo, 160)) : "") + " " + l.mientras));
        }
        l.controles.forEach(function (c) { c.inert = !!s; c.classList.toggle("nube-callado", !!s); });
      });
    });
  }
  /* `controles` se quedan quietos mientras dure el silencio; el letrero va antes de `lugar` y termina con `mientras`,
     lo que sí se puede hacer. A quien administra no lo calla. */
  function respetaElSilencio(lugar, controles, mientras) {
    var L = local(); if (!activo || L && L.uid === "admin-jrov") return;
    var letrero = el("p", "nube-silencio"); letrero.setAttribute("role", "status"); letrero.hidden = true;
    lugar.parentNode.insertBefore(letrero, lugar);
    dondeSeEscribe.push({ letrero: letrero, controles: controles, mientras: mientras });
    revisaElSilencio(false);
    if (relojDelSilencio) return;
    relojDelSilencio = setInterval(function () { if (!document.hidden) revisaElSilencio(true); }, CADA_MINUTO);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) revisaElSilencio(false); });
  }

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
    var r = nuevas[0], otras = nuevas.length - 1, c = el("aside", "nube-respuesta"); c.setAttribute("role", "status");
    var cara = el("img"); cara.src = "img/tenderos22/centro-retrato.webp"; cara.alt = ""; cara.width = cara.height = 56; c.appendChild(cara);
    var d = el("div"); c.appendChild(d);
    d.appendChild(el("b", null, "Contestamos tu reporte" + (r.sobre ? " sobre " + texto(r.sobre, 20) : "")));
    d.appendChild(el("p", null, texto(r.respuesta, 200)));
    if (otras) d.appendChild(el("p", null, "Y hay " + otras + (otras === 1 ? " respuesta más." : " respuestas más.")));
    var botones = el("p", "nube-respuesta-botones"), ya = el("button", "btn chico verde-b", "Entendido"), ver = el("a", null, "Ver mis reportes");
    ya.type = "button"; ver.href = "reglamento.html#tus-reportes"; botones.appendChild(ya); botones.appendChild(ver); d.appendChild(botones);
    ya.addEventListener("click", function () { leiMisRespuestas(); c.remove(); });
    document.body.appendChild(c);
  }
