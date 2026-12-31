/* Centro de mando · pestaña «Heraldo»: escribir noticias que salen al momento, abrir encuestas y leer el buzón de recados.
   mando-nube.js le da sus piezas en `u` (ver mando-mundo.js). Fuente: herramientas/centro/recursos/mando-heraldo.js */
(function () {
  "use strict";
  (window.MITOPIA_PANELES = window.MITOPIA_PANELES || []).push({ id: "heraldo", icono: "📰", titulo: "Heraldo", carga: carga });

  var MAS_RESPUESTAS = 6;
  /* las páginas a las que suele llevar una noticia; los juegos y las tierras salen de los datos del sitio */
  var PAGINAS = [["", "Sin enlace"], ["juegos.html", "Salón de juegos"], ["mapa.html", "Mapa del mundo"], ["mundo.html?hoja=calendario", "Calendario"], ["rueda.html", "Rueda del Gran Árbol"], ["plaza.html", "Plaza en vivo"],
    ["diarias.html", "Tu día"], ["cuaderno.html", "Cuaderno de misterios"], ["album.html", "Álbum"], ["records.html?hoja=torneo", "Torneo"], ["diarias.html?hoja=regalo", "Regalo diario"], ["adoptar.html", "Adoptar"], ["tiendas.html?hoja=mercado", "Supermercado de Nutro"], ["ayuda.html?hoja=reglamento", "Reglamento"], ["noticias.html", "Encuesta y buzón"]];

  function carga(u, panel) {
    panel.innerHTML = "";
    [noticias, encuestas, buzon].forEach(function (seccion) { panel.appendChild(seccion(u)); });
  }

  /* ---------- noticias ---------- */
  function noticias(u) {
    var h = u.h, c = u.caja("Noticias"), formulario = h("div"), lista = h("div"), cronistas = u.datos.cronistas || {};
    c.cuerpo.appendChild(formulario); c.cuerpo.appendChild(lista);
    function paginas(puesta) {
      var juegos = u.datos.juegos || {}, tierras = u.datos.tierras || {};
      var clubes = MITOPIA_MUNDO.cerrado("clubes") ? [] : [["plaza.html?hoja=clubes", "Clubes"]];
      var todas = PAGINAS.concat(clubes, Object.keys(tierras).map(function (t) { return [t === "isla" ? "isla.html" : "ciudad-" + t + ".html", tierras[t]]; }), Object.keys(juegos).map(function (j) { return ["juego.html?hoja=" + j, "Juego: " + juegos[j][0]]; }));
      if (puesta && !todas.some(function (p) { return p[0] === puesta; })) todas.push([puesta, puesta]);
      return h("select", { "aria-label": "Botón que lleva a" }, todas.map(function (p) { return h("option", { value: p[0], text: p[1], selected: p[0] === puesta }); }));
    }
    function escribe(n) {
      var titulo = h("input", { type: "text", maxlength: "90", minlength: "3", required: true, value: n ? n.titulo : "", placeholder: "El titular" });
      var entrada = h("input", { type: "text", maxlength: "200", value: n ? n.entrada : "", placeholder: "Lo más importante, en una frase" });
      var cuerpo = h("textarea", { rows: "5", maxlength: "3000", placeholder: "La noticia. Cada renglón es un párrafo." }); cuerpo.value = n ? n.cuerpo : "";
      var cara = h("select", null, Object.keys(cronistas).map(function (k) { return h("option", { value: k, text: cronistas[k][0], selected: n && n.cara === k }); })), enlace = paginas(n ? n.enlace : "");
      var f = h("form", { class: "mn-form" }, [h("h3", { text: n ? "Cambiar la noticia" : "Noticia nueva" }), h("label", null, ["Titular ", titulo]), h("label", null, ["Entrada ", entrada]), h("label", null, ["Noticia ", cuerpo]),
        h("div", { class: "mn-campos" }, [h("label", null, ["La publica ", cara]), h("label", null, ["Botón que lleva a ", enlace])]),
        h("p", { class: "fila" }, [h("button", { class: "btn verde-b", text: n ? "Guardar cambios" : "Publicar en El Heraldo" }), n ? u.boton("Cancelar", "gris", function () { escribe(null); }) : null])]);
      f.addEventListener("submit", function (ev) {
        ev.preventDefault();
        u.rpc("adm_heraldo_guardar", { p_titulo: titulo.value, p_entrada: entrada.value, p_cuerpo: cuerpo.value, p_cara: cara.value, p_enlace: enlace.value, p_id: n ? n.id : null })
          .then(function () { u.aviso(n ? "Noticia corregida." : "Publicada: ya sale en la portada y en El Heraldo."); escribe(null); pide(); }).catch(function (e) { u.aviso(e.message, true); });
      });
      formulario.innerHTML = ""; formulario.appendChild(f);
      if (n) { titulo.focus(); f.scrollIntoView({ block: "nearest" }); }
    }
    function pide() {
      u.cargando(lista);
      u.rpc("heraldo_noticias", { p_cuantas: 40 }).then(function (todas) {
        lista.innerHTML = ""; lista.appendChild(h("h3", { text: "Las que escribiste" }));
        if (!todas.length) { lista.appendChild(h("p", { class: "nota", text: "Todavía ninguna. Las noticias de cada versión siguen saliendo como siempre." })); return; }
        lista.appendChild(h("ul", { class: "mn-mini" }, todas.map(function (n) {
          return h("li", null, [h("b", { text: n.titulo }), n.entrada ? " · " + n.entrada : "", h("small", { text: "La publica " + (cronistas[n.cara] || ["JROV"])[0] + " · " + u.cuando(n.creado) + (n.editado ? " · corregida " + u.cuando(n.editado) : "") }),
            u.boton("Cambiar", "gris", function () { escribe(n); }), u.boton("Borrar", "rosa", function () { borra(n); })]);
        })));
      }).catch(function (e) { u.fallo(lista, e); });
    }
    function borra(n) {
      u.modal("Borrar la noticia", [h("p", { text: "«" + n.titulo + "» deja de salir en la portada y en El Heraldo. No se puede recuperar." })], [["Cancelar", "gris"], ["Borrar", "rosa", function () {
        u.rpc("adm_heraldo_borrar", { p_id: n.id }).then(function () { u.aviso("Noticia borrada."); escribe(null); pide(); }).catch(function (e) { u.aviso(e.message, true); });
      }]]);
    }
    escribe(null); pide();
    return c;
  }

  /* ---------- encuestas ---------- */
  function encuestas(u) {
    var h = u.h, c = u.caja("Encuestas"), lista = h("div"), respuestas = h("div", { class: "mn-form" });
    var pregunta = h("input", { type: "text", maxlength: "140", minlength: "5", required: true, placeholder: "Ej.: ¿Qué tierra quieres que crezca primero?" });
    function respuesta() { var n = respuestas.children.length + 1; if (n > MAS_RESPUESTAS) return; respuestas.appendChild(h("input", { type: "text", maxlength: "60", placeholder: "Respuesta " + n, "aria-label": "Respuesta " + n })); mas.hidden = n === MAS_RESPUESTAS; }
    var mas = u.boton("+ Otra respuesta", "gris", respuesta); respuesta(); respuesta();
    var f = h("form", { class: "mn-form" }, [h("label", null, ["Pregunta ", pregunta]), respuestas, h("p", { class: "fila" }, [mas, h("button", { class: "btn verde-b", text: "Abrir la encuesta" })]),
      h("p", { class: "nota", text: "Sale en El Heraldo. Hay una sola a la vez: al abrir otra, la anterior se cierra. Cada quien vota una vez y ve cómo va al votar." })]);
    f.addEventListener("submit", function (ev) {
      ev.preventDefault(); var opciones = Array.prototype.map.call(respuestas.children, function (x) { return x.value.trim(); }).filter(Boolean);
      u.rpc("adm_encuesta_abrir", { p_pregunta: pregunta.value, p_opciones: opciones }).then(function () {
        u.aviso("Encuesta abierta: ya sale en El Heraldo."); f.reset(); while (respuestas.children.length > 2) respuestas.lastChild.remove(); mas.hidden = false; pide();
      }).catch(function (e) { u.aviso(e.message, true); });
    });
    function una(e) {
      var total = e.votos.reduce(function (a, b) { return a + b; }, 0);
      return h("div", { class: "mn-encuesta" }, [h("p", null, [h("b", { text: e.pregunta }), h("small", { text: (e.cerrada ? "Cerrada " + u.cuando(e.cerrada) : "Abierta desde " + u.fecha(e.creado)) + " · " + u.num(total) + (total === 1 ? " voto" : " votos") })]),
        u.barras(e.opciones.map(function (o, i) { return [o, e.votos[i], u.num(e.votos[i]) + " · " + (total ? Math.round(e.votos[i] / total * 100) : 0) + " %"]; })),
        e.cerrada ? null : u.boton("Cerrar la encuesta", "naranja", function () { u.rpc("adm_encuesta_cerrar", { p_id: e.id }).then(function () { u.aviso("Encuesta cerrada."); pide(); }).catch(function (x) { u.aviso(x.message, true); }); })]);
    }
    function pide() {
      u.cargando(lista);
      u.rpc("adm_encuestas").then(function (todas) {
        lista.innerHTML = "";
        var abiertas = todas.filter(function (e) { return !e.cerrada; }), cerradas = todas.filter(function (e) { return e.cerrada; });
        abiertas.forEach(function (e) { lista.appendChild(una(e)); });
        if (cerradas.length) lista.appendChild(h("details", null, [h("summary", { text: "Encuestas cerradas (" + cerradas.length + ")" })].concat(cerradas.map(una))));
      }).catch(function (e) { u.fallo(lista, e); });
    }
    c.cuerpo.appendChild(lista); c.cuerpo.appendChild(f); pide();
    return c;
  }

  /* ---------- buzón ---------- */
  var TEMAS = { juegos: "Los juegos", tierras: "Las tierras", mitpets: "Los Mitpets", plaza: "La Plaza", tiendas: "Las tiendas", clubes: "Los clubes", mapa: "El mapa", celular: "Cómo se ve en el celular", carta: "La Carta de Mitopía" };
  function buzon(u) {
    var h = u.h, c = u.caja("Buzón de recados"), tabla = h("div");
    var dias = h("select", { "aria-label": "De cuándo", onchange: pide }, [[7, "Últimos 7 días"], [30, "Últimos 30 días"], [90, "Últimos 3 meses"]].map(function (x) { return h("option", { value: x[0], text: x[1], selected: x[0] === 30 }); }));
    function pide() {
      u.cargando(tabla);
      u.rpc("adm_buzon", { p_dias: +dias.value }).then(function (temas) {
        tabla.innerHTML = "";
        if (!temas.length) { tabla.appendChild(h("p", { class: "nota", text: "El buzón está vacío en esos días." })); return; }
        tabla.appendChild(h("table", { class: "tabla" }, [h("tr", null, ["Sobre", "💛 Me gusta", "🛠️ Se puede mejorar", "🐞 Algo falla"].map(function (t) { return h("th", { text: t }); }))].concat(temas.map(function (t) {
          return h("tr", null, [h("td", { text: TEMAS[t.tema] || t.tema })].concat([t.gusta, t.mejora, t.falla].map(function (n) { return h("td", { class: "n", text: u.num(n) }); })));
        }))));
      }).catch(function (e) { u.fallo(tabla, e); });
    }
    c.cuerpo.appendChild(h("p", { class: "mn-form mn-periodo" }, [dias])); c.cuerpo.appendChild(tabla);
    c.cuerpo.appendChild(h("p", { class: "nota", text: "Los jugadores eligen de listas fijas, así que aquí no llega texto que haya que moderar. Cada quien deja hasta 5 recados al día." }));
    pide();
    return c;
  }
})();
