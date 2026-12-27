/* Centro de mando · pestaña «Economía»: cuántos Mitopuntos nacen y cuántos se gastan cada día, de dónde salen, quiénes
   tienen más, y las palancas para corregir el rumbo sin publicar una versión nueva.
   mando-nube.js le da sus piezas en `u` (ver mando-mundo.js). Fuente: herramientas/centro/recursos/mando-economia.js */
(function () {
  "use strict";
  (window.MITOPIA_PANELES = window.MITOPIA_PANELES || []).push({ id: "economia", icono: "🪙", titulo: "Economía", carga: carga });

  var dias = 14;
  var DE_DONDE = { juegos: "Los juegos", ruedas: "Las ruedas", banco: "El banco (intereses)", tiendas: "Las tiendas", regalos: "Regalos y diarias", comunidad: "Clubes, retos y torneo", cuarto: "El Cuarto y la casa", premios: "Premios de JROV", otros: "Lo demás" };

  function carga(u, panel) {
    panel.innerHTML = "";
    var tablero = u.h("div"), palancas = u.h("div");
    panel.appendChild(tablero); panel.appendChild(palancas);
    elTablero(u, tablero); lasPalancas(u, palancas);
  }
  function corto(n) { return Number(n).toLocaleString("es-MX", { notation: "compact", maximumFractionDigits: 1 }); }
  function diaDe(texto, forma) { return new Date(texto + "T12:00:00").toLocaleDateString("es-MX", forma); }

  /* ---------- tablero ---------- */
  function elTablero(u, el) {
    var h = u.h;
    u.cargando(el);
    u.rpc("adm_economia", { p_dias: dias }).then(function (e) {
      var hoy = e.serie[e.serie.length - 1], nace = suma(e.serie, "nace"), gasta = suma(e.serie, "gasta");
      el.innerHTML = "";
      el.appendChild(h("p", { class: "mn-form mn-periodo" }, [h("select", { "aria-label": "Días que se muestran", onchange: function () { dias = +this.value; elTablero(u, el); } },
        [[7, "Últimos 7 días"], [14, "Últimos 14 días"], [30, "Últimos 30 días"]].map(function (x) { return h("option", { value: x[0], text: x[1], selected: x[0] === dias }); }))]));
      el.appendChild(h("div", { class: "mn-tiles" }, [["Nacieron hoy", hoy.nace, "Mitopuntos que ganaron los jugadores"], ["Se gastaron hoy", hoy.gasta, "Mitopuntos que salieron del mundo"],
        ["Cada día quedan de más", Math.round((nace - gasta) / dias), "promedio de estos " + dias + " días"], ["En manos de todos", e.circulando, "a la mano, en la bóveda y en su tienda"]].map(function (t) {
        return h("div", { class: "mn-tile" }, [h("small", { text: t[0] }), h("b", { text: u.num(t[1]) }), h("span", { text: t[2] })]);
      })));
      el.appendChild(porDia(u, e.serie));
      el.appendChild(h("div", { class: "dos" }, [deDonde(u, e.origenes), quienes(u, e.ricos)]));
    }).catch(function (e) { u.fallo(el, e); });
  }
  function suma(serie, que) { return serie.reduce(function (total, d) { return total + d[que]; }, 0); }

  /* dos barras por día, con la misma escala: lo que nace y lo que se gasta */
  function porDia(u, serie) {
    var h = u.h, c = u.caja("Mitopuntos por día"), mayor = Math.max.apply(null, [1].concat(serie.map(function (d) { return Math.max(d.nace, d.gasta); })));
    var cada = Math.ceil(serie.length / 7);
    c.cuerpo.appendChild(h("p", { class: "mn-leyenda" }, [h("span", { class: "nace", text: "Nacen" }), h("span", { class: "gasta", text: "Se gastan" }), h("small", { text: "la barra más alta: " + corto(mayor) })]));
    c.cuerpo.appendChild(h("div", { class: "mn-pares", role: "group", "aria-label": "Mitopuntos que nacen y que se gastan por día" }, serie.map(function (d, i) {
      var dicho = diaDe(d.dia, { weekday: "short", day: "numeric", month: "short" }) + ": nacen " + u.num(d.nace) + ", se gastan " + u.num(d.gasta) + " (" + d.jugadores + (d.jugadores === 1 ? " jugador)" : " jugadores)");
      return h("div", { class: "mn-par" + (i < serie.length / 3 ? " izq" : i >= serie.length * 2 / 3 ? " der" : ""), tabindex: "0", role: "img", "aria-label": dicho, "data-tip": dicho }, [
        h("i", { class: "nace", style: "--v:" + d.nace / mayor * 100 }), h("i", { class: "gasta", style: "--v:" + d.gasta / mayor * 100 }),
        (serie.length - 1 - i) % cada === 0 ? h("small", { text: diaDe(d.dia, { day: "numeric", month: "short" }) }) : null]);
    })));
    c.cuerpo.appendChild(h("details", { class: "mn-tabla-datos" }, [h("summary", { text: "Ver como tabla" }),
      h("div", { class: "mn-desliza" }, [h("table", { class: "tabla" }, [h("tr", null, ["Día", "Nacen", "Se gastan", "Jugadores"].map(function (t) { return h("th", { text: t }); }))].concat(serie.slice().reverse().map(function (d) {
        return h("tr", null, [h("td", { text: diaDe(d.dia, { weekday: "short", day: "numeric", month: "short" }) }), h("td", { class: "n", text: u.num(d.nace) }), h("td", { class: "n", text: u.num(d.gasta) }), h("td", { class: "n", text: u.num(d.jugadores) })]);
      })))])]));
    c.cuerpo.appendChild(h("p", { class: "nota", text: "Se cuenta desde que cada quien abre Mitopía con esta versión, así que los primeros días salen cortos. Tu cuenta no se suma." }));
    return c;
  }
  function deDonde(u, origenes) {
    var c = u.caja("De dónde salen y a dónde van"), nacen = origenes.filter(function (o) { return o.nace; }), van = origenes.filter(function (o) { return o.gasta; });
    [["Nacen en", nacen, "nace"], ["Se gastan en", van, "gasta"]].forEach(function (x) {
      c.cuerpo.appendChild(u.h("h4", { text: x[0] }));
      c.cuerpo.appendChild(x[1].length ? u.barras(x[1].sort(function (a, b) { return b[x[2]] - a[x[2]]; }).map(function (o) { return [DE_DONDE[o.origen] || o.origen, o[x[2]]]; }), x[2]) : u.h("p", { class: "nota", text: "Nada en estos días." }));
    });
    return c;
  }
  function quienes(u, ricos) {
    var h = u.h, c = u.caja("Quiénes tienen más");
    if (!ricos.length) { c.cuerpo.appendChild(h("p", { class: "nota", text: "Todavía nadie guarda su partida en la nube." })); return c; }
    c.cuerpo.appendChild(h("ol", { class: "mn-mini mn-quienes" }, ricos.map(function (r) {
      return h("li", null, [u.retrato(r.criatura, 40), h("div", null, [h("b", { text: r.nick }), " · " + u.num(r.total) + " MP", h("small", { text: u.num(r.a_la_mano) + " a la mano · ganó " + u.num(r.gano_semana) + " en 7 días" }), u.boton("Ver jugador", "", function () { u.verJugador(r.id); })])]);
    })));
    return c;
  }

  /* ---------- palancas ---------- */
  var RUEDA = ["Premio chico", "Premio mediano", "Premio bueno", "Premio grande", "Premio mayor"];
  function lasPalancas(u, el) {
    var h = u.h, c = u.caja("Palancas"); el.innerHTML = ""; el.appendChild(c); u.cargando(c.cuerpo);
    u.rpc("adm_ajustes").then(function (a) { pinta(a.palancas.valor, a.palancas.fabrica); }).catch(function (e) { u.fallo(c.cuerpo, e); });
    function guarda(valor, dicho) {
      u.rpc("adm_ajustar", { p_clave: "palancas", p_valor: valor }).then(function () { u.aviso(dicho); u.avisaAlMundo(); lasPalancas(u, el); }).catch(function (e) { u.aviso(e.message, true); });
    }
    function pinta(vale, fabrica) {
      function campo(etiqueta, valor, deFabrica, topes, unidad) {
        var x = h("input", { type: "number", required: true, min: String(topes[0]), max: String(topes[1]), step: String(topes[2]), value: String(valor) });
        return { x: x, nodo: h("label", null, [etiqueta + " ", x, h("small", { text: (unidad ? unidad + " · " : "") + "de fábrica: " + u.num(deFabrica) })]) };
      }
      var tope = campo("Tope del día en los juegos", vale.tope, fabrica.tope, [10000, 10000000, 1000], "Mitopuntos por jugador");
      var interes = campo("Interés del banco", vale.interes, fabrica.interes, [0, 5, 0.1], "por ciento al día");
      var maximo = campo("Interés, a lo más", vale.interes_max, fabrica.interes_max, [0, 1000000, 1000], "Mitopuntos al día");
      var rueda = RUEDA.map(function (nombre, i) { return campo(nombre, vale.rueda[i], fabrica.rueda[i], [0, 1000000, 500]); });
      var f = h("form", { class: "mn-form" }, [h("div", { class: "mn-campos" }, [tope.nodo, interes.nodo, maximo.nodo]), h("h4", { text: "Premios en Mitopuntos de las ruedas" }), h("div", { class: "mn-campos chicos" }, rueda.map(function (r) { return r.nodo; })),
        h("p", { class: "fila" }, [h("button", { class: "btn verde-b", text: "Mover las palancas" }), u.boton("Volver a lo de fábrica", "gris", function () { guarda(null, "Las palancas volvieron a lo de fábrica."); })])]);
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        guarda({ tope: +tope.x.value, interes: +interes.x.value, interes_max: +maximo.x.value, rueda: rueda.map(function (r) { return +r.x.value; }) }, "Listo: las palancas ya valen para todos.");
      });
      c.cuerpo.innerHTML = "";
      c.cuerpo.appendChild(h("p", { class: "nota", text: "Valen para todos en menos de un minuto. Lo que ya ganó cada quien no cambia. Mueve una a la vez y mira unos días cómo responde la gráfica." }));
      c.cuerpo.appendChild(f);
    }
  }
})();
