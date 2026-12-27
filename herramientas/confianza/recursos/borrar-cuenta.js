/* Mitopía · Ajustes · Borrar mi cuenta.
   Primero comprueba el nombre y la contraseña en este dispositivo (MITOPIA_CUENTA, en portal.js), luego pide al servidor
   que quite la cuenta (MitopiaNube, en en-linea.js) y, solo si allá ya no está, la quita de aquí. Si algo falla no se
   borra nada en ningún lado. Fuente: herramientas/confianza/recursos/borrar-cuenta.js */
(function () {
  "use strict";
  var caja = document.getElementById("borrar-cuenta"), CUENTA = window.MITOPIA_CUENTA;
  if (!caja) return;
  var cuenta = CUENTA && CUENTA.abierta();
  if (!cuenta) { caja.remove(); return; }                    // JROV no tiene cuenta en el dispositivo

  var ESPERA_A_LA_NUBE = 8000;
  var MOTIVOS = {
    red: "No hay conexión con el servidor. Tu cuenta también vive ahí, así que no borramos nada. Revisa tu internet e inténtalo otra vez.",
    espera: "Fueron demasiados intentos. Espera 5 minutos y vuelve a probar.",
    clave: "Esa contraseña no es la de tu cuenta. No borramos nada.",
    nombre: "El nombre no coincide con el de tu cuenta: «" + cuenta.nick + "». No borramos nada.",
    falta_pin: "Es una cuenta familiar. Pide a la persona adulta que escriba su PIN.",
    pin: "Ese PIN no es. No borramos nada.",
    servidor: "El servidor no pudo borrar la cuenta. No borramos nada. Inténtalo más tarde o escríbenos: el correo está en el Aviso de privacidad."
  };

  function el(etiqueta, clase, texto) {
    var e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }
  function campo(nombre, letrero, tipo, atributos) {
    var etiqueta = el("label", null, letrero), entrada = el("input");
    entrada.name = nombre; entrada.type = tipo;
    Object.keys(atributos).forEach(function (a) { entrada.setAttribute(a, atributos[a]); });
    etiqueta.appendChild(entrada);
    return etiqueta;
  }
  function boton(texto, clase, tipo) { var b = el("button", "btn " + clase, texto); b.type = tipo || "button"; return b; }

  /* ---------- lo que se ve ---------- */
  var abrir = boton("Quiero borrar mi cuenta", "gris"), bajar = boton("Descargar mi partida antes", "azul");
  var forma = el("form", "bc-form"), dice = el("p", "bc-dice"), borrar = boton("Borrar para siempre", "rojo", "submit"), mejorNo = boton("Mejor no", "gris");
  var nombre = campo("nick", "Tu nombre de jugador", "text", { maxlength: 20, autocomplete: "off", autocapitalize: "off", spellcheck: "false", required: "" });
  var clave = campo("clave", "Tu contraseña", "password", { autocomplete: "current-password", required: "" });
  var pin = campo("pin", "PIN de la Cuenta familiar", "password", { inputmode: "numeric", maxlength: 6, autocomplete: "off" });
  nombre.appendChild(el("small", null, "Escríbelo para confirmar: " + cuenta.nick));
  dice.setAttribute("role", "status");
  forma.setAttribute("aria-label", "Borrar mi cuenta");
  forma.noValidate = true;
  forma.hidden = pin.hidden = true;
  var botones = el("p", "fila"), arriba = el("p", "fila");
  arriba.append(bajar, abrir);
  botones.append(borrar, mejorNo);
  forma.append(nombre, clave, pin, dice, botones);
  caja.querySelector(".in").append(arriba, forma);

  function di(texto, mal) { dice.textContent = texto; dice.classList.toggle("mal", !!mal); }
  function ocupa(si) { [borrar, mejorNo].forEach(function (b) { b.disabled = si; }); borrar.textContent = si ? "Borrando…" : "Borrar para siempre"; }
  function muestra(si) {
    forma.hidden = !si; abrir.hidden = si; abrir.setAttribute("aria-expanded", String(si));
    forma.reset(); pin.hidden = true; di("");
    (si ? forma.nick : abrir).focus();
  }

  /* ---------- borrar ---------- */
  /* en-linea.js llega un poco después que esta página */
  function laNube() {
    return new Promise(function (listo) {
      var hasta = Date.now() + ESPERA_A_LA_NUBE;
      (function mira() {
        if (window.MitopiaNube || Date.now() > hasta) listo(window.MitopiaNube || null);
        else setTimeout(mira, 100);
      })();
    });
  }
  function enElServidor() {
    return laNube().then(function (nube) {
      if (!nube) return { ok: false, motivo: "red" };
      return nube.listo().catch(function () {}).then(function () { return nube.borraLaCuenta(forma.clave.value, forma.pin.value.trim()); });
    });
  }
  function noSePudo(motivo) {
    ocupa(false);
    di(MOTIVOS[motivo] || MOTIVOS.servidor, motivo !== "falta_pin");
    if (motivo === "falta_pin" || motivo === "pin") { pin.hidden = false; forma.pin.value = ""; forma.pin.focus(); }
    else if (motivo === "nombre") forma.nick.focus();
    else if (motivo === "clave") { forma.clave.value = ""; forma.clave.focus(); }
  }
  forma.addEventListener("submit", function (e) {
    e.preventDefault();
    if (borrar.disabled) return;
    if (forma.nick.value.trim().toLowerCase() !== cuenta.nick.toLowerCase()) { noSePudo("nombre"); return; }
    if (!forma.clave.value) { di("Escribe tu contraseña.", true); forma.clave.focus(); return; }
    ocupa(true); di("Comprobando tu contraseña…");
    /* la comprobación detiene la página un instante: que antes se alcance a ver el letrero */
    setTimeout(function () {
      var es = CUENTA.esSuClave(forma.clave.value);
      if (es !== "si") { noSePudo(es === "espera" ? "espera" : "clave"); return; }
      di("Borrando tu cuenta…");
      enElServidor().then(function (r) {
        if (!r.ok) { if (r.detalle) console.warn("Mitopía, borrar cuenta:", r.detalle); noSePudo(r.motivo); return; }
        CUENTA.olvida(r.id);
        CUENTA.despide();
      }, function (error) { console.error(error); noSePudo("servidor"); });
    }, 40);
  });
  abrir.addEventListener("click", function () { muestra(true); });
  mejorNo.addEventListener("click", function () { muestra(false); });
  bajar.addEventListener("click", function () { var b = document.getElementById("exportar"); if (b) b.click(); });
})();
