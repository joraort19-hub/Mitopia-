/* Centro de mando · pestaña «Salud»: el semáforo del sitio, los avisos al celular (mando-celular.js), el embudo de
   quienes llegan y qué se usa de verdad.
   Los conteos son anónimos (conteos.js): suman visitas por día, sin saber de quién. mando-nube.js le da sus piezas en `u`
   (ver mando-mundo.js). Fuente: herramientas/centro/recursos/mando-salud.js */
(function () {
  "use strict";
  (window.MITOPIA_PANELES = window.MITOPIA_PANELES || []).push({ id: "salud", icono: "🚦", titulo: "Salud", carga: carga });

  function carga(u, panel) {
    panel.innerHTML = "";
    [semaforo, window.MITOPIA_EN_TU_CELULAR, embudo, uso].forEach(function (seccion) { panel.appendChild(seccion(u)); });
  }
  function selector(u, opciones, puesto, alCambiar) {
    return u.h("select", { "aria-label": "De cuándo", onchange: function () { alCambiar(+this.value); } }, opciones.map(function (x) { return u.h("option", { value: x[0], text: x[1], selected: x[0] === puesto }); }));
  }

  /* ---------- semáforo ---------- */
  var LUZ = [["si", "🟢", "Todo bien"], ["ojo", "🟡", "Ojo"], ["mal", "🔴", "Hay que verlo hoy"]];
  /* de verde a amarillo y de amarillo a rojo */
  var LIMITES = { respuesta: [1500, 6000], espacio: [70, 90], errores: [5, 50] };
  function luz(que, valor) { var l = LIMITES[que]; return valor >= l[1] ? 2 : valor >= l[0] ? 1 : 0; }
  function mide(u) {
    var empieza = performance.now();
    return u.rpc("adm_salud").then(function (s) {
      var ms = Math.round(performance.now() - empieza), lleno = s.espacio / s.limite * 100;
      return { salud: s, luces: [
        { nombre: "El servidor contesta", luz: luz("respuesta", ms), valor: (ms / 1000).toLocaleString("es-MX", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " s", nota: "lo que tardó esta pregunta" },
        { nombre: "Espacio usado", luz: luz("espacio", lleno), valor: lleno.toLocaleString("es-MX", { maximumFractionDigits: 1 }) + " %", nota: Math.round(s.espacio / 1048576) + " de " + Math.round(s.limite / 1048576) + " MB del plan gratis" },
        { nombre: "Errores de hoy", luz: luz("errores", s.errores), valor: u.num(s.errores), nota: "páginas que fallaron a alguien" }] };
    });
  }
  /* una línea para el Resumen: la peor luz y por qué */
  window.MITOPIA_SEMAFORO = function (u) {
    return mide(u).then(function (m) {
      var peor = m.luces.reduce(function (a, b) { return b.luz > a.luz ? b : a; });
      return LUZ[peor.luz][1] + " " + (peor.luz ? LUZ[peor.luz][2] + ": " + peor.nombre.toLowerCase() + " (" + peor.valor + ")" : "El sitio está sano");
    }, function () { return LUZ[2][1] + " El servidor no contesta bien"; });
  };
  function semaforo(u) {
    var h = u.h, c = u.caja("Semáforo");
    function pide() {
      u.cargando(c.cuerpo);
      mide(u).then(function (m) {
        c.cuerpo.innerHTML = "";
        c.cuerpo.appendChild(h("div", { class: "mn-tiles" }, m.luces.map(function (l) {
          return h("div", { class: "mn-tile " + LUZ[l.luz][0] }, [h("small", { text: LUZ[l.luz][1] + " " + l.nombre }), h("b", { text: l.valor }), h("span", { text: LUZ[l.luz][2] + " · " + l.nota })]);
        })));
        var s = m.salud;
        c.cuerpo.appendChild(h("p", { text: "Última partida guardada: " + u.cuando(s.ultima_partida) + ". Copias de partidas a la mano: " + u.num(s.copias) + "." }));
        if (s.lista.length) {
          c.cuerpo.appendChild(h("details", null, [h("summary", { text: "Errores de los últimos 7 días (" + s.lista.length + ")" }), h("ul", { class: "mn-mini" }, s.lista.map(function (e) {
            return h("li", null, [h("b", { text: e.pagina }), " · " + e.mensaje, h("small", { text: e.n + (e.n === 1 ? " vez" : " veces") + " · " + u.cuando(e.ultimo) + (e.version ? " · versión " + e.version : "") })]);
          }))]));
        }
        c.cuerpo.appendChild(h("p", { class: "fila" }, [u.boton("Volver a medir", "azul", pide)]));
      }).catch(function (e) { u.fallo(c.cuerpo, e); });
    }
    pide();
    return c;
  }

  /* ---------- embudo ---------- */
  var PASOS = { llega: "Llegan por primera vez", cuenta: "Crean su cuenta", adopta: "Adoptan un Mitpet", juega: "Juegan su primera partida", regresa: "Regresan otro día" };
  function embudo(u) {
    var h = u.h, c = u.caja("Los que llegan: hasta dónde avanzan"), dentro = h("div");
    function pide(dias) {
      u.cargando(dentro);
      u.rpc("adm_embudo", { p_dias: dias }).then(function (pasos) {
        var llegan = pasos[0].n, caida = null;          /* caida: [el paso donde más se quedan, cuántos] */
        dentro.innerHTML = "";
        if (!llegan) { dentro.appendChild(h("p", { class: "nota", text: "Todavía no hay visitas nuevas en esos días." })); return; }
        dentro.appendChild(u.barras(pasos.map(function (p) { return [PASOS[p.paso], p.n, u.num(p.n) + " · " + Math.round(p.n / llegan * 100) + " %"]; })));
        pasos.slice(1, 4).forEach(function (p, i) { var seVan = pasos[i].n - p.n; if (seVan > 0 && (!caida || seVan > caida[1])) caida = [i, seVan]; });
        if (caida) dentro.appendChild(h("p", null, ["Donde más se quedan: entre «", h("b", { text: PASOS[pasos[caida[0]].paso].toLowerCase() }), "» y «", h("b", { text: PASOS[pasos[caida[0] + 1].paso].toLowerCase() }), "» (" + u.num(caida[1]) + " de " + u.num(pasos[caida[0]].n) + ")."]));
      }).catch(function (e) { u.fallo(dentro, e); });
    }
    c.cuerpo.appendChild(h("p", { class: "mn-form mn-periodo" }, [selector(u, [[7, "Llegaron en los últimos 7 días"], [30, "Llegaron en los últimos 30 días"], [90, "Llegaron en los últimos 3 meses"]], 30, pide)]));
    c.cuerpo.appendChild(dentro);
    c.cuerpo.appendChild(h("p", { class: "nota", text: "Se cuentan dispositivos nuevos, sin nombre ni rastro de quién es cada uno. No cuentan los que ya jugaban antes de esta versión, ni quien pide no ser medido en su navegador, ni lo que haces con tu cuenta." }));
    pide(30);
    return c;
  }

  /* ---------- qué se usa ---------- */
  function uso(u) {
    var h = u.h, c = u.caja("Qué se usa de verdad"), dentro = h("div"), datos = u.datos;
    var GRUPOS = [["Juegos", "juego", Object.assign({ duelo: ["Duelo de tesoros"] }, datos.juegos), function (x) { return x[0]; }, "Partidas por juego"], ["Tierras", "lugar", datos.tierras || {}, function (x) { return x; }, "Visitas por tierra"], ["Tiendas", "tienda", datos.tiendas || {}, function (x) { return x[0]; }, "Visitas por tienda"]];
    function pide(dias) {
      u.cargando(dentro);
      u.rpc("adm_uso", { p_dias: dias }).then(function (todo) {
        dentro.innerHTML = "";
        GRUPOS.forEach(function (g) {
          var cuenta = todo[g[1]] || {}, filas = Object.keys(g[2]).map(function (id) { return [g[3](g[2][id]), cuenta[id] || 0]; }).sort(function (a, b) { return b[1] - a[1]; });
          var usadas = filas.filter(function (f) { return f[1]; }), solas = filas.filter(function (f) { return !f[1]; });
          dentro.appendChild(h("h4", { text: g[4] }));
          if (usadas.length) dentro.appendChild(u.barras(usadas));
          if (solas.length) dentro.appendChild(h("p", { class: "nota" }, [h("b", { text: usadas.length ? "Nadie entró a: " : "Nadie ha entrado a ninguna en esos días" }), usadas.length ? solas.map(function (f) { return f[0]; }).join(", ") + "." : "."]));
        });
      }).catch(function (e) { u.fallo(dentro, e); });
    }
    c.cuerpo.appendChild(h("p", { class: "mn-form mn-periodo" }, [selector(u, [[7, "Últimos 7 días"], [30, "Últimos 30 días"], [90, "Últimos 3 meses"]], 7, pide)]));
    c.cuerpo.appendChild(dentro);
    c.cuerpo.appendChild(h("p", { class: "nota", text: "Cada dispositivo cuenta una vez al día por lugar." }));
    pide(7);
    return c;
  }
})();
