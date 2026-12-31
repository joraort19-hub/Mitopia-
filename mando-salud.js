/* Centro de mando · pestaña «Salud»: el semáforo del sitio, la prueba con personas (mando-prueba.js), el
   embudo de quienes llegan, qué se usa de verdad (juegos, tierras, tiendas y páginas) y los avisos al celular (mando-celular.js).
   Los conteos son anónimos (conteos.js): suman visitas por día, sin saber de quién. mando-nube.js le da sus piezas en `u`
   (ver mando-mundo.js). Fuente: herramientas/centro/recursos/mando-salud.js */
(function () {
  "use strict";
  (window.MITOPIA_PANELES = window.MITOPIA_PANELES || []).push({ id: "salud", icono: "🚦", titulo: "Salud", carga: carga });

  function carga(u, panel) {
    panel.innerHTML = "";
    [semaforo, window.MITOPIA_LA_PRUEBA, embudo, uso, window.MITOPIA_EN_TU_CELULAR].forEach(function (seccion) { panel.appendChild(seccion(u)); });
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

  /* ---------- los que llegan ---------- */
  var PASOS = {
    llega: "Llegan por primera vez", cuenta: "Crean su cuenta", adopta: "Adoptan un Mitpet", juega: "Juegan su primera partida", regresa: "Regresan otro día", semana: "Siguen viniendo a la semana",
    mudanza1: "Recogen a su Mitpet", mudanza2: "Le dan de comer", mudanza3: "Conocen una tierra", mudanza4: "Juegan una partida", mudanza5: "Giran la rueda", mudanza6: "Cumplen su primera misión"
  };
  /* Dos recorridos: los primeros días y la primera hora (la mudanza). `quedan`: entre qué pasos se busca dónde se van más;
     regresar no se compara, porque quien llegó hoy todavía no ha podido. */
  var RECORRIDOS = [
    { titulo: "Los primeros días", pasos: ["llega", "adopta", "juega", "cuenta", "regresa", "semana"], quedan: 4 },
    { titulo: "La primera hora: la mudanza", pasos: ["llega", "mudanza1", "mudanza2", "mudanza3", "mudanza4", "mudanza5", "mudanza6"], quedan: 7 }];
  function dentroDeUnaFrase(paso) { return paso.charAt(0).toLowerCase() + paso.slice(1); }
  function parte(n, de) { return Math.round(n / de * 100) + " %"; }
  function recorrido(u, r, n) {
    var h = u.h, primero = n[r.pasos[0]] || 0, caida = null, dentro = [h("h4", { text: r.titulo })];          /* caida: [el paso donde más se quedan, cuántos] */
    if (!primero) return dentro.concat(h("p", { class: "nota", text: "Todavía nadie ha dado el primer paso en esos días." }));
    r.pasos.slice(1, r.quedan).forEach(function (paso, i) { var seVan = n[r.pasos[i]] - (n[paso] || 0); if (seVan > 0 && (!caida || seVan > caida[1])) caida = [i, seVan]; });
    dentro.push(u.barras(r.pasos.map(function (paso) { return [PASOS[paso], n[paso] || 0, u.num(n[paso] || 0) + " · " + parte(n[paso] || 0, primero)]; })));
    if (caida) dentro.push(h("p", null, ["Donde más se quedan: entre «", h("b", { text: dentroDeUnaFrase(PASOS[r.pasos[caida[0]]]) }), "» y «", h("b", { text: dentroDeUnaFrase(PASOS[r.pasos[caida[0] + 1]]) }), "» (" + u.num(caida[1]) + " de " + u.num(n[r.pasos[caida[0]]]) + ")."]));
    return dentro;
  }
  function embudo(u) {
    var h = u.h, c = u.caja("Los que llegan: hasta dónde avanzan"), dentro = h("div");
    function pide(dias) {
      u.cargando(dentro);
      u.rpc("adm_embudo", { p_dias: dias }).then(function (pasos) {
        var n = {}; pasos.forEach(function (p) { n[p.paso] = p.n; });
        dentro.innerHTML = "";
        if (!n.llega) { dentro.appendChild(h("p", { class: "nota", text: "Todavía no hay visitas nuevas en esos días." })); return; }
        RECORRIDOS.forEach(function (r) { recorrido(u, r, n).forEach(function (x) { dentro.appendChild(x); }); });
      }).catch(function (e) { u.fallo(dentro, e); });
    }
    c.cuerpo.appendChild(h("p", { class: "mn-form mn-periodo" }, [selector(u, [[7, "Llegaron en los últimos 7 días"], [30, "Llegaron en los últimos 30 días"], [90, "Llegaron en los últimos 3 meses"]], 30, pide)]));
    c.cuerpo.appendChild(dentro);
    c.cuerpo.appendChild(h("p", { class: "nota", text: "Se cuentan dispositivos nuevos, sin nombre ni rastro de quién es cada uno. No cuentan los que ya jugaban antes, ni quien pide no ser medido en su navegador o lo apaga en Ajustes, ni lo que haces con tu cuenta. La mudanza se cuenta desde la versión 28.1." }));
    pide(30);
    return c;
  }

  /* ---------- qué se usa ---------- */
  function uso(u) {
    var h = u.h, c = u.caja("Qué se usa de verdad"), dentro = h("div"), datos = u.datos, tierras = datos.tierras || {};
    var JUEGOS = {}, LUGARES = [["Visitas por tierra", "lugar", tierras], ["Visitas por tienda", "tienda", nombres(datos.tiendas)]];
    Object.assign(JUEGOS, nombres(datos.juegos), { duelo: "Duelo de tesoros" });
    Object.keys(tierras).forEach(function (t) { JUEGOS["aventura-" + t] = "Aventura: " + tierras[t]; });

    /* { id: [nombre, …] } → { id: nombre } */
    function nombres(tabla) { var r = {}; Object.keys(tabla || {}).forEach(function (id) { r[id] = tabla[id][0]; }); return r; }
    /* [id, nombre, cuántos] de lo que alguien abrió, de más a menos, y los nombres de lo que nadie abrió */
    function reparte(nombre, cuenta) {
      var filas = Object.keys(nombre).map(function (id) { return [id, nombre[id], cuenta[id] || 0]; });
      return { usadas: filas.filter(function (f) { return f[2]; }).sort(function (a, b) { return b[2] - a[2]; }), solas: filas.filter(function (f) { return !f[2]; }) };
    }
    function enSerie(solas) { return solas.map(function (f) { return f[1]; }).join(", ") + "."; }
    function nadie(solas, usadas) {
      return h("p", { class: "nota" }, usadas.length ? [h("b", { text: "Nadie entró a: " }), enSerie(solas)] : [h("b", { text: "Nadie ha entrado a ninguna en esos días." })]);
    }
    /* cada juego: en cuántos dispositivos se empezó y, de esos, en cuántos se terminó y en cuántos ya lo conocían y volvieron */
    function juegos(todo) {
      var empieza = todo.juego || {}, termina = todo.termina || {}, repite = todo.repite || {}, r = reparte(JUEGOS, empieza);
      dentro.appendChild(h("h4", { text: "Partidas por juego" }));
      if (r.usadas.length) {
        dentro.appendChild(u.barras(r.usadas.map(function (f) { return [f[1], f[2], u.num(f[2]) + " · acaban " + parte(Math.min(termina[f[0]] || 0, f[2]), f[2]) + " · repiten " + parte(Math.min(repite[f[0]] || 0, f[2]), f[2])]; })));
        dentro.appendChild(h("p", { class: "nota", text: "«Acaban»: de quienes lo empezaron, cuántos llegaron al final de una partida. «Repiten»: cuántos ya lo habían jugado y lo empezaron otra vez." }));
      }
      if (r.solas.length) dentro.appendChild(nadie(r.solas, r.usadas));
    }
    /* las páginas y sus nombres salen del Mapa del sitio, que se arma solo en cada versión */
    function paginas(todo) {
      var caja = h("div"); dentro.appendChild(caja);
      return fetch("sitio.html").then(function (r) { return r.text(); }).then(function (texto) {
        var nombre = {}, direccion = {};
        new DOMParser().parseFromString(texto, "text/html").querySelectorAll("#contenido .caja a[href*='.html']").forEach(function (a) {
          var va = a.getAttribute("href"), suyo = va.replace("?hoja=", "-").replace(".html", "");
          nombre[suyo] = a.textContent;
          direccion[suyo] = va;
        });
        var r = reparte(nombre, todo.pagina || {});
        caja.appendChild(h("h4", { text: "Las páginas más abiertas" }));
        if (!r.usadas.length) { caja.appendChild(nadie(r.solas, r.usadas)); return; }
        caja.appendChild(u.barras(r.usadas.slice(0, 10).map(function (f) { return [f[1], f[2]]; })));
        if (!r.solas.length) { caja.appendChild(h("p", { class: "nota", text: "En esos días se abrieron todas." })); return; }
        caja.appendChild(h("details", null, [h("summary", { text: "Páginas que nadie abrió (" + r.solas.length + " de " + (r.solas.length + r.usadas.length) + ")" }), h("ul", { class: "mn-mini" }, r.solas.map(function (f) { return h("li", null, [h("a", { href: direccion[f[0]], text: f[1] })]); }))]));
      });
    }
    function pide(dias) {
      u.cargando(dentro);
      u.rpc("adm_uso", { p_dias: dias }).then(function (todo) {
        dentro.innerHTML = "";
        juegos(todo);
        LUGARES.forEach(function (g) {
          var r = reparte(g[2], todo[g[1]] || {});
          dentro.appendChild(h("h4", { text: g[0] }));
          if (r.usadas.length) dentro.appendChild(u.barras(r.usadas.map(function (f) { return [f[1], f[2]]; })));
          if (r.solas.length) dentro.appendChild(nadie(r.solas, r.usadas));
        });
        return paginas(todo);
      }).catch(function (e) { u.fallo(dentro, e); });
    }
    c.cuerpo.appendChild(h("p", { class: "mn-form mn-periodo" }, [selector(u, [[7, "Últimos 7 días"], [30, "Últimos 30 días"], [90, "Últimos 3 meses"]], 7, pide)]));
    c.cuerpo.appendChild(dentro);
    c.cuerpo.appendChild(h("p", { class: "nota", text: "Cada dispositivo cuenta una vez al día por juego, lugar y página. Lo que acaban, lo que repiten y las páginas se cuentan desde la versión 28.1." }));
    pide(7);
    return c;
  }
})();
