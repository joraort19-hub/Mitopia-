/* Centro de mando · pestaña «Mundo»: lo que JROV decide y vale para todos los jugadores.
   Interruptores, mantenimiento, calendario de eventos y destacados de la portada. mando-nube.js le da sus piezas en `u`
   (h arma elementos, rpc llama al servidor, caja, boton, modal, aviso…) y abre la pestaña. El servidor revisa cada orden.
   Fuente: herramientas/centro/recursos/mando-mundo.js */
(function () {
  "use strict";
  (window.MITOPIA_PANELES = window.MITOPIA_PANELES || []).push({ id: "mundo", icono: "🎪", titulo: "Mundo", carga: carga });

  var HORA_DE_MEXICO = "America/Mexico_City", MINUTO = 6e4;

  function carga(u, panel) {
    u.cargando(panel);
    u.rpc("adm_ajustes").then(function (ajustes) {
      panel.innerHTML = "";
      panel.appendChild(calendario(u));
      [interruptores, mantenimiento, destacados].forEach(function (seccion) { panel.appendChild(seccion(u, ajustes)); });
    }).catch(function (e) { u.fallo(panel, e); });
  }
  /* guarda un ajuste y avisa a todas las páginas; sin valor vuelve a lo de fábrica */
  function guarda(u, clave, valor, dicho) {
    return u.rpc("adm_ajustar", { p_clave: clave, p_valor: valor }).then(function (queda) { u.aviso(dicho); u.avisaAlMundo(); return queda; });
  }
  function elige(u, nombre, opciones, puesto) {
    var s = u.h("select", { "aria-label": nombre });
    opciones.forEach(function (o) { s.appendChild(u.h("option", { value: o[0], text: o[1], selected: String(o[0]) === String(puesto) })); });
    return s;
  }
  function porNombre(a, b) { return a[1].localeCompare(b[1], "es"); }
  function losJuegos(u) { var j = u.datos.juegos || {}; return Object.keys(j).map(function (id) { return [id, j[id][0]]; }).sort(porNombre); }

  /* ---------- interruptores ---------- */
  /* Lo que abre por etapas: con cuántas personas activas en siete días vale la pena encenderlo. */
  var ETAPAS = [
    [25, ["trueques", "retos"], "los trueques y los retos"],
    [100, ["clubes"], "los clubes"],
    [300, ["metas"], "la meta de la comunidad"]
  ];
  var QUE_SE_APAGA = [
    ["plaza", "La Plaza en vivo", "Cerrada, nadie platica ni manda gestos ahí."],
    ["trueques", "Los trueques", "En pausa, nadie propone ni acepta. Los que esperan no se pierden, y las botellas al mar van solo con los habitantes."],
    ["retos", "Los retos", "En pausa, nadie reta. Los que ya se mandaron se pueden jugar y cobrar."],
    ["clubes", "Los clubes", "En pausa, nadie funda uno, entra ni platica en el suyo. Los que hay no se borran."],
    ["metas", "La meta de la comunidad", "En pausa no sale en el torneo de la semana. Quien ya ganó un premio lo puede cobrar."],
    ["regalos", "Los regalos entre jugadores", "En pausa, nadie manda. Los ya mandados se pueden abrir."],
    ["registro", "Las cuentas nuevas", "Cerradas, nadie nuevo se registra. Quien ya tiene cuenta entra igual."]
  ];
  /* «Esta semana entraron 31 personas. Ya puedes abrir los trueques y los retos.» */
  function enQueEtapa(personas, cerrados) {
    var enPausa = ETAPAS.filter(function (etapa) { return etapa[1].some(function (que) { return cerrados.indexOf(que) >= 0; }); });
    var listas = enPausa.filter(function (etapa) { return personas >= etapa[0]; }), espera = enPausa.filter(function (etapa) { return personas < etapa[0]; })[0];
    return "Esta semana " + (personas === 1 ? "entró 1 persona." : "entraron " + personas + " personas.") +
      (listas.length ? " Ya puedes abrir " + listas.map(function (etapa) { return etapa[2]; }).join(" y ") + "." : "") +
      (espera ? " Con " + espera[0] + " conviene abrir " + espera[2] + "." : "");
  }
  function interruptores(u, ajustes) {
    var h = u.h, c = u.caja("Abrir y cerrar"), cerrados = ajustes.apagados.valor.slice();
    var lista = h("div", { class: "mn-interruptores" }), juegos = h("ul", { class: "mn-mini" }), nombres = losJuegos(u);
    function cambia(que, abre, dicho) {
      var queda = cerrados.filter(function (x) { return x !== que; }).concat(abre ? [] : [que]);
      return guarda(u, "apagados", queda, dicho).then(function (valor) { cerrados = valor; pintaLosJuegos(); }, function (e) { u.aviso(e.message, true); throw e; });
    }
    QUE_SE_APAGA.forEach(function (x) {
      var llave = h("input", { type: "checkbox", role: "switch", checked: cerrados.indexOf(x[0]) < 0 });
      llave.addEventListener("change", function () {
        var abre = llave.checked; llave.disabled = true;
        cambia(x[0], abre, x[1] + (abre ? ": abierto otra vez." : ": cerrado. Los jugadores ven un letrero en menos de un minuto."))
          .catch(function () { llave.checked = !abre; }).then(function () { llave.disabled = false; });
      });
      lista.appendChild(h("label", { class: "mn-interruptor" }, [llave, h("span", null, [h("b", { text: x[1] }), h("small", { text: x[2] })])]));
    });
    function pintaLosJuegos() {
      juegos.innerHTML = "";
      nombres.filter(function (j) { return cerrados.indexOf("juego:" + j[0]) >= 0; }).forEach(function (j) {
        juegos.appendChild(h("li", null, [h("b", { text: j[1] }), " · cerrado ", u.boton("Abrir", "verde-b", function () { cambia("juego:" + j[0], true, j[1] + ": abierto otra vez.").catch(function () {}); })]));
      });
      if (!juegos.children.length) juegos.appendChild(h("li", { text: "Todos los juegos están abiertos." }));
    }
    var cual = elige(u, "Juego que se cierra", nombres), etapa = h("p", { class: "nota", role: "status", text: "Contando cuánta gente hubo esta semana…" });
    pintaLosJuegos();
    u.rpc("adm_resumen").then(function (resumen) { etapa.textContent = enQueEtapa(resumen.semana, cerrados); })
      .catch(function () { etapa.textContent = "No se pudo contar la gente de esta semana."; });
    c.cuerpo.appendChild(h("p", { class: "nota", text: "Apaga una llave para cerrar esa parte del mundo sin tocar lo demás. Quien esté a media partida la termina." }));
    c.cuerpo.appendChild(etapa);
    c.cuerpo.appendChild(lista);
    c.cuerpo.appendChild(h("h3", { text: "Un juego en particular" }));
    c.cuerpo.appendChild(h("p", { class: "fila mn-form" }, [cual, u.boton("Cerrar este juego", "naranja", function () {
      cambia("juego:" + cual.value, false, cual.options[cual.selectedIndex].text + ": cerrado.").catch(function () {});
    })]));
    c.cuerpo.appendChild(juegos);
    return c;
  }

  /* ---------- mantenimiento ---------- */
  function mantenimiento(u, ajustes) {
    var h = u.h, c = u.caja("Cerrar Mitopía por mantenimiento");
    function pinta(m) {
      var cerrada = m.activo && (!m.hasta || new Date(m.hasta) > new Date());
      c.cuerpo.innerHTML = "";
      c.cuerpo.appendChild(h("p", { class: "mn-silencio" + (cerrada ? " si" : "") }, cerrada
        ? [h("b", { text: "🚧 Mitopía está cerrada" }), " " + (m.hasta ? "hasta " + u.fecha(m.hasta) : "hasta que la abras") + (m.mensaje ? " · «" + m.mensaje + "»" : "")]
        : [h("b", { text: "✓ Mitopía está abierta." })]));
      c.cuerpo.appendChild(h("p", { class: "fila" }, cerrada
        ? [u.boton("Abrir Mitopía", "verde-b", function () { pon(null, "Mitopía está abierta otra vez."); }), u.boton("Cambiar…", "gris", pregunta)]
        : [u.boton("Cerrar Mitopía…", "naranja", pregunta)]));
      c.cuerpo.appendChild(h("p", { class: "nota", text: "Todos ven una pantalla de «volvemos en un ratito», menos tú. A quien está a media partida no se la corta, y las partidas se siguen guardando." }));
    }
    function pon(valor, dicho) { guarda(u, "mantenimiento", valor, dicho).then(pinta).catch(function (e) { u.aviso(e.message, true); }); }
    function pregunta() {
      var cuanto = elige(u, "Cuánto dura", [[30, "30 minutos"], [60, "1 hora"], [120, "2 horas"], [360, "6 horas"], [0, "Hasta que la abra"]], 60);
      var mensaje = h("input", { type: "text", maxlength: "160", placeholder: "Ej.: Estamos estrenando juegos nuevos" });
      u.modal("Cerrar Mitopía", [h("p", { text: "Nadie podrá entrar mientras dure. Al terminar el plazo se abre sola." }),
        h("label", { class: "mn-modal-campo" }, ["Duración ", cuanto]), h("label", { class: "mn-modal-campo" }, ["Mensaje (lo leen los jugadores) ", mensaje])],
        [["Cancelar", "gris"], ["Cerrar Mitopía", "naranja", function () {
          pon({ activo: true, mensaje: mensaje.value.trim(), hasta: +cuanto.value ? new Date(Date.now() + cuanto.value * MINUTO).toISOString() : null }, "Mitopía quedó cerrada por mantenimiento.");
        }]]);
    }
    pinta(ajustes.mantenimiento.valor);
    return c;
  }

  /* ---------- calendario de eventos ---------- */
  var TIPOS = { aviso: ["📢", "Aviso arriba de cada página"], tema: ["🎨", "Tema del portal"], premio: ["🎁", "Premio para todos"], doble: ["✨", "Premio doble"] };
  var DOBLE_EN = { juegos: "en los juegos", ruedas: "en las ruedas", ambos: "en los juegos y en las ruedas" };
  var TONOS = [["info", "📢 Aviso"], ["fiesta", "🎉 Fiesta"], ["alerta", "⚠️ Importante"]];
  /* la hora de México como la escribe un campo de fecha: 2026-12-27T09:30 */
  function paraElCampo(cuando) { return new Date(cuando).toLocaleString("sv-SE", { timeZone: HORA_DE_MEXICO }).replace(" ", "T").slice(0, 16); }
  function enMexico(cuando) { return new Date(cuando).toLocaleString("es-MX", { timeZone: HORA_DE_MEXICO, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).replace(/\s?([ap])\.\s?m\./, "\u00a0$1.\u00a0m."); }

  function calendario(u) {
    var h = u.h, c = u.caja("Calendario de eventos"), lista = h("div", { class: "mn-eventos" }), formulario = h("div");
    c.cuerpo.appendChild(lista); c.cuerpo.appendChild(formulario);
    function pide() {
      u.cargando(lista);
      u.rpc("adm_eventos").then(function (eventos) {
        lista.innerHTML = "";
        grupo("Ahora", eventos.filter(function (e) { return e.activo; }));
        grupo("Próximos", eventos.filter(function (e) { return !e.activo && !e.termino; }));
        var pasados = eventos.filter(function (e) { return e.termino; }).reverse();
        if (!eventos.length) lista.appendChild(h("p", { text: "No hay eventos programados. Prepara uno y se pone y se quita solo." }));
        if (pasados.length) lista.appendChild(h("details", null, [h("summary", { text: "Los de los últimos 30 días (" + pasados.length + ")" }), filas(pasados)]));
      }).catch(function (e) { u.fallo(lista, e); });
    }
    function grupo(titulo, eventos) { if (eventos.length) { lista.appendChild(h("h3", { text: titulo })); lista.appendChild(filas(eventos)); } }
    function filas(eventos) { return h("ul", { class: "mn-mini" }, eventos.map(fila)); }
    function que(e) {
      var d = e.datos;
      if (e.tipo === "aviso") return "«" + d.texto + "»";
      if (e.tipo === "tema") return "Tema " + u.nombreTema(d.piel) + (d.modo === "omision" ? ", para quien no ha elegido" : ", para todos");
      if (e.tipo === "premio") return u.premioTxt({ mitopuntos: d.mitopuntos, tipo: d.tipo, objeto: d.objeto, cantidad: d.cantidad }) + " · " + u.num(e.entregados) + (e.entregados === 1 ? " entregado" : " entregados");
      return "Premio doble " + DOBLE_EN[d.en];
    }
    function fila(e) {
      return h("li", null, [h("span", { "aria-hidden": "true", text: TIPOS[e.tipo][0] + " " }), h("b", { text: e.titulo }), " · " + que(e),
        h("small", { text: "Del " + enMexico(e.desde) + " al " + enMexico(e.hasta) + ", hora de México" }),
        e.termino ? null : u.boton("Cambiar", "gris", function () { prepara(e); }),
        e.termino ? null : u.boton(e.activo ? "Terminar ahora" : "Quitar", "rosa", function () {
          u.modal((e.activo ? "Terminar «" : "Quitar «") + e.titulo + "»", [h("p", { text: e.activo ? "Deja de valer para todos en menos de un minuto. Lo que ya se dio no se quita." : "Ya no va a empezar." })],
            [["Cancelar", "gris"], [e.activo ? "Terminar" : "Quitar", "rosa", function () {
              u.rpc("adm_evento_quitar", { p_id: e.id }).then(function () { u.aviso("Listo: «" + e.titulo + "» " + (e.activo ? "terminó." : "ya no está en el calendario.")); u.avisaAlMundo(); pide(); }).catch(function (x) { u.aviso(x.message, true); });
            }]]);
        })]);
    }
    /* el formulario: uno nuevo o el que se cambia */
    function prepara(evento) {
      var hora = 60 * MINUTO, enPunto = Math.ceil(Date.now() / hora) * hora, d = evento ? evento.datos : {};
      var tipo = elige(u, "Qué pasa en el evento", Object.keys(TIPOS).map(function (t) { return [t, TIPOS[t].join(" ")]; }), evento ? evento.tipo : "aviso");
      var titulo = h("input", { type: "text", maxlength: "80", required: true, value: evento ? evento.titulo : "", placeholder: "Ej.: Día de Reyes" });
      var desde = h("input", { type: "datetime-local", required: true, value: paraElCampo(evento ? evento.desde : enPunto) });
      var hasta = h("input", { type: "datetime-local", required: true, value: paraElCampo(evento ? evento.hasta : enPunto + 24 * hora) });
      var detalle = h("div", { class: "mn-form" }), lee;
      var partes = {
        aviso: function () {
          var texto = h("textarea", { rows: "2", maxlength: "200", placeholder: "Lo que leerán todos arriba de cada página" }), tono = elige(u, "Tono", TONOS, d.tono);
          texto.value = d.texto || "";
          return [[h("label", null, ["Aviso ", texto]), h("label", null, ["Tono ", tono])], function () { return { texto: texto.value.trim(), tono: tono.value }; }];
        },
        tema: function () {
          var piel = elige(u, "Tema", u.temas, d.piel), modo = elige(u, "Quién lo ve", [["forzar", "Todos, aunque hayan elegido otro"], ["omision", "Solo quien no ha elegido tema"]], d.modo);
          return [[h("label", null, ["Tema ", piel]), h("label", null, ["Quién lo ve ", modo])], function () { return { piel: piel.value, modo: modo.value }; }];
        },
        premio: function () {
          var campos = u.camposDePremio(d);
          return [[h("div", { class: "mn-premio-campos" }, campos.campos), h("p", { class: "nota", text: "Le llega una vez a cada quien, al entrar durante el evento. El nombre del evento es el mensaje que leen." })], campos.lee];
        },
        doble: function () {
          var en = elige(u, "Dónde se da doble", [["juegos", "En los juegos"], ["ruedas", "En las ruedas"], ["ambos", "En los juegos y en las ruedas"]], d.en);
          return [[h("label", null, ["Dónde ", en]), h("p", { class: "nota", text: "En los juegos también se duplica el tope de Mitopuntos del día." })], function () { return { en: en.value }; }];
        }
      };
      function cambiaDeTipo() { var p = partes[tipo.value](); lee = p[1]; detalle.innerHTML = ""; p[0].forEach(function (x) { detalle.appendChild(x); }); }
      tipo.addEventListener("change", cambiaDeTipo); cambiaDeTipo();
      var f = h("form", { class: "mn-form mn-evento" }, [h("h3", { text: evento ? "Cambiar «" + evento.titulo + "»" : "Evento nuevo" }),
        h("div", { class: "mn-campos" }, [h("label", null, ["Qué pasa ", tipo]), h("label", null, ["Nombre del evento ", titulo]), h("label", null, ["Empieza (hora de México) ", desde]), h("label", null, ["Termina (hora de México) ", hasta])]),
        detalle, h("p", { class: "fila" }, [h("button", { class: "btn verde-b", text: evento ? "Guardar cambios" : "Programar" }), u.boton("Cancelar", "gris", cierra)])]);
      f.addEventListener("submit", function (ev) {
        ev.preventDefault(); var datos = lee(); if (!datos) return;
        u.rpc("adm_evento_guardar", { p_tipo: tipo.value, p_titulo: titulo.value.trim(), p_datos: datos, p_desde: desde.value, p_hasta: hasta.value, p_id: evento ? evento.id : null })
          .then(function () { u.aviso("Listo: «" + titulo.value.trim() + "» quedó en el calendario."); u.avisaAlMundo(); cierra(); pide(); }).catch(function (e) { u.aviso(e.message, true); });
      });
      formulario.innerHTML = ""; formulario.appendChild(f); titulo.focus(); f.scrollIntoView({ block: "nearest" });
    }
    function cierra() { formulario.innerHTML = ""; formulario.appendChild(u.boton("+ Programar un evento", "verde-b", function () { prepara(null); })); }
    pide(); cierra();
    return c;
  }

  /* ---------- destacados de la portada ---------- */
  function destacados(u, ajustes) {
    var h = u.h, c = u.caja("Destacados de la portada"), hay = ajustes.destacados.valor, tierras = u.datos.tierras || {}, tiendas = u.datos.tiendas || {};
    var filas = [["juego", "Juego", losJuegos(u)], ["tierra", "Tierra", Object.keys(tierras).map(function (id) { return [id, tierras[id]]; })],
      ["tienda", "Tienda", Object.keys(tiendas).map(function (id) { return [id, tiendas[id][0]]; })]].map(function (x) {
      var puesto = hay[x[0]] || {};
      return { que: x[0], nombre: x[1], cual: elige(u, x[1], [["", "Ninguno"]].concat(x[2]), puesto.id || ""), frase: h("input", { type: "text", maxlength: "80", value: puesto.frase || "", placeholder: "Una frase corta (opcional)", "aria-label": "Frase de " + x[1].toLowerCase() }) };
    });
    var f = h("form", { class: "mn-form" }, filas.map(function (x) { return h("div", { class: "mn-campos" }, [h("label", null, [x.nombre + " ", x.cual]), h("label", null, ["Frase ", x.frase])]); })
      .concat([h("button", { class: "btn verde-b", text: "Guardar destacados" })]));
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var valor = {};
      filas.forEach(function (x) { if (x.cual.value) valor[x.que] = { id: x.cual.value, frase: x.frase.value.trim() }; });
      guarda(u, "destacados", valor, Object.keys(valor).length ? "Destacados guardados: ya salen en la portada." : "La portada ya no lleva destacados.").catch(function (x) { u.aviso(x.message, true); });
    });
    c.cuerpo.appendChild(h("p", { class: "nota", text: "Salen como tarjetas al principio de la portada hasta que los quites." }));
    c.cuerpo.appendChild(f);
    return c;
  }
})();
