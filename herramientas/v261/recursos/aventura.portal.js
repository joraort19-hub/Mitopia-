/* Aventuras por tierra (v26.1): el camino de 10 niveles de una tierra. Cada nivel es uno de los juegos de la tierra
   con una pista fija y una meta, y da de 1 a 3 estrellas; el último es el duelo con el guardián. Las estrellas
   juntadas abren los niveles que siguen.

   Cuántas estrellas da una partida lo decide el juego (herramientas/juegos3d, src/aventura/). Aquí va lo que se
   guarda: las mejores estrellas de cada nivel, qué niveles están abiertos y los Mitopuntos por cada estrella nueva.
   Los niveles los trae la página: cada parada del sendero dice su juego, su meta y cuántas estrellas pide (los
   escribe herramientas/v261/cambios/aventura.py a partir de la tabla de niveles del juego).

   Con cuenta, las estrellas van en la partida guardada (clasico.aventuras). De visita se juega igual, pero las
   estrellas duran lo que dure abierta la página.

   Del portal usa: p y O (buscan uno o varios elementos), z (document), q (número con comas), x (hay cuenta), c (la
   partida guardada), Y (la criatura que acompaña), kt (vuelve a leer la partida), Le (la guarda), se (aviso),
   fe (experiencia), qe, Wa y ke (vuelven a pintar el recuadro del jugador), Jg (dirección del juego), Jm (manda
   «jugar» con el retrato), $talentos y $visita.
   Fuente: herramientas/v261/recursos/aventura.portal.js */

/* Lo que se guarda de una Aventura y lo que eso abre, sin página.
   niveles: [{ pide }], en orden; `pide` son las estrellas de la tierra que abren ese nivel.
   premios: { porEstrella, porGuardian }, en Mitopuntos.
   `ganadas` es siempre la lista de las mejores estrellas de cada nivel, en orden. */
function $aventuraAvance(niveles, premios) {
  var ESTRELLAS_POR_NIVEL = 3;

  function numeros() {
    return niveles.map(function (nivel, i) { return i + 1; });
  }

  function unaMarca(estrellas) {
    return Math.max(0, Math.min(ESTRELLAS_POR_NIVEL, Math.floor(+estrellas || 0)));
  }

  /* La lista guardada, en orden: un número de 0 a 3 por nivel, venga como venga. */
  function ordena(guardadas) {
    var lista = Array.isArray(guardadas) ? guardadas : [];
    return niveles.map(function (nivel, i) { return unaMarca(lista[i]); });
  }

  function juntas(ganadas) {
    return ganadas.reduce(function (total, estrellas) { return total + estrellas; }, 0);
  }

  function abierto(numero, ganadas) {
    return juntas(ganadas) >= niveles[numero - 1].pide;
  }

  /* Anota una partida de ese nivel: las estrellas de un nivel nunca bajan y solo las nuevas dan premio.
     Vencer al guardián (el último nivel) da su premio una sola vez, la primera.
     Devuelve { estrellas: las de esta partida, ganadas: la lista ya anotada, nuevas, vencioAlGuardian, mitopuntos,
     seAbrieron: los niveles que esta partida abrió }. */
  function anota(numero, ganadas, estrellas) {
    var antes = ganadas[numero - 1], estaVez = unaMarca(estrellas), despues = ganadas.slice();
    despues[numero - 1] = Math.max(antes, estaVez);
    var nuevas = despues[numero - 1] - antes, vencioAlGuardian = numero === niveles.length && antes === 0 && nuevas > 0;
    return {
      estrellas: estaVez,
      ganadas: despues,
      nuevas: nuevas,
      vencioAlGuardian: vencioAlGuardian,
      mitopuntos: nuevas * premios.porEstrella + (vencioAlGuardian ? premios.porGuardian : 0),
      seAbrieron: numeros().filter(function (otro) { return abierto(otro, despues) && !abierto(otro, ganadas); })
    };
  }

  /* El nivel que toca jugar: el primero abierto que no tiene estrellas; si todos tienen, el primero al que le
     faltan; y si ya están todas, el último. */
  function elQueSigue(ganadas) {
    var abiertos = numeros().filter(function (numero) { return abierto(numero, ganadas); });
    var sinEstrellas = abiertos.filter(function (numero) { return ganadas[numero - 1] === 0; });
    var incompletos = abiertos.filter(function (numero) { return ganadas[numero - 1] < ESTRELLAS_POR_NIVEL; });
    return sinEstrellas.concat(incompletos, niveles.length)[0];
  }

  return {
    porNivel: ESTRELLAS_POR_NIVEL,
    todas: niveles.length * ESTRELLAS_POR_NIVEL,
    ordena: ordena, juntas: juntas, abierto: abierto, anota: anota, elQueSigue: elQueSigue
  };
}

function $aventura() {
  var EXPERIENCIA_POR_NIVEL = 6;          /* la misma que da una partida con premio en el Salón de juegos */
  var SIN_CRIATURA = "Necesitas una criatura para jugar. Adopta una en el Refugio.";
  var INVITACION = "<b>Estás de visita.</b> Puedes jugar los niveles; con tu cuenta se guardan tus estrellas y ganas Mitopuntos por cada una.";

  var tierra = "";              /* la tierra de esta página */
  var caja = null;              /* el recuadro de la Aventura */
  var niveles = [];             /* los que trae la página, en orden */
  var avance = null;            /* las reglas de lo guardado, para estos niveles */
  var elegido = null;           /* el nivel que muestra la ficha */
  var enJuego = null;           /* { nivel, criatura, ventana }: el nivel abierto en su marco, o nada */
  var deVisita = [];            /* las estrellas de quien juega sin cuenta */

  /* ---------- lo guardado ---------- */

  function ganadas() {
    return avance.ordena(x ? (c.clasico.aventuras || {})[tierra] : deVisita);
  }

  function guarda(lista) {
    if (!x) { deVisita = lista; return; }
    c.clasico.aventuras = c.clasico.aventuras || {};
    c.clasico.aventuras[tierra] = lista;
  }

  /* ---------- la página ---------- */

  /* Los niveles como los trae la página: cada parada del sendero dice lo suyo. */
  function leeLosNiveles() {
    return O(".av-parada", caja).map(function (parada) {
      var dice = parada.dataset;
      return {
        numero: +dice.nivel, pide: +dice.pide, juego: dice.juego, nombre: dice.nombre, titulo: dice.titulo, meta: dice.meta,
        portada: dice.portada, tamanos: dice.tamanos, parada: parada
      };
    });
  }

  function cuantas(estrellas) {
    return estrellas === 1 ? "1 estrella" : q(estrellas) + " estrellas";
  }

  /* La fila de estrellas de un nivel: las ganadas, encendidas. */
  function fila(tengo) {
    var estrellas = "";
    for (var i = 0; i < avance.porNivel; i++) estrellas += "<i" + (i < tengo ? ' class="si"' : "") + ">★</i>";
    return estrellas;
  }

  // Se busca en toda la página: «Tu avance» va en su propio recuadro, fuera de la caja del sendero y la ficha.
  function ponTexto(selector, texto) {
    p(selector).textContent = texto;
  }

  function pintaElSendero(mias) {
    var sigue = avance.elQueSigue(mias);
    niveles.forEach(function (nivel) {
      var tengo = mias[nivel.numero - 1], abierto = avance.abierto(nivel.numero, mias), parada = nivel.parada;
      parada.classList.toggle("cerrada", !abierto);
      parada.classList.toggle("ganada", tengo > 0);
      parada.classList.toggle("sigue", nivel.numero === sigue && tengo === 0);
      parada.classList.toggle("elegida", nivel === elegido);
      parada.setAttribute("aria-pressed", String(nivel === elegido));
      parada.setAttribute("aria-label", "Nivel " + nivel.numero + ": " + nivel.titulo + ". "
        + (abierto ? tengo + " de " + avance.porNivel + " estrellas" : "Se abre con " + cuantas(nivel.pide)));
      p(".av-estrellas", parada).innerHTML = abierto ? fila(tengo) : "";
    });
    /* Cada paso del sendero sale de un nivel: se pinta andado cuando ese nivel ya tiene estrellas. */
    O(".av-paso", caja).forEach(function (paso, i) { paso.classList.toggle("andado", mias[i] > 0); });
  }

  function pintaLaFicha(mias) {
    var nivel = elegido, tengo = mias[nivel.numero - 1], abierto = avance.abierto(nivel.numero, mias);
    var siguiente = niveles[nivel.numero], portada = p("#av-portada", caja);
    ponTexto("#av-titulo", "Nivel " + nivel.numero + " · " + nivel.titulo);
    ponTexto("#av-meta", nivel.meta);
    ponTexto("#av-de", nivel.nombre ? "Juego: " + nivel.nombre : "El duelo con " + caja.dataset.guardian);
    if (portada.getAttribute("src") !== nivel.portada) {
      portada.srcset = nivel.tamanos;
      portada.src = nivel.portada;
    }
    portada.classList.toggle("cerrada", !abierto);
    p("#av-estado", caja).innerHTML = abierto
      ? '<span class="av-estrellas">' + fila(tengo) + "</span> " + (tengo ? tengo + " de " + avance.porNivel + " estrellas" : "Todavía sin estrellas")
      : '<i class="av-candado" aria-hidden="true"></i> Se abre con ' + cuantas(nivel.pide) + " de esta Aventura. Te faltan " + q(nivel.pide - avance.juntas(mias)) + ".";
    p("#jugar", caja).hidden = !abierto;
    p("#av-siguiente", caja).hidden = !(tengo > 0 && siguiente && avance.abierto(siguiente.numero, mias));
  }

  function pintaElAvance(mias) {
    var juntas = avance.juntas(mias), guardian = caja.dataset.guardian, ultimo = niveles[niveles.length - 1];
    var cerrado = niveles.filter(function (nivel) { return !avance.abierto(nivel.numero, mias); })[0];
    var falta;
    if (cerrado) falta = "Con " + cuantas(cerrado.pide - juntas) + " más se abre " + (cerrado === ultimo ? "el duelo con " + guardian : "el nivel " + cerrado.numero) + ".";
    else if (mias[ultimo.numero - 1] === 0) falta = "El duelo con " + guardian + " ya está abierto.";
    else if (juntas < avance.todas) falta = "¡Venciste a " + guardian + "! Todavía puedes ganar " + cuantas(avance.todas - juntas) + " más.";
    else falta = "¡Aventura completa! Venciste a " + guardian + " y tienes todas las estrellas.";
    ponTexto("#av-juntas", q(juntas) + " de " + q(avance.todas) + " estrellas");
    p("#av-barra i").style.width = (100 * juntas / avance.todas) + "%";
    ponTexto("#av-falta", falta);
  }

  function pinta() {
    var mias = ganadas();
    pintaElSendero(mias);
    pintaLaFicha(mias);
    pintaElAvance(mias);
  }

  /* ---------- el juego en su marco ---------- */

  function cierraElJuego() {
    enJuego = null;
    p("#av-marco", caja).hidden = true;
    p("#applet", caja).innerHTML = "";
  }

  function elige(nivel) {
    if (nivel === elegido) return;
    cierraElJuego();
    elegido = nivel;
    pinta();
  }

  /* Abre el nivel elegido en su marco. Con cuenta se juega con la criatura que acompaña; de visita, con la de muestra. */
  function abre() {
    var nivel = elegido, criatura = x ? Y() : $visita().mitpet();
    if (!criatura) { se(SIN_CRIATURA, true); return; }
    var marco = p("#av-marco", caja), lugar = p("#applet", caja), ventana = z.createElement("iframe");
    lugar.innerHTML = '<div class="cargando">Cargando…</div>';
    ventana.src = Jg(nivel.juego);
    ventana.title = "Nivel " + nivel.numero + ": " + nivel.titulo;
    ventana.setAttribute("allow", "autoplay; fullscreen");
    ventana.setAttribute("allowfullscreen", "");
    ventana.style.visibility = "hidden";
    lugar.appendChild(ventana);
    ponTexto("#av-pie", "Nivel " + nivel.numero + " de " + niveles.length);
    marco.hidden = false;
    marco.scrollIntoView({ block: "nearest" });
    enJuego = { nivel: nivel, criatura: criatura, ventana: ventana };
  }

  /* El juego ya cargó: se le dice con quién se juega y qué nivel es. */
  function empieza() {
    var nivel = enJuego.nivel, ventana = enJuego.ventana, cargando = p(".cargando", caja);
    var mensaje = { tipo: "jugar", juego: nivel.juego, pet: JSON.parse(JSON.stringify(enJuego.criatura)), aventura: { tierra: tierra, nivel: nivel.numero } };
    if (cargando) cargando.remove();
    ventana.style.visibility = "visible";
    if (x) Jm(ventana.contentWindow, enJuego.criatura, Object.assign(mensaje, { sonido: c.sound !== false, musica: c.music !== false }, $talentos().alJugar(enJuego.criatura)));
    else ventana.contentWindow.postMessage(Object.assign(mensaje, { sonido: true, musica: true, visita: true }), location.origin);
    ventana.focus();
  }

  /* Lo que se le dice al jugador al terminar un nivel. */
  function cuenta(nivel, anotado) {
    var guardian = caja.dataset.guardian, estrellas = anotado.estrellas;
    if (estrellas === 0) return ["No se logró la meta del nivel " + nivel.numero + ". ¡Inténtalo otra vez!"];
    var dice = [(anotado.vencioAlGuardian ? "¡Venciste a " + guardian + "! " : "¡Nivel " + nivel.numero + " superado! ") + "Ganaste " + cuantas(estrellas) + "."];
    if (anotado.nuevas && x) dice.push((anotado.nuevas === 1 ? "1 es nueva" : anotado.nuevas + " son nuevas") + ": +" + q(anotado.mitopuntos) + " Mitopuntos.");
    if (!anotado.nuevas) dice.push("Ya tenías " + (estrellas === 1 ? "esa estrella" : "esas estrellas") + ", así que no hay premio nuevo.");
    if (anotado.seAbrieron.length) {
      dice.push(anotado.seAbrieron[0] === niveles.length ? "¡Se abrió el duelo con " + guardian + "!"
        : anotado.seAbrieron.length === 1 ? "Se abrió el nivel " + anotado.seAbrieron[0] + "."
          : "Se abrieron los niveles " + anotado.seAbrieron[0] + " a " + anotado.seAbrieron[anotado.seAbrieron.length - 1] + ".");
    }
    if (!x) dice.push("Con tu cuenta se guardan tus estrellas.");
    return dice;
  }

  /* El nivel terminó. Antes de anotar se vuelve a leer la partida guardada: así una estrella ganada en otra pestaña
     no se paga dos veces. */
  function termina(estrellas) {
    var nivel = enJuego.nivel;
    if (x) kt();
    var anotado = avance.anota(nivel.numero, ganadas(), estrellas), dice = cuenta(nivel, anotado);
    guarda(anotado.ganadas);
    if (x) {
      c.stats.games = (c.stats.games | 0) + 1;
      c.coins += anotado.mitopuntos;
      if (anotado.nuevas) fe(EXPERIENCIA_POR_NIVEL, dice);
      Le();
      qe(); Wa(); ke();
    }
    se(dice.join(" "));
    pinta();
  }

  /* Los mensajes del juego abierto: «listo» al cargar y «fin» al terminar cada partida del nivel. */
  function escucha(evento) {
    var datos = evento.data || {}, delNivel = datos.aventura || {};
    if (!enJuego || evento.source !== enJuego.ventana.contentWindow) return;
    if (datos.tipo === "listo") { empieza(); return; }
    if (datos.tipo !== "fin" || datos.juego !== enJuego.nivel.juego) return;
    if (delNivel.tierra === tierra && delNivel.nivel === enJuego.nivel.numero) termina(delNivel.estrellas);
  }

  return {
    /* Página de la Aventura de una tierra. */
    pagina: function (deLaPagina) {
      caja = p("#aventura");
      if (!caja) return;
      tierra = deLaPagina;
      niveles = leeLosNiveles();
      avance = $aventuraAvance(niveles, { porEstrella: +caja.dataset.porEstrella, porGuardian: +caja.dataset.porGuardian });
      elegido = niveles[avance.elQueSigue(ganadas()) - 1];
      if (!x) $visita().invita(INVITACION, "aventura-" + tierra + ".html");
      niveles.forEach(function (nivel) { nivel.parada.addEventListener("click", function () { elige(nivel); }); });
      p("#jugar", caja).addEventListener("click", abre);
      p("#av-siguiente", caja).addEventListener("click", function () { elige(niveles[elegido.numero]); });
      addEventListener("message", escucha);
      pinta();
    }
  };
}
