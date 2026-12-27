/* Los discos del Cuarto (v26.5): cada tierra tiene el suyo, con su tema completo.

   Un disco se gana jugando los juegos donde suena su tema: los tres de la tierra o, para el del mapa del mundo, el
   Gran Tablero. No hay nada que comprar ni que reclamar: qué discos tiene un jugador se calcula de sus récords, así que
   quien ya había jugado los encuentra ganados. En clasico.discos se guardan dos cosas: cuáles ya se le anunciaron
   (vistos) y cuál puso (suena).

   En el Cuarto hay un estante con los diez. Tocar uno lo pone y enciende la música; tocar el que suena lo quita.

   Del portal usa: p y O (buscan uno o varios elementos), z (document), _ (tipo de página), x (la clave del jugador, o nada si
   está de visita), c (su partida), h (los datos del sitio), Le (guarda la partida), b (escapa texto), $tt (los nombres
   de las tierras) y $escudo (el escudo de una tierra).
   Fuente: herramientas/paisaje-sonoro/portal/discos.portal.js */

var $DISCOS = {
  isla: "Hojas del Gran Árbol", aurora: "Campanas sobre la nieve", caldera: "La máquina no duerme",
  coralina: "Sube la marea", cempasuchil: "Vals de la ofrenda", draco: "El castillo viejo", dulce: "Cajita de caramelo",
  heroes: "Marcha del laurel", oasis: "Tambor del desierto", central: "La vuelta al mundo"
};

/* Los juegos de cada disco y los que al jugador le faltan, sin página: se prueba suelto.
   juegos: los del sitio ({ trineo: ["Trineo veloz", "aurora"] }). marcas: los récords del jugador ({ trineo: … }). */
function $discosDe(juegos, marcas) {
  var DEL_MUNDO = "tablero", DE_TODAS = "escalada";      // el Gran Tablero recorre el mundo y la Escalada mezcla todos los juegos
  var deCual = function (juego) { return juego === DEL_MUNDO ? "central" : juego === DE_TODAS ? "" : juegos[juego][1]; };
  return Object.keys($DISCOS).map(function (tierra) {
    var suyos = Object.keys(juegos).filter(function (juego) { return deCual(juego) === tierra; });
    return { tierra: tierra, titulo: $DISCOS[tierra], juegos: suyos, faltan: suyos.filter(function (juego) { return !marcas[juego]; }) };
  });
}

function $discos(paisaje) {
  var NOTAS_AL_AIRE = 3;
  var discos = [];

  function ganado(disco) { return disco.faltan.length === 0; }
  function deDonde(disco) { return $tt[disco.tierra] || "Mapa del mundo"; }

  function guardado() {
    var suyo = c.clasico.discos = c.clasico.discos || {};
    suyo.vistos = suyo.vistos || [];
    return suyo;
  }

  /* El disco que el jugador dejó puesto, si es suyo. */
  function puesto() {
    return discos.filter(function (disco) { return ganado(disco) && disco.tierra === guardado().suena; })[0] || null;
  }

  /* Anuncia los discos ganados desde la última vez. A quien ya jugaba antes de la v26.5 le llegan juntos en un aviso. */
  function anuncia() {
    var suyo = guardado(), avisos = window.MITOPIA_V236;
    var nuevos = discos.filter(function (disco) { return ganado(disco) && suyo.vistos.indexOf(disco.tierra) < 0; });
    if (!nuevos.length || !avisos) return;
    suyo.vistos = suyo.vistos.concat(nuevos.map(function (disco) { return disco.tierra; }));
    Le();
    avisos.avisa('<i class="disco-vinilo" data-tierra="' + nuevos[0].tierra + '"></i>',
      nuevos.length === 1 ? "¡Ganaste un disco!" : "¡Ganaste " + nuevos.length + " discos!",
      nuevos.length === 1 ? "«" + nuevos[0].titulo + "», la música de " + deDonde(nuevos[0]) + ". Ponlo en tu Cuarto." : "Con la música de las tierras donde has jugado. Ponlos en tu Cuarto.");
    avisos.muestra();
  }

  function queFalta(disco) {
    var enlaces = disco.faltan.map(function (juego) { return '<a href="juego-' + juego + '.html">' + b(h.juegos[juego][0]) + "</a>"; });
    return "Juega " + (enlaces.length > 1 ? enlaces.slice(0, -1).join(", ") + " y " : "") + enlaces[enlaces.length - 1] + ".";
  }

  /* La funda con el escudo de la tierra y su disco asomado. La de uno que falta va vacía. */
  function tarjeta(disco) {
    var es = ganado(disco), marca = es ? "button" : "div";
    return "<" + marca + ' class="disco' + (es ? "" : " falta") + '" data-tierra="' + disco.tierra + '"' + (es ? ' type="button"' : "") + ">" +
      '<span class="disco-funda" aria-hidden="true">' + (es ? '<i class="disco-vinilo" data-tierra="' + disco.tierra + '"></i>' : "") +
      '<span class="disco-tapa">' + $escudo(disco.tierra, 60) + "</span></span>" +
      "<b>" + b(disco.titulo) + "</b><small>" + b(deDonde(disco)) + "</small>" +
      '<small class="disco-estado">' + (es ? "" : queFalta(disco)) + "</small></" + marca + ">";
  }

  /* Deja el estante y el cuarto como lo que suena: el disco puesto da vueltas y del cuarto salen notas. */
  function pinta() {
    var suyo = puesto(), suena = !!suyo && paisaje.musicaEncendida();
    O("#discos button.disco").forEach(function (boton) {
      var es = !!suyo && boton.dataset.tierra === suyo.tierra;
      boton.setAttribute("aria-pressed", es ? "true" : "false");
      boton.classList.toggle("gira", es && suena);
      p(".disco-estado", boton).textContent = !es ? "Poner" : suena ? "Suena ahora" : "Puesto, sin sonar";
    });
    p("#cuarto-dyn .cuarto").classList.toggle("con-disco", suena);
  }

  function toca(tierra) {
    var suyo = puesto(), quita = !!suyo && suyo.tierra === tierra && paisaje.musicaEncendida();
    guardado().suena = quita ? "" : tierra;
    Le();
    paisaje.ponDisco(puesto());
    if (!quita) paisaje.enciendeLaMusica();
    pinta();
  }

  function ponElEstante(cuarto) {
    var notas = "", i;
    for (i = 0; i < NOTAS_AL_AIRE; i++) notas += '<i class="disco-nota" aria-hidden="true">' + (i % 2 ? "♫" : "♪") + "</i>";
    cuarto.insertAdjacentHTML("beforeend", notas);
    (p("#cuarto-dyn .cuarto + .nota") || cuarto).insertAdjacentHTML("afterend",
      '<div class="caja" id="discos"><h2>Discos</h2><div class="in"><p>La música de cada tierra, completa, para que suene en este cuarto. Cada disco se gana en los juegos de su tierra. ' +
      "Tienes <b>" + discos.filter(ganado).length + "</b> de " + discos.length + '.</p><div class="disco-fila">' + discos.map(tarjeta).join("") + "</div></div></div>");
    O("#discos button.disco").forEach(function (boton) { boton.addEventListener("click", function () { toca(boton.dataset.tierra); }); });
    paisaje.cuandoCambie(pinta);
    pinta();
  }

  return {
    /* Al cargar una página, después de que $paisaje empezó. */
    empieza: function () {
      var cuarto = p("#cuarto-dyn .cuarto");
      if (!x || !c || !c.clasico) return;
      discos = $discosDe(h.juegos, Object.assign({}, c.clasico.records, c.clasico.recordsTalento));   // con talento o sin él
      anuncia();
      if (!cuarto) return;
      paisaje.ponDisco(puesto());
      ponElEstante(cuarto);
    }
  };
}
