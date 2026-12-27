  /* ---------- piezas para las pestañas que viven en su propio archivo (mando-mundo.js, mando-heraldo.js…) ---------- */
  function piezas() {
    return { h: h, num: num, cuando: cuando, fecha: fecha, aviso: aviso, rpc: rpc, avisaAlMundo: avisaAlMundo, cargando: cargando, fallo: fallo, caja: caja, boton: boton, retrato: retrato,
      modal: modal, barras: barras, camposDePremio: camposDePremio, premioTxt: premioTxt, verJugador: verJugador, nombreJuego: nombreJuego, temas: TEMAS, nombreTema: nombreTema, datos: D };
  }
  /* barras acostadas, una por renglón: [[nombre, cantidad, lo que se lee], …]. La más larga llena el ancho; `clase` cambia su color. */
  function barras(filas, clase) {
    var mayor = Math.max.apply(null, [1].concat(filas.map(function (f) { return +f[1] || 0; })));
    return h("ul", { class: "mn-renglones" + (clase ? " " + clase : "") }, filas.map(function (f) {
      return h("li", null, [h("span", { text: f[0] }), h("b", { text: f[2] == null ? num(f[1]) : f[2] }), h("i", { style: "--v:" + (+f[1] || 0) / mayor * 100, "aria-hidden": "true" })]);
    }));
  }
  /* lo que lleva un premio: Mitopuntos y, si se quiere, un objeto. `lee()` devuelve los datos, o null si falta algo (y lo dice). */
  var listasDeObjetos = 0;
  function camposDePremio(puesto, topes) {
    puesto = puesto || {}; topes = topes || { mitopuntos: 1e6, cantidad: 20 };
    var id = "mn-obj-" + (++listasDeObjetos), OBJETOS = { com: D.com || {}, pin: D.pin || {}, acc: D.acc || {} };
    var mp = h("input", { type: "number", min: "0", max: String(topes.mitopuntos), step: "100", value: String(puesto.mitopuntos || 0), "aria-label": "Mitopuntos" });
    var tipo = h("select", { "aria-label": "Tipo de objeto" }, [["", "Sin objeto"], ["com", "Comida"], ["pin", "Pincel"], ["acc", "Accesorio"]].map(function (x) { return h("option", { value: x[0], text: x[1], selected: x[0] === (puesto.tipo || "") }); }));
    var lista = h("datalist", { id: id }), obj = h("input", { type: "text", list: id, placeholder: "Escribe para buscar el objeto", "aria-label": "Objeto" });
    var cant = h("input", { type: "number", min: "1", max: String(topes.cantidad), value: String(puesto.cantidad || 1), "aria-label": "Cantidad" });
    function conSuClave(k) { return OBJETOS[tipo.value][k][0] + " (" + k + ")"; }
    function cambiaDeTipo() {
      var hay = OBJETOS[tipo.value] || {};
      lista.innerHTML = ""; obj.value = ""; obj.disabled = !tipo.value; cant.disabled = !tipo.value || tipo.value === "acc"; if (tipo.value === "acc") cant.value = "1";
      Object.keys(hay).filter(function (k) { return /^[a-z0-9_-]{1,40}$/.test(k); }).sort(function (a, b) { return String(hay[a][0]).localeCompare(String(hay[b][0]), "es"); })
        .forEach(function (k) { lista.appendChild(h("option", { value: conSuClave(k) })); });
    }
    tipo.addEventListener("change", cambiaDeTipo); cambiaDeTipo();
    if (puesto.objeto && (OBJETOS[puesto.tipo] || {})[puesto.objeto]) obj.value = conSuClave(puesto.objeto);
    function entre(x, minimo, maximo) { return Math.max(minimo, Math.min(maximo, Math.floor(+x || 0))); }
    return {
      campos: [h("label", null, ["Mitopuntos", mp]), h("label", null, ["Objeto", tipo]), h("label", { class: "ancho" }, ["¿Cuál?", obj, lista]), h("label", null, ["Cantidad", cant])],
      lee: function () {
        var m = /\(([a-z0-9_-]{1,40})\)\s*$/.exec(obj.value), premio = { mitopuntos: entre(mp.value, 0, topes.mitopuntos) };
        if (tipo.value && !(m && OBJETOS[tipo.value][m[1]])) { aviso("Elige el objeto de la lista.", true); obj.focus(); return null; }
        if (tipo.value) { premio.tipo = tipo.value; premio.objeto = m[1]; premio.cantidad = entre(cant.value, 1, topes.cantidad); }
        if (!premio.mitopuntos && !premio.objeto) { aviso("Escribe Mitopuntos o elige un objeto.", true); return null; }
        return premio;
      },
      limpia: cambiaDeTipo
    };
  }

  /* ---------- la salud del sitio en una línea, para el Resumen (la mide mando-salud.js) ---------- */
  function lineaDeSalud() {
    var frase = h("span", { text: "⏱️ Midiendo la salud del sitio…" });
    window.MITOPIA_SEMAFORO(piezas()).then(function (dicho) { frase.textContent = dicho; });
    return h("p", { class: "mn-salud-linea" }, [frase, boton("Ver Salud", "", function () { abre("salud", true); })]);
  }

  /* ---------- alertas por jugador, y qué tanto hace falta para que avisen ---------- */
  function alertas(el) {
    cargando(el);
    rpc("adm_alertas_por_jugador", { p_todas: false }).then(function (quienes) {
      el.innerHTML = "";
      if (!quienes.length) el.appendChild(h("p", { class: "mn-ok", text: "✓ Nada raro por revisar." }));
      else el.appendChild(h("ul", { class: "mn-mini mn-quienes" }, quienes.map(unJugador)));
      el.appendChild(h("p", { class: "nota", text: "Una alerta no castiga a nadie: solo avisa que algo subió más rápido de lo normal. Revisa la ficha del jugador antes de decidir." }));
      el.appendChild(aTuMedida());
    }).catch(function (e) { fallo(el, e); });
    function unJugador(q) {
      var faltan = q.nuevas - q.recientes.length;
      return h("li", null, [retrato(q.criatura, 40), h("div", null, [
        h("b", { text: q.nick }), h("span", { class: "mn-espera", text: q.nuevas + (q.nuevas === 1 ? " alerta" : " alertas") }), q.congelado ? h("span", { class: "mn-espera ambar", text: "❄️ Congelada" }) : null,
        h("ul", null, q.recientes.map(function (a) { return h("li", null, [detalle(a), h("small", { text: " · " + cuando(a.creado) })]); }).concat(faltan > 0 ? [h("li", { text: "y " + faltan + " más" })] : [])),
        boton("Ver jugador", "", function () { verJugador(q.jugador); }),
        boton("Todo en orden", "verde-b", function () { rpc("adm_revisar_alertas_de", { p_jugador: q.jugador }).then(function () { cargado.resumen = 0; aviso("Listo: las alertas de " + q.nick + " quedaron revisadas."); alertas(el); }).catch(function (e) { aviso(e.message, true); }); }),
        q.congelado ? null : boton("Congelar partida…", "naranja", function () { congela({ id: q.jugador, nick: q.nick }, function () { alertas(el); }); })])]);
    }
  }
  /* cada medida son dos números: lo que se permite de entrada y lo que se suma por cada minuto o segundo jugado */
  var MEDIDAS = [["Mitopuntos de golpe", "salto_base", "salto_minuto", "por cada minuto jugado"], ["Objetos de golpe", "objetos_base", "objetos_minuto", "por cada minuto jugado"],
    ["Puntos en un récord", "record_base", "record_segundo", "por cada segundo de partida"]];
  function aTuMedida() {
    var dentro = h("div"), d = h("details", { class: "mn-medidas" }, [h("summary", { text: "Cambiar qué me avisa" }), dentro]);
    d.addEventListener("toggle", function () { if (d.open && !dentro.firstChild) pide(); });
    function pide() { cargando(dentro); rpc("adm_ajustes").then(function (a) { pinta(a.alertas.valor, a.alertas.fabrica); }).catch(function (e) { fallo(dentro, e); }); }
    function guarda(valor, dicho) { return rpc("adm_ajustar", { p_clave: "alertas", p_valor: valor }).then(function () { aviso(dicho); pide(); }).catch(function (e) { aviso(e.message, true); }); }
    function pinta(vale, fabrica) {
      var campos = {};
      function campo(clave, etiqueta) { return (campos[clave] = h("input", { type: "number", min: "0", max: "100000000", required: true, value: String(vale[clave]), "aria-label": etiqueta })); }
      var f = h("form", { class: "mn-form" }, MEDIDAS.map(function (m) {
        return h("fieldset", { class: "mn-medida" }, [h("legend", { text: m[0] }), "Avísame si pasan de ", campo(m[1], m[0] + ": de entrada"), " más ", campo(m[2], m[0] + ": " + m[3]), " " + m[3] + ".",
          h("small", { text: "De fábrica: " + num(fabrica[m[1]]) + " más " + num(fabrica[m[2]]) + "." })]);
      }).concat([h("p", { class: "fila" }, [h("button", { class: "btn chico verde-b", text: "Guardar medidas" }), boton("Volver a las de fábrica", "gris", function () { guarda(null, "Las alertas volvieron a sus medidas de fábrica."); })])]));
      f.addEventListener("submit", function (e) {
        e.preventDefault(); var valor = {}; Object.keys(campos).forEach(function (k) { valor[k] = Math.floor(+campos[k].value || 0); });
        guarda(valor, "Medidas guardadas: valen desde la siguiente partida.");
      });
      dentro.innerHTML = ""; dentro.appendChild(f);
    }
    return d;
  }

  /* ---------- congelar una partida y regresarla a una copia (en la ficha del jugador) ---------- */
  function congela(j, listo) {
    var mot = h("input", { type: "text", maxlength: "160", placeholder: "Ej.: Ganó 20 millones en un minuto" });
    modal("Congelar la partida de " + j.nick, [h("p", { text: "Podrá seguir jugando y su partida se guarda, pero no podrá regalar, hacer trueques ni lanzar botellas, y no saldrá en las tablas. Nada se borra: al descongelarla, todo vuelve." }),
      h("label", { class: "mn-modal-campo" }, ["Motivo (solo lo ves tú) ", mot])],
      [["Cancelar", "gris"], ["Congelar", "naranja", function () {
        rpc("adm_congelar", { p_id: j.id, p_motivo: mot.value.trim() }).then(function () { aviso("La partida de " + j.nick + " quedó congelada."); listo(); }).catch(function (e) { aviso(e.message, true); });
      }]]);
  }
  function revisionDePartida(j) {
    var c = caja("Revisar su partida"), estado = h("div"), copias = h("div");
    c.cuerpo.appendChild(estado); c.cuerpo.appendChild(h("h4", { text: "Copias de los últimos días" })); c.cuerpo.appendChild(copias);
    function pideEstado() {
      rpc("adm_congelado", { p_id: j.id }).then(function (x) {
        estado.innerHTML = "";
        estado.appendChild(x
          ? h("p", { class: "mn-pausa" }, [h("b", { text: "❄️ Congelada " + cuando(x.desde) }), x.motivo ? " · " + x.motivo : "", " ", boton("Descongelar", "verde-b", function () {
            rpc("adm_descongelar", { p_id: j.id }).then(function () { aviso("La partida de " + j.nick + " ya no está congelada."); pideEstado(); }).catch(function (e) { aviso(e.message, true); }); })])
          : h("p", null, ["Puede regalar, hacer trueques y salir en las tablas. ", boton("Congelar partida…", "naranja", function () { congela(j, pideEstado); })]));
      }).catch(function (e) { fallo(estado, e); });
    }
    function pideCopias() {
      cargando(copias);
      rpc("adm_copias", { p_jugador: j.id }).then(function (cs) {
        copias.innerHTML = "";
        if (!cs.length) { copias.appendChild(h("p", { class: "nota", text: "Todavía no hay copias. Se toma una al día, la primera vez que guarda." })); return; }
        copias.appendChild(h("ul", { class: "mn-mini" }, cs.map(function (x) {
          var deCuando = (x.motivo === "diaria" ? "Como estaba el " : "Antes de regresarla el ") + fecha(x.tomada);
          return h("li", null, [h("b", { text: deCuando }), " · " + num(x.mitopuntos) + " MP · nivel " + (x.nivel || 1) + " · " + x.criaturas + (x.criaturas === 1 ? " criatura" : " criaturas") + " · " + num(x.comida) + " comidas · " + num(x.accesorios) + " accesorios ",
            boton("Regresar a esta…", "gris", function () { regresa(x, deCuando); })]);
        })));
      }).catch(function (e) { fallo(copias, e); });
    }
    function regresa(x, deCuando) {
      modal("Regresar la partida de " + j.nick, [h("p", { text: deCuando + ", con " + num(x.mitopuntos) + " Mitopuntos." }), h("p", { text: "Le llega la próxima vez que se conecte. Lo que tiene ahora queda guardado como otra copia, por si hay que deshacerlo." })],
        [["Cancelar", "gris"], ["Regresar la partida", "naranja", function () {
          rpc("adm_restaurar_copia", { p_copia: x.id }).then(function () { aviso("Listo: la partida de " + j.nick + " regresó a esa copia."); pideCopias(); }).catch(function (e) { aviso(e.message, true); });
        }]]);
    }
    pideEstado(); pideCopias();
    return c;
  }
