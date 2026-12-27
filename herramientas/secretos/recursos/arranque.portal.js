/* Los secretos de los interiores: cada ilustración cuenta la historia de su lugar y esconde un secreto en uno de sus
   detalles. Aquí va solo lo que hace falta en todas las páginas: qué lugares tienen historia, los títulos que se ganan
   al completar cada tierra y la puerta por la que los módulos usan el portal. Lo demás vive en la carpeta secretos/ del
   sitio (fuente: herramientas/secretos/recursos/secretos/) y se descarga solo donde hace falta.

   Usa del portal: c, x, h, _, z, p, b, q, D, K, xe, fe, je, W, se, qe, Le. */

/* La señal de que este sitio ya tiene secretos en sus interiores: existe en todas las páginas desde que corre el portal. */
window.MITOPIA_SECRETOS = window.MITOPIA_SECRETOS || {};

/* Los edificios del Centro que tienen ilustración, por su tipo de página. Los demás lugares llegan con «?en=…». */
var $SECRETOS_EDIFICIOS = {};                  // el paso «modulos» escribe aquí la tabla
/* El título que se gana al completar la historia de cada tierra, y el de las nueve (clave «fin»). */
var $SECRETOS_TITULOS = {};                    // el paso «modulos» escribe aquí la tabla

/* Los títulos que ya ganó el jugador (los suma la lista de títulos de Mundo vivo). */
function $titulosDeSecretos() {
  var mio = c && c.clasico && c.clasico.secretos, ganados = [];
  if (!mio) return ganados;
  for (var tierra in $SECRETOS_TITULOS) {
    if (tierra === "fin" ? mio.fin : (mio.tesoros || {})[tierra]) ganados.push($SECRETOS_TITULOS[tierra]);
  }
  return ganados;
}

function $secretos() {
  var HOJA = "secretos/secretos.css";
  /* Las páginas que no son un interior y también traen algo de los secretos: el álbum, la repisa del Cuarto y las
     postales del Río y la Orilla, que se abren sobre el mapa del Centro. */
  var OTRAS_PAGINAS = { secretos: 1, cuarto: 1, isla: 1 };

  /* El lugar que se está viendo, si tiene historia: el que vistió lugares.js o el edificio de esta página. */
  function lugar() {
    return z.documentElement.getAttribute("data-lugar") || ($SECRETOS_EDIFICIOS[_] ? _ : "");
  }

  /* La hoja de estilos se pide antes de pintar nada, para que nada se vea sin vestir. */
  function pideHoja() {
    if (p('link[href="' + HOJA + '"]')) return Promise.resolve();
    return new Promise(function (lista) {
      var hoja = z.createElement("link");
      hoja.rel = "stylesheet";
      hoja.href = HOJA;
      hoja.onload = hoja.onerror = function () { lista(); };
      z.head.appendChild(hoja);
    });
  }

  /* La puerta: lo único del portal que ven los módulos de secretos/. */
  function puerta() {
    return {
      pagina: _,
      partida: function () { return c; },
      guarda: function () { return Le(); },
      hoy: function () { return D(); },
      escapa: b, numero: q, uno: p, avisa: se,
      /* Suma Mitopuntos y pone al día la cabecera. */
      paga: function (mitopuntos) { c.coins += mitopuntos; qe(); },
      /* Suma experiencia. Devuelve los avisos de subir de nivel. */
      experiencia: function (puntos) { var avisos = []; fe(puntos, avisos); return avisos; },
      diario: W,
      nombreDeComida: function (id) { return h.com[id] ? h.com[id][0] : ""; },
      iconoDeComida: function (id, lado) { return K("com", id, lado); },
      daComida: function (id) { return h.com[id] ? je(c, "com:" + id) : false; },
      /* El Mitpet que se está viendo (el de «?i=…» o el activo), o null. */
      mitpet: function () { return c.pets[xe()] || null; },
      /* Le sube una necesidad (h hambre, e energía, f felicidad, l limpieza) a ese Mitpet. */
      hazleBien: function (necesidad, puntos) {
        var criatura = c.pets[xe()];
        if (!criatura || !criatura.needs) return false;
        criatura.needs[necesidad] = Math.max(0, Math.min(100, (+criatura.needs[necesidad] || 0) + puntos));
        return true;
      }
    };
  }

  return {
    empieza: function () {
      var clave = lugar();
      if (!x || !c || !clave && !OTRAS_PAGINAS[_]) return;
      Promise.all([import("./secretos/entrada.js"), pideHoja()]).then(function (listos) {
        return listos[0].empieza(puerta(), clave);
      }).catch(function (error) { if (_ === "secretos") $laPaginaFallo(error); else console.error(error); });
    }
  };
}

/* Empieza cuando el portal ya pintó la página. */
(function (empieza) { z.readyState === "loading" ? z.addEventListener("DOMContentLoaded", empieza) : empieza(); })(function () {
  try { $secretos().empieza(); } catch (error) { console.error(error); }
});
