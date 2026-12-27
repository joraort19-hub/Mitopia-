/* Aviso opcional de la app instalada (mejora 3): si tú lo enciendes, Mitopía te avisa cuando vuelve una expedición o
   madura tu jardín aunque la app esté cerrada.

   Cómo funciona, sin servidor: la página deja escrito en el aparato qué va a estar listo y cuándo; el trabajador sin
   conexión (sw.js, bloque «avisos-de-hoy») lo revisa cuando el sistema le da turno y, si algo ya está listo y
   Mitopía no está a la vista, muestra el aviso. Solo existe donde el navegador ofrece esa revisión periódica: hoy,
   la app instalada en Android. El turno lo decide el sistema: el aviso llega en las horas siguientes, no al minuto.

   Del portal usa: p (busca un elemento), z (document), _ (tipo de página), x (hay cuenta), c (la partida guardada),
   ae (preferencias de este aparato), T (lo guardado en el aparato), Oe (espera a que la página esté quieta) y
   $hoyDe (portada). Fuente: herramientas/primera-pantalla/recursos/avisos.portal.js */

var $AVISOS = {
  NOMBRE: "avisos-de-hoy",            /* el caché donde queda lo pendiente y la etiqueta de la revisión periódica */
  GUARDADO: "__avisos-de-hoy",
  PREFERENCIAS: "mitopia_pref",
  ELEGIDO: "avisosDeHoy",             /* true: encendidos; false: dijo que no; sin valor: no ha elegido */
  CADA_CUANTO: 3 * 36e5               /* lo mínimo que se le pide al sistema entre una revisión y otra */
};

/* Lo que va a estar listo y cuándo, sin página: [{ cuando, titulo, texto, pagina }], lo más próximo primero.
   `partida` es la misma que usa $hoyTarjetas. Lo que ya está listo no entra: eso lo dice la portada. */
function $avisosPendientes(partida, ahora) {
  var pendientes = [];
  partida.viajes.forEach(function (viaje) {
    if (viaje.vuelve <= ahora) return;
    pendientes.push({
      cuando: viaje.vuelve, titulo: "¡" + viaje.quien + " volvió de su expedición!",
      texto: "Entra a ver qué trajo " + $hoyDe(partida.tierras[viaje.tierra] || "Mitopía") + ".", pagina: "expediciones.html"
    });
  });
  partida.macetas.forEach(function (madura) {
    if (madura === null || madura <= ahora) return;
    pendientes.push({ cuando: madura, titulo: "Tu jardín dio fruto", texto: "Hay una planta lista para cosechar.", pagina: "jardin.html" });
  });
  return pendientes.sort(function (uno, otro) { return uno.cuando - otro.cuando; });
}

function $avisosDeHoy(portada) {
  var QUE_AVISA = "cuando vuelva una expedición o madure tu jardín";

  /* ---------- lo que este aparato puede y lo que elegiste ---------- */

  function sePuede() {
    return "serviceWorker" in navigator && "Notification" in window && "caches" in window && "PeriodicSyncManager" in window &&
      window.matchMedia("(display-mode: standalone)").matches;
  }

  function elegido() {
    return ae()[$AVISOS.ELEGIDO];
  }

  function encendidos() {
    return elegido() === true && sePuede() && Notification.permission === "granted";
  }

  function recuerda(valor) {
    var preferencias = ae();
    preferencias[$AVISOS.ELEGIDO] = valor;
    T.set($AVISOS.PREFERENCIAS, preferencias);
  }

  /* ---------- encender, apagar y dejar escrito lo pendiente ---------- */

  function guardaLoPendiente() {
    var ahora = Date.now(), pendientes = c.pets.length ? $avisosPendientes(portada.partida(ahora), ahora) : [];
    return caches.open($AVISOS.NOMBRE).then(function (cache) {
      return cache.put($AVISOS.GUARDADO, new Response(JSON.stringify({ pendientes: pendientes }), { headers: { "content-type": "application/json" } }));
    });
  }

  function enciende() {
    return Notification.requestPermission().then(function (permiso) {
      if (permiso !== "granted") throw new Error("el dispositivo no dio permiso para avisos");
      return navigator.serviceWorker.ready;
    }).then(function (registro) {
      return registro.periodicSync.register($AVISOS.NOMBRE, { minInterval: $AVISOS.CADA_CUANTO });
    }).then(function () {
      recuerda(true);
      return guardaLoPendiente();
    });
  }

  function apaga() {
    recuerda(false);
    return Promise.all([
      navigator.serviceWorker.ready.then(function (registro) { return registro.periodicSync && registro.periodicSync.unregister($AVISOS.NOMBRE); }),
      caches.delete($AVISOS.NOMBRE)
    ]);
  }

  /* ---------- la invitación de la portada ---------- */

  function invitaEnLaPortada(caja) {
    var renglon = z.createElement("p");
    renglon.className = "hoy-avisos";
    renglon.innerHTML = "<span>¿Te aviso " + QUE_AVISA + '?</span><button type="button" class="chico verde-b" data-avisos="si">Sí, avísame</button>' +
      '<button type="button" class="chico gris" data-avisos="no">Ahora no</button>';
    caja.appendChild(renglon);
    renglon.addEventListener("click", function (toque) {
      var boton = toque.target.closest("[data-avisos]");
      if (!boton) return;
      if (boton.dataset.avisos === "no") { recuerda(false); renglon.remove(); return; }
      enciende().then(function () {
        renglon.textContent = "Listo: te aviso " + QUE_AVISA + ". Se apaga cuando quieras en Ajustes.";
      }, function () {
        renglon.innerHTML = 'Este dispositivo no dejó encender los avisos. Puedes intentarlo otra vez en <a href="ajustes.html#avisos-de-hoy">Ajustes</a>.';
      });
    });
  }

  /* ---------- el recuadro de Ajustes ---------- */

  function pintaLosAjustes(recuadro) {
    var si = encendidos();
    if (!sePuede()) {
      recuadro.innerHTML = "<legend>Avisos de la app</legend><p>Mitopía puede avisarte " + QUE_AVISA +
        '. Por ahora solo funciona en la app instalada en un celular Android. <a href="instalar.html">Cómo instalar Mitopía</a>.</p>';
      return;
    }
    recuadro.innerHTML = "<legend>Avisos de la app</legend><p>Ahora están <b>" + (si ? "encendidos" : "apagados") + "</b>. " +
      (si ? "Te avisamos " : "Si los enciendes, te avisamos ") + QUE_AVISA + '. Llegan cuando tu celular revisa, no al minuto.</p>' +
      '<button type="button" class="' + (si ? "gris" : "verde-b") + '">' + (si ? "Apagar avisos" : "Encender avisos") + '</button><p class="nota" role="status"></p>';
    p("button", recuadro).addEventListener("click", function () {
      (si ? apaga() : enciende()).then(function () { pintaLosAjustes(recuadro); }, function () {
        p(".nota", recuadro).textContent = "Este dispositivo no dejó encender los avisos. Revisa en los ajustes de tu celular que Mitopía tenga permiso de notificaciones.";
      });
    });
  }

  function ponLosAjustes(ajustes) {
    var recuadro = z.createElement("fieldset");
    recuadro.id = "avisos-de-hoy";
    ajustes.appendChild(recuadro);
    pintaLosAjustes(recuadro);
  }

  return {
    /* Al cargar una página, después de la portada. */
    empieza: function () {
      var hoy = p("#hoy"), ajustes = p("#ajustes-dyn");
      if (!x || !c || !c.clasico) return;
      if (_ === "ajustes" && ajustes && !p("#avisos-de-hoy")) ponLosAjustes(ajustes);
      if (_ === "portada" && hoy && !hoy.hidden && c.pets.length && sePuede() && elegido() === undefined) invitaEnLaPortada(hoy);
      if (!encendidos()) return;
      if (navigator.clearAppBadge) navigator.clearAppBadge().catch(function () {});
      Oe().then(guardaLoPendiente).catch(function (error) { console.error(error); });
    }
  };
}
