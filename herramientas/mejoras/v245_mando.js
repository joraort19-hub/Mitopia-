  /* ---------- (v24.5) Bloquear temporalmente y Eliminar, junto a «Ver ficha» ---------- */
  function modal(titulo, partes, botones) {
    var caja0 = h("div", { class: "mn-modal-caja", role: "document" }, [h("h3", { text: titulo })].concat(partes));
    var pie = h("p", { class: "fila mn-modal-pie" }); caja0.appendChild(pie);
    var m = h("div", { class: "mn-modal", role: "dialog", "aria-modal": "true", "aria-label": titulo }, [caja0]);
    function cierra() { m.remove(); document.removeEventListener("keydown", tecla); }
    function tecla(e) { if (e.key === "Escape") cierra(); }
    botones.forEach(function (b0) { pie.appendChild(boton(b0[0], b0[1], function () { if (b0[2]) { if (b0[2](cierra) !== false) cierra(); } else cierra(); })); });
    m.addEventListener("click", function (e) { if (e.target === m) cierra(); });
    document.addEventListener("keydown", tecla); document.body.appendChild(m);
    var f = m.querySelector("input,select"); (f || pie.lastChild).focus();
    return m;
  }
  function bloquea(j, recarga) {
    if (j.bloqueado) {
      modal("Desbloquear a " + j.nick, [h("p", { text: "Podrá volver a jugar y a escribir en la Plaza, los muros y los clubes." })], [["Cancelar", "gris"], ["Desbloquear", "verde-b", function () {
        rpc("adm_bloquear", { p_id: j.id, p_dias: 0, p_motivo: "" }).then(function () { aviso(j.nick + " ya no está bloqueado."); recarga(); }).catch(function (e) { aviso(e.message, true); });
      }]]);
      return;
    }
    var dias = h("select", { "aria-label": "Duración del bloqueo" }); [[1, "1 día"], [3, "3 días"], [7, "1 semana"], [14, "2 semanas"], [30, "1 mes"]].forEach(function (x) { dias.appendChild(h("option", { value: x[0], text: x[1] })); });
    var mot = h("input", { type: "text", maxlength: "160", placeholder: "Motivo (lo verá el jugador)", "aria-label": "Motivo" });
    modal("Bloquear temporalmente a " + j.nick, [h("p", { text: "Mientras dure el bloqueo verá una pantalla de cuenta en pausa y no podrá escribir en la Plaza, los muros, los clubes ni mandar regalos. Al terminar el plazo se desbloquea sola." }),
      h("label", { class: "mn-modal-campo" }, ["Duración ", dias]), h("label", { class: "mn-modal-campo" }, ["Motivo ", mot])],
      [["Cancelar", "gris"], ["Bloquear", "naranja", function () {
        rpc("adm_bloquear", { p_id: j.id, p_dias: +dias.value, p_motivo: mot.value.trim() }).then(function () { aviso(j.nick + " quedó bloqueado " + dias.options[dias.selectedIndex].text + "."); recarga(); cargado.resumen = 0; }).catch(function (e) { aviso(e.message, true); });
      }]]);
  }
  function elimina(j, recarga) {
    var conf = h("input", { type: "text", maxlength: "20", autocomplete: "off", placeholder: j.nick, "aria-label": "Escribe el nombre del jugador para confirmar" });
    var mot = h("input", { type: "text", maxlength: "160", placeholder: "Motivo (queda en el registro)", "aria-label": "Motivo" });
    var msg = h("p", { class: "mn-error", role: "alert" });
    modal("Eliminar a " + j.nick, [h("p", { class: "mn-peligro" }, [h("b", { text: "No se puede deshacer." }), " Se borra su cuenta del Mundo en línea con todo lo suyo: partida en la nube, perfil, muro, regalos, récords, trueques, club y estatua. Queda una línea en el registro de eliminados."]),
      h("label", { class: "mn-modal-campo" }, ["Para confirmar, escribe ", h("b", { text: j.nick }), conf]), h("label", { class: "mn-modal-campo" }, ["Motivo ", mot]), msg],
      [["Cancelar", "gris"], ["Eliminar para siempre", "rojo", function (cierra) {
        if (conf.value.trim() !== j.nick) { msg.textContent = "El nombre no coincide."; conf.focus(); return false; }
        rpc("adm_eliminar_jugador", { p_id: j.id, p_confirma: conf.value.trim(), p_motivo: mot.value.trim() }).then(function () { cierra(); aviso("Se eliminó la cuenta de " + j.nick + "."); recarga(); cargado.resumen = 0; })
          .catch(function (e) { msg.textContent = e.message; });
        return false;
      }]]);
  }