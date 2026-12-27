/* Centro de mando · «Avisos en tu celular» (pestaña Salud): cada mañana un resumen y, al momento, un aviso de cada reporte grave.
   Cada dispositivo se activa desde ese mismo dispositivo: el navegador da una dirección y sus llaves, y el servidor las guarda.
   mando-salud.js pone esta caja y le da en `u` las piezas del Centro (ver mando-mundo.js). Quien enseña el aviso es sw.js.
   Fuente: herramientas/centro/recursos/mando-celular.js */
(function () {
  "use strict";
  var ESPERA_A_QUE_SALGA = 1500, VECES_QUE_PREGUNTA = 8;
  var EN_IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  var PUEDE = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

  function nombreDelAparato() {
    var ua = navigator.userAgent;
    function primero(lista) { for (var i = 0; i < lista.length; i++) if (lista[i][0].test(ua)) return lista[i][1]; return ""; }
    var navegador = primero([[/Edg/, "Edge"], [/SamsungBrowser/, "Samsung Internet"], [/OPR/, "Opera"], [/Firefox|FxiOS/, "Firefox"], [/Chrome|CriOS/, "Chrome"], [/Safari/, "Safari"]]) || "Navegador";
    var sistema = EN_IPHONE ? (/iPhone/.test(ua) ? "iPhone" : "iPad") : primero([[/Android/, "Android"], [/Windows/, "Windows"], [/Macintosh/, "Mac"], [/CrOS/, "Chromebook"], [/Linux/, "Linux"]]);
    return navegador + (sistema ? " en " + sistema : "");
  }

  /* ---------- la suscripción de este navegador ---------- */
  function suscripcion() {
    if (!PUEDE) return Promise.resolve(null);
    return navigator.serviceWorker.getRegistration().then(function (r) { return r ? r.pushManager.getSubscription() : null; });
  }
  function aBase64url(bytes) { return btoa(String.fromCharCode.apply(null, new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  /* la llave que firma los avisos se crea aquí la primera vez y va directo al servidor, que la guarda cifrada */
  function creaLaLlave(u) {
    return crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]).then(function (par) {
      return Promise.all([crypto.subtle.exportKey("raw", par.publicKey), crypto.subtle.exportKey("jwk", par.privateKey)]);
    }).then(function (x) { return u.rpc("adm_celular_llave", { p_publica: aBase64url(x[0]), p_privada: x[1] }); }).then(function (estado) { return estado.llave; });
  }
  function suscribe(avisos, llave) {
    var pide = { userVisibleOnly: true, applicationServerKey: llave };
    return avisos.subscribe(pide).catch(function (e) {
      if (e.name !== "InvalidStateError") throw e;                 /* quedó una de otra llave: se cambia */
      return avisos.getSubscription().then(function (vieja) { return vieja.unsubscribe(); }).then(function () { return avisos.subscribe(pide); });
    });
  }
  function activa(u, llave) {
    /* el permiso va primero: los navegadores solo dejan pedirlo justo después de tocar el botón */
    return Notification.requestPermission().then(function (dijo) {
      if (dijo !== "granted") throw new Error("El navegador no dio permiso para mandarte avisos.");
      return Promise.all([navigator.serviceWorker.ready, llave || creaLaLlave(u)]);
    }).then(function (x) { return suscribe(x[0].pushManager, x[1]); }).then(function (s) {
      var datos = s.toJSON();
      return u.rpc("adm_celular_guardar", { p_endpoint: datos.endpoint, p_llave: datos.keys.p256dh, p_secreto: datos.keys.auth, p_nombre: nombreDelAparato(), p_centro: location.origin + location.pathname });
    });
  }

  /* ---------- la caja ---------- */
  window.MITOPIA_EN_TU_CELULAR = function (u) {
    var h = u.h, c = u.caja("Avisos en tu celular"), dentro = h("div");
    c.cuerpo.appendChild(h("p", { text: "Cada mañana a las 8, un resumen de Mitopía. Y al momento, un aviso si alguien reporta acoso o datos personales. No llevan nombres, porque se leen con la pantalla bloqueada." }));
    c.cuerpo.appendChild(h("p", { class: "nota", text: "Al tocar un aviso se abre el Centro de mando. Si tu sesión ya se había cerrado, entra como siempre y llegas a la pestaña del aviso." }));
    c.cuerpo.appendChild(dentro);

    function pide() {
      u.cargando(dentro);
      Promise.all([u.rpc("adm_celular"), suscripcion()]).then(function (x) { pinta(x[0], x[1]); }).catch(function (e) { u.fallo(dentro, e); });
    }
    function pinta(estado, propia) {
      var este = propia && estado.aparatos.filter(function (a) { return a.endpoint === propia.endpoint; })[0];
      dentro.innerHTML = "";
      dentro.appendChild(este ? h("p", { class: "mn-ok", text: "✓ Este dispositivo recibe los avisos." }) : paraActivar(estado.llave));
      if (!estado.aparatos.length) return;
      dentro.appendChild(h("h4", { text: "Dónde te avisa" }));
      dentro.appendChild(h("ul", { class: "mn-mini mn-aparatos" }, estado.aparatos.map(function (a) {
        return h("li", null, [h("div", null, [h("b", { text: a.nombre }), a === este ? " (este)" : "", h("small", { class: a.fallo === null ? "" : "mn-error", text: comoVa(a) })]), u.boton("Quitar", "gris", function () { quita(a, a === este && propia); })]);
      })));
      var probar = u.boton("Mandar un aviso de prueba", "azul", function () { prueba(probar); });
      dentro.appendChild(h("p", { class: "fila" }, [probar]));
    }
    function comoVa(a) {
      if (a.fallo !== null) return "El último aviso no le llegó" + (a.fallo ? " (código " + a.fallo + ")" : "") + ". Si se repite, quítalo y vuelve a activarlo.";
      return a.entregado ? "Último aviso: " + u.cuando(a.entregado) : "Activado " + u.cuando(a.creado) + ". Todavía no le toca ningún aviso.";
    }
    function paraActivar(llave) {
      if (EN_IPHONE && !PUEDE) return h("p", { class: "mn-pausa", text: "En el iPhone, los avisos solo llegan a la Mitopía que está en tu pantalla de inicio. Abre esta página en Safari, toca Compartir, luego «Agregar a inicio», y entra al Centro de mando desde ese icono." });
      if (!PUEDE) return h("p", { class: "nota", text: "Este navegador no puede recibir avisos. Prueba con Chrome, Edge o Firefox." });
      if (Notification.permission === "denied") return h("p", { class: "mn-pausa", text: "En este dispositivo los avisos de Mitopía están bloqueados. Permítelos en los ajustes del navegador (Notificaciones) y vuelve a abrir esta página." });
      var b = u.boton("🔔 Avisarme en este dispositivo", "verde-b", function () {
        b.disabled = true;
        activa(u, llave).then(function () { u.aviso("Listo: este dispositivo recibirá los avisos."); pide(); }).catch(function (e) { u.aviso(e.message, true); pide(); });
      });
      return h("p", { class: "fila" }, [b]);
    }
    function quita(a, propia) {
      u.rpc("adm_celular_quitar", { p_id: a.id }).then(function () { return propia ? propia.unsubscribe() : null; }).then(function () { u.aviso(a.nombre + " ya no recibe avisos."); pide(); }).catch(function (e) { u.aviso(e.message, true); });
    }
    /* el aviso sale por otro camino: se pregunta hasta saber si ya se entregó */
    function prueba(b) {
      b.disabled = true;
      u.rpc("adm_celular_prueba").then(function (estado) { return espera(estado.ultimo.creado, VECES_QUE_PREGUNTA); }).then(function (salio) {
        u.aviso(salio ? "El aviso ya salió: debe sonar en unos segundos." : "El aviso no ha salido. Espera un minuto y vuelve a probar.", !salio); pide();
      }).catch(function (e) { u.aviso(e.message, true); pide(); });
    }
    function espera(cual, veces) {
      return new Promise(function (sigue) { setTimeout(sigue, ESPERA_A_QUE_SALGA); }).then(function () { return u.rpc("adm_celular"); }).then(function (estado) {
        if (estado.ultimo.creado !== cual || estado.ultimo.entregado) return true;
        return veces > 1 ? espera(cual, veces - 1) : false;
      });
    }
    pide();
    return c;
  };
})();
