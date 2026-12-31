/* Centro de mando · «La prueba con personas», en la pestaña Salud: la invitación lista para mandar y lo que contaron.
   Quien participa entra por el enlace y responde desde Mitopía (portal, cuenta/prueba.js); aquí no llega ningún nombre.
   mando-salud.js pone esta caja y le da en `u` las piezas del Centro (ver mando-mundo.js).
   Fuente: herramientas/puertas-abiertas/recursos/mando-prueba.js */
(function () {
  "use strict";
  var INVITACION = "¡Hola! Estoy haciendo Mitopía, un mundo de Mitpets dibujados por mí. ¿Me ayudas a probarlo? Ábrelo en tu celular, dale unos 10 minutos y al final toca «Contar cómo me fue». No pide cuenta ni tu nombre. ";
  var PREGUNTAS = { entendio: "¿Se entiende qué se hace?", facil: "¿Fue fácil moverse?", volveria: "¿Volverían mañana?" };
  var RESPUESTAS = { si: "Sí", "mas-o-menos": "Más o menos", "tal-vez": "Tal vez", no: "No" };
  var APARATOS = { iphone: "iPhone", ipad: "iPad", android: "Android", compu: "Computadora", otro: "Otro aparato" };
  var PASOS = { adopta: "adoptó", come: "le dio de comer", tierra: "conoció una tierra", juega: "jugó", cuenta: "creó su cuenta" };

  window.MITOPIA_LA_PRUEBA = function (u) {
    var h = u.h, c = u.caja("La prueba con personas"), dentro = h("div");
    c.cuerpo.appendChild(h("p", { text: "Invita a entre 10 y 20 personas que no conozcan Mitopía. Cada una entra por este enlace y al final cuenta cómo le fue, sin cuenta y sin nombre." }));
    c.cuerpo.appendChild(invitacion());
    c.cuerpo.appendChild(dentro);
    pide();
    return c;

    function invitacion() {
      var enlace = new URL("index.html?prueba=1", location.href).href, texto = INVITACION + enlace;
      var b = u.boton(navigator.share ? "Mandar la invitación" : "Copiar la invitación", "verde-b", function () {
        if (navigator.share) { navigator.share({ text: texto }).catch(function () { /* la cerró sin mandarla */ }); return; }
        navigator.clipboard.writeText(texto).then(function () { u.aviso("Invitación copiada. Pégala en tu chat."); }, function () { u.aviso("No se pudo copiar. Selecciona el texto y cópialo.", 1); });
      });
      return h("div", null, [h("blockquote", { class: "mn-invitacion", text: texto }), h("p", { class: "fila" }, [b])]);
    }
    function pide() {
      u.cargando(dentro);
      u.rpc("adm_opiniones").then(pinta).catch(function (e) { u.fallo(dentro, e); });
    }
    function pinta(opiniones) {
      dentro.innerHTML = "";
      if (!opiniones.length) { dentro.appendChild(h("p", { class: "nota", text: "Todavía nadie ha contado cómo le fue." })); return; }
      dentro.appendChild(h("h4", { text: opiniones.length === 1 ? "Una persona contó cómo le fue" : opiniones.length + " personas contaron cómo les fue" }));
      dentro.appendChild(h("table", { class: "tabla" }, Object.keys(PREGUNTAS).map(function (dato) {
        return h("tr", null, [h("td", { text: PREGUNTAS[dato] }), h("td", { text: enCuantas(opiniones, dato) })]);
      })));
      dentro.appendChild(h("ul", { class: "mn-mini" }, opiniones.map(una)));
    }
    /* «Sí 6 · Más o menos 2 · No 1» */
    function enCuantas(opiniones, dato) {
      return Object.keys(RESPUESTAS).map(function (cual) {
        var n = opiniones.filter(function (o) { return o[dato] === cual; }).length;
        return n ? RESPUESTAS[cual] + " " + u.num(n) : "";
      }).filter(Boolean).join(" · ");
    }
    function una(o) {
      var hizo = o.hizo.map(function (paso) { return PASOS[paso]; }).join(", ") || "no llegó a adoptar";
      return h("li", null, [
        h("div", null, [
          o.gusto ? h("p", null, [h("b", { text: "Le gustó: " }), o.gusto]) : "",
          o.confundio ? h("p", null, [h("b", { text: "Le confundió: " }), o.confundio]) : "",
          h("small", { text: APARATOS[o.aparato] + " · " + hizo + " · ¿volvería? " + RESPUESTAS[o.volveria].toLowerCase() + " · " + u.cuando(o.creada) })]),
        u.boton("Quitar", "gris", function () { u.rpc("adm_opinion_quitar", { p_id: o.id }).then(pide, function (e) { u.fallo(dentro, e); }); })]);
    }
  };
})();
