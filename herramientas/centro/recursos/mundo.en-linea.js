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
