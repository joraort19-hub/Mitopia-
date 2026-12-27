  /* ---------- Silencio general ---------- */
  function textoSilencio(s) { return (s.hasta ? "hasta " + fecha(s.hasta) : "hasta que lo quites") + (s.motivo ? " · «" + s.motivo + "»" : ""); }
  function silencioGeneral(el) {
    cargando(el);
    rpc("silencio_vigente").then(function (s) {
      el.innerHTML = "";
      el.appendChild(h("p", { class: "mn-silencio" + (s ? " si" : "") }, s ? [h("b", { text: "🔇 Mitopía está en silencio" }), " " + textoSilencio(s)] : [h("b", { text: "✓ Todos pueden escribir." })]));
      el.appendChild(h("p", { class: "fila" }, s ? [boton("Quitar el silencio", "verde-b", quita), boton("Cambiar…", "gris", pon)] : [boton("Poner en silencio…", "naranja", pon)]));
      el.appendChild(h("p", { class: "nota", text: "Es el freno de emergencia: mientras dure, nadie escribe en la Plaza, los muros, los clubes ni los lemas, y los regalos y trueques van sin nota. Se puede seguir jugando. Tú sí puedes escribir." }));
    }).catch(function (e) { fallo(el, e); });
    function listo(texto) {
      aviso(texto); cargado.resumen = 0; silencioGeneral(el);
      if (window.MitopiaNube && MitopiaNube.silencio) MitopiaNube.silencio(true);
    }
    function quita() { rpc("adm_quitar_silencio").then(function () { listo("Listo: ya todos pueden escribir."); }).catch(function (e) { aviso(e.message, true); }); }
    function pon() {
      var dur = h("select", { "aria-label": "Duración del silencio" });
      [[30, "30 minutos"], [60, "1 hora"], [360, "6 horas"], [1440, "1 día"], [0, "Hasta que lo quite"]].forEach(function (x) { dur.appendChild(h("option", { value: x[0], text: x[1] })); });
      var mot = h("input", { type: "text", maxlength: "160", placeholder: "Ej.: Estamos arreglando la Plaza, volvemos pronto", "aria-label": "Motivo" });
      modal("Poner a Mitopía en silencio", [h("p", { text: "Le toca a todos los jugadores, estén donde estén. En menos de un minuto verán un letrero con el motivo y la hora en que termina." }),
        h("label", { class: "mn-modal-campo" }, ["Duración ", dur]), h("label", { class: "mn-modal-campo" }, ["Motivo (lo leen los jugadores) ", mot])],
        [["Cancelar", "gris"], ["Silenciar Mitopía", "naranja", function () {
          rpc("adm_silenciar", { p_minutos: +dur.value, p_motivo: mot.value.trim() }).then(function () { listo("Mitopía quedó en silencio."); }).catch(function (e) { aviso(e.message, true); });
        }]]);
    }
  }

  /* ---------- Reportes: la cola y la respuesta a quien avisó ---------- */
  var MOTIVOS = { groserias: "Groserías", datos_personales: "Datos personales", acoso: "Acoso", spam: "Spam", otro: "Otro" };
  var ESPERA_LARGA = 86400, ESPERA_MUY_LARGA = 3 * 86400;     // segundos: a partir de ahí la espera se pinta de amarillo y de rojo
  var verContestados = false;
  function duracion(s) {
    if (s < 90) return "1 min"; if (s < 3600) return Math.round(s / 60) + " min"; if (s < 86400) return Math.round(s / 3600) + " h";
    var d = Math.round(s / 86400); return d + (d === 1 ? " día" : " días");
  }
  function segundos(desde, hasta) { return Math.max(0, ((hasta ? new Date(hasta).getTime() : Date.now()) - new Date(desde).getTime()) / 1000); }
  function verJugador(id) { abre("jugadores", true); setTimeout(function () { var f = paneles.jugadores.querySelector(".mn-ficha"); if (f) abreFicha(id, f); }, 300); }
  function reportes(el) {
    cargando(el);
    Promise.all([rpc("adm_reportes", { p_todos: verContestados }), rpc("adm_reportes_tiempos")]).then(function (x) {
      var rs = x[0], t = x[1], titulos = {}; el.innerHTML = "";
      t.respuestas.forEach(function (r) { titulos[r.clave] = r.titulo; });
      marca("moderacion", t.pendientes + ((cache.resumen || {}).alertas | 0));
      el.appendChild(h("ul", { class: "mn-tiempos" }, [
        h("li", null, [h("b", { text: num(t.pendientes) }), t.pendientes === 1 ? " espera respuesta" : " esperan respuesta"]),
        t.mas_antiguo && h("li", null, ["El que más ha esperado: ", h("b", { text: duracion(segundos(t.mas_antiguo)) })]),
        t.contestados > 0 && h("li", null, ["Sueles contestar en ", h("b", { text: duracion(t.espera_s) }), " (" + num(t.contestados) + " en 30 días)"])]));
      var todos = h("input", { type: "checkbox", checked: verContestados }); todos.addEventListener("change", function () { verContestados = todos.checked; reportes(el); });
      el.appendChild(h("p", { class: "fila" }, [h("label", null, [todos, " Ver también los contestados"]), boton("Actualizar", "azul", function () { reportes(el); })]));
      if (!t.pendientes) el.appendChild(h("p", { class: "mn-ok", text: "✓ No hay reportes esperando." }));
      if (rs.length) el.appendChild(h("ul", { class: "mn-mini mn-cola" }, rs.map(function (r) { return renglon(r, titulos); })));
      el.appendChild(h("p", { class: "nota", text: "Primero sale el que más ha esperado. Al responder, quien avisó recibe tu respuesta en la página donde esté y en el Reglamento. La persona reportada nunca se entera de quién avisó." }));
      function renglon(r, titulos) {
        var s = segundos(r.creado, r.atendido_en);
        return h("li", { class: r.atendido ? "contestado" : "" }, [
          h("span", { class: "mn-espera" + (r.atendido ? " si" : s >= ESPERA_MUY_LARGA ? " roja" : s >= ESPERA_LARGA ? " ambar" : ""), text: r.atendido ? "Contestado en " + duracion(s) : "Espera " + duracion(s) }),
          h("b", { text: (MOTIVOS[r.motivo] || r.motivo) + ": " + (r.sobre_nick || "?") }), " · avisó " + (r.de_nick || "?"),
          r.texto ? h("p", { class: "mn-msg", text: "«" + r.texto + "»" }) : null,
          r.atendido ? h("small", { text: "Respuesta: " + (titulos[r.respuesta] || "sin respuesta") + " · " + cuando(r.atendido_en) }) : boton("Responder…", "verde-b", function () { responde(r, t.respuestas, function () { reportes(el); }); }),
          r.sobre ? boton("Ver jugador", "", function () { verJugador(r.sobre); }) : null]);
      }
    }).catch(function (e) { fallo(el, e); });
  }
  function responde(r, respuestas, luego) {
    var opciones = h("div", { class: "mn-respuestas", role: "radiogroup", "aria-label": "Respuesta" }, respuestas.map(function (x, i) {
      return h("label", null, [h("input", { type: "radio", name: "mn-respuesta", value: x.clave, checked: i === 0 }), h("span", null, [h("b", { text: x.titulo }), x.texto])]);
    }));
    modal("Responder a " + (r.de_nick || "quien avisó"), [h("p", { text: "Leerá una de estas respuestas, tal como está aquí. Responder no sanciona a nadie: si hace falta borrar algo o pausar una cuenta, hazlo antes con «Ver jugador»." }), opciones],
      [["Cancelar", "gris"], ["Enviar respuesta", "verde-b", function () {
        rpc("adm_atender_reporte", { p_id: r.id, p_respuesta: opciones.querySelector("input:checked").value }).then(function (x) {
          aviso(x.ok ? "Respuesta enviada." : "Ese reporte ya estaba contestado."); cargado.resumen = 0; luego();
        }).catch(function (e) { aviso(e.message, true); });
      }]]);
  }

