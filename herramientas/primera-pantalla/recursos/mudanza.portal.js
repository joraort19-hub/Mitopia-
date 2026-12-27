/* La primera hora como historia (mejora 4): los seis pasos de Don Sabio son ahora «la mudanza de tu Mitpet».
   Cada paso ocurre en su lugar (el Refugio, la mochila, el mapa…): ahí la tarjeta se abre como una escena y el
   Mitpet dice lo que quiere; al cumplirlo, festeja. En las demás páginas la mudanza es una tira de un renglón, y en
   la portada es la tercera tarjeta de «Hoy en Mitopía». Al terminar llega su primer mueble y la invitación a su
   primera foto.

   Lo que se guarda no cambia: el avance sigue en clasico.m236.guia (p: pasos cumplidos; fin; oculta; vet: quien
   ya conocía Mitopía y no lleva guía). La mudanza suma ahí: mud (terminó como mudanza), regalo (el objeto que
   recibió) y cierre (ya cerró la tarjeta final). Hasta qué paso ya se festejó no es avance, se anota con solo
   abrir una página: va con lo mirado ($loMirado(c).festejo), que la nube no cuenta como un cambio.

   Los premios y cuándo se cumple cada paso siguen en el módulo de progreso (v23.6), que toma de aquí los textos.
   Mientras la tarjeta está en pantalla, la criatura que acompaña no abre su globo: antes tapaba el texto de la guía.

   Del portal usa: p (busca un elemento), z (document), U (body), _ (tipo de página), b (escapa texto), x (hay
   cuenta), c (la partida guardada), Y (la criatura que acompaña), ne y ke (su retrato), Le (guarda la partida),
   se (aviso) y N (icono). Fuente: herramientas/primera-pantalla/recursos/mudanza.portal.js */

/* El guion de la mudanza. Es una función y no una tabla suelta porque el módulo de progreso, que está antes en
   portal.js, lo lee al cargarse. */
function $mudanzaGuion() {
  return {
    /* El regalo del final, su primer objeto con función. Con los tesoros en el sitio (los accesorios ya sirven para
       algo) es una mochila para la maleta de su primera expedición; mientras no estén, un mueble para su Cuarto. */
    REGALOS: {
      mochila: { objeto: "acc:e24_hoja_menta", nombre: "Mochila con hoja color menta", llego: "su primera mochila de viaje",
        uso: "Métela en la maleta de su primera expedición: con ella vuelve con más Mitopuntos.", pagina: "expediciones.html", lugar: "expediciones", boton: "Preparar su expedición" },
      mueble: { objeto: "m24_baul_de_viaje", nombre: "Baúl de viaje", llego: "su primer mueble",
        uso: "Está guardado en su Cuarto: sácalo de la Mueblería y elige dónde va.", pagina: "cuarto.html", lugar: "cuarto", boton: "Ir a su Cuarto" }
    },
    /* Páginas donde la mudanza no se asoma: ahí se está en otra cosa. */
    SIN_TARJETA: ["entrar", "mando", "juego"],
    /* Los seis pasos, en orden (el mismo de siempre: adoptar, comer, visitar, jugar, girar la rueda y una misión).
       lugares: tipos de página donde el paso ocurre. gesto y festejo: la cara del Mitpet antes y después. */
    PASOS: [
      { titulo: "Recoge a tu Mitpet en el Refugio", pagina: "adoptar.html", boton: "Ir al Refugio", lugares: ["adoptar"],
        cuenta: "En el Refugio hay Mitpets que todavía no tienen casa. Elige al tuyo: hoy mismo se muda contigo.",
        pide: "", gesto: "happy", logro: "¡Ya tengo casa! Gracias por elegirme.", festejo: "love" },
      { titulo: "Su primera comida en casa", pagina: "mochila.html", boton: "Abrir la mochila", lugares: ["mochila"],
        cuenta: "Abre tu mochila y dale algo de comer. Si se acaba, el Mercado del Centro de Mitopía vende de todo.",
        pide: "Vengo con hambre del viaje… ¿hay algo rico en la mochila?", gesto: "eat", logro: "¡Qué rico! Ya me siento en casa.", festejo: "happy" },
      { titulo: "Conozcan el vecindario", pagina: "mapa.html", boton: "Ver el mapa", lugares: ["mapa", "isla", "ciudad"],
        cuenta: "Desde el mapa se viaja a las 9 tierras. Cada día que visitan una, encuentran una estampa para su álbum.",
        pide: "¿Qué hay más allá del Gran Árbol? ¡Llévame a conocer una tierra!", gesto: "surprised", logro: "¡Cuánto mundo! Ya tenemos nuestra primera estampa.", festejo: "proud" },
      { titulo: "Jueguen su primera partida", pagina: "juegos.html", boton: "Ir a los juegos", lugares: ["juegos"],
        cuenta: "En el Salón de juegos hay 27 juegos, tres por tierra. Los puntos que hagan se vuelven Mitopuntos.",
        pide: "Ya desempaqué. ¿Jugamos una partida?", gesto: "naughty", logro: "¡Otra, otra! Jugar contigo es lo mejor.", festejo: "happy" },
      { titulo: "El regalo de bienvenida del Gran Árbol", pagina: "rueda.html", boton: "Girar la rueda", lugares: ["rueda"],
        cuenta: "Cada rueda de la suerte da tres vueltas gratis al día. Gira la del Gran Árbol y vean qué les toca.",
        pide: "Dicen que el Gran Árbol recibe a los vecinos nuevos con una vuelta de la suerte.", gesto: "focus", logro: "¡Nos tocó premio de bienvenida!", festejo: "surprised" },
      { titulo: "Su primer encargo del día", pagina: "misiones.html", boton: "Ver las misiones", lugares: ["misiones"],
        cuenta: "Cada día hay tres misiones nuevas. Cumplan una; con las tres se abre el cofre del día.",
        pide: "Ya somos vecinos: nos toca nuestro primer encargo.", gesto: "proud", logro: "¡Misión cumplida! Hacemos buen equipo.", festejo: "love" }
    ]
  };
}

/* Qué le toca mostrar a la mudanza en una página, sin página: null (nada) o
   { que: "final" } · { que: "festejo", paso, sigue } · { que: "paso", paso, enSuLugar }.
   `guia` es clasico.m236.guia, `pagina` el tipo de página (data-pagina) y `festejados` hasta qué paso ya se
   festejó ($loMirado(c).festejo). */
function $mudanzaQueToca(guia, pagina, festejados) {
  if (!guia || guia.vet || $mudanzaGuion().SIN_TARJETA.indexOf(pagina) >= 0) return null;
  if (guia.fin) return guia.mud && !guia.cierre ? { que: "final" } : null;
  if (guia.oculta) return null;
  var cumplidos = guia.p | 0;
  if ((festejados | 0) < cumplidos) return { que: "festejo", paso: cumplidos - 1, sigue: cumplidos };
  return { que: "paso", paso: cumplidos, enSuLugar: $mudanzaGuion().PASOS[cumplidos].lugares.indexOf(pagina) >= 0 };
}

/* El retrato chico del Mitpet con una cara; antes de adoptar, el icono de la casa. */
function $mudanzaCara(gesto, lado) {
  return c.pets.length ? ne("activa", lado, "", ' data-expr="' + gesto + '"') : N("casa");
}

/* La tarjetita de premio de un paso cumplido, como la pide el módulo de progreso: [icono, título, texto, premio, va primero]. */
function $mudanzaPremio(indice, premio) {
  var paso = $mudanzaGuion().PASOS[indice];
  return [$mudanzaCara(paso.festejo, 44), "La mudanza: paso " + (indice + 1) + " de " + $mudanzaGuion().PASOS.length, paso.titulo + ".", premio, 1];
}

/* ¿El sitio ya da uso a los accesorios? Lo dice el módulo de los tesoros con su nombre público. */
function $mudanzaHayTesoros() {
  return !!window.MITOPIA_TESOROS;
}

/* Entrega el regalo del final en la partida y dice cuál fue: "mochila", "mueble" o "" si ya lo tenía. */
function $mudanzaRegala(partida, hayTesoros) {
  var regalos = $mudanzaGuion().REGALOS, cuarto;
  if (hayTesoros) return je(partida, regalos.mochila.objeto) ? "mochila" : "";
  cuarto = partida.clasico.cuarto = partida.clasico.cuarto || {};
  if (cuarto[regalos.mueble.objeto] !== undefined) return "";
  cuarto[regalos.mueble.objeto] = 0;           /* 0: guardado; se saca y se acomoda en el Cuarto */
  return "mueble";
}

/* Termina la mudanza: queda anotada, llega el regalo y devuelve su tarjetita de premio. */
function $mudanzaTermina(guia, premio) {
  guia.mud = 1;
  guia.regalo = $mudanzaRegala(c, $mudanzaHayTesoros());
  return [$mudanzaCara("love", 44), "¡Mudanza terminada!", (Y() ? Y().name : "Tu Mitpet") + " ya vive en Mitopía." +
    (guia.regalo ? " De regalo llegó " + $mudanzaGuion().REGALOS[guia.regalo].llego + "." : ""), premio];
}

function $mudanza() {
  var RETRATO = 96, RETRATO_DE_TIRA = 44;
  var total = $mudanzaGuion().PASOS.length;

  function guia() {
    return c.clasico.m236 && c.clasico.m236.guia;
  }

  function nombre() {
    return Y() ? Y().name : "tu Mitpet";
  }

  function titulo() {
    return "La mudanza de " + nombre();
  }

  /* ---------- las tarjetas ---------- */

  function puntos(cumplidos) {
    return '<p class="mud-pasos" aria-hidden="true">' + $mudanzaGuion().PASOS.map(function (paso, i) {
      return '<i class="' + (i < cumplidos ? "hecho" : i === cumplidos ? "aqui" : "") + '"></i>';
    }).join("") + "</p>";
  }

  /* «La mudanza de Grifito · paso 2 de 6». El nombre va aparte porque la tira del celular lo omite para caber. */
  function encabezado(dice) {
    return '<p class="mud-cab"><b>La mudanza<span> de ' + b(nombre()) + "</span></b> · " + dice + "</p>";
  }

  function retrato(gesto, lado) {
    return '<span class="mud-mitpet' + (c.pets.length ? "" : " sin-mitpet") + '">' + (c.pets.length ? ne("activa", lado, "Retrato de " + nombre(), ' data-expr="' + gesto + '"') : "") + "</span>";
  }

  var BOTON_DE_GUARDAR = '<button type="button" class="mud-guarda" aria-label="Dejar la mudanza para después">×</button>';

  /* El paso en su lugar: la escena completa, con lo que el Mitpet pide. */
  function escena(indice) {
    var paso = $mudanzaGuion().PASOS[indice];
    return retrato(paso.gesto, RETRATO) + "<div>" + encabezado("paso " + (indice + 1) + " de " + total) + "<h3>" + b(paso.titulo) + "</h3>" +
      (paso.pide && c.pets.length ? '<p class="mud-dice">«' + b(paso.pide) + "»</p>" : "") + "<p>" + b(paso.cuenta) + "</p>" + puntos(indice) + "</div>" + BOTON_DE_GUARDAR;
  }

  /* El paso visto desde otra página: un renglón que lleva a su lugar. */
  function tira(indice) {
    var paso = $mudanzaGuion().PASOS[indice];
    return retrato(paso.gesto, RETRATO_DE_TIRA) + "<div>" + encabezado("paso " + (indice + 1) + " de " + total) + "<h3>" + b(paso.titulo) + "</h3></div>" +
      '<a class="btn chico verde-b" href="' + paso.pagina + '">' + b(paso.boton) + "</a>" + BOTON_DE_GUARDAR;
  }

  /* El paso recién cumplido: el Mitpet festeja y dice qué sigue. */
  function festejo(indice, sigue) {
    var paso = $mudanzaGuion().PASOS[indice], siguiente = $mudanzaGuion().PASOS[sigue];
    return retrato(paso.festejo, RETRATO) + "<div>" + encabezado("paso " + (indice + 1) + " de " + total + " cumplido") +
      '<h3 class="mud-dice">«' + b(paso.logro) + "»</h3><p>Sigue: <b>" + b(siguiente.titulo) + "</b>. " + b(siguiente.cuenta) + "</p>" +
      '<p class="fila"><a class="btn chico verde-b" href="' + siguiente.pagina + '">' + b(siguiente.boton) + "</a></p>" + puntos(sigue) + "</div>";
  }

  /* El final: el regalo y la primera foto. En el Modo foto la tarjeta dice cómo tomarla. */
  function final() {
    var regalo = $mudanzaGuion().REGALOS[guia().regalo];
    var loQueLlego = regalo ? "De regalo llegó " + regalo.llego + ": <b>" + b(regalo.nombre) + "</b>. " + b(regalo.uso) + " " : "";
    var laFoto = _ === "foto" ? "Elige escenario, gesto y pose, y guarda su primera foto." : "Y tómale su primera foto de recuerdo.";
    return retrato("love", RETRATO) + "<div>" + encabezado("terminada") + "<h3>¡" + b(nombre()) + " ya vive en Mitopía!</h3>" +
      '<p class="mud-dice">«' + b($mudanzaGuion().PASOS[total - 1].logro) + "»</p><p>" + loQueLlego + laFoto + '</p><p class="fila">' +
      (regalo && _ !== regalo.lugar ? '<a class="btn chico verde-b" href="' + regalo.pagina + '">' + b(regalo.boton) + "</a>" : "") +
      (_ === "foto" ? "" : '<a class="btn chico azul" href="foto.html">Tomar su primera foto</a>') +
      '<button type="button" class="chico gris mud-cierra">Listo</button></p></div>';
  }

  /* ---------- en la página ---------- */

  function ponLaTarjeta(clase, contenido) {
    var tarjeta = z.createElement("aside"), principal = p("#contenido"), hoy = p("#hoy"), tituloDeLaPagina = p(".titulo-pag", principal);
    tarjeta.className = "mudanza " + clase;
    tarjeta.setAttribute("aria-label", titulo());
    tarjeta.innerHTML = contenido;
    if (tituloDeLaPagina) tituloDeLaPagina.parentNode.insertBefore(tarjeta, tituloDeLaPagina.nextSibling);
    else principal.insertBefore(tarjeta, hoy && !hoy.hidden ? hoy : principal.firstChild);
    U.classList.add("con-mudanza");
    return tarjeta;
  }

  function quita(tarjeta) {
    tarjeta.remove();
    U.classList.remove("con-mudanza");
  }

  function alGuardarla(tarjeta) {
    p(".mud-guarda", tarjeta).addEventListener("click", function () {
      guia().oculta = 1;
      Le();
      quita(tarjeta);
      se("Listo. La mudanza sigue cuando quieras: la encuentras en Misiones del día.");
    });
  }

  function cierraElFinal() {
    guia().cierre = 1;
    Le();
  }

  function ponElFinal() {
    var tarjeta = ponLaTarjeta("mud-escena mud-final", final()), guardaLaFoto = p("#f-guarda");
    p(".mud-cierra", tarjeta).addEventListener("click", function () { cierraElFinal(); quita(tarjeta); });
    if (guardaLaFoto) guardaLaFoto.addEventListener("click", function () { cierraElFinal(); quita(tarjeta); }, { once: true });
  }

  /* En la portada el paso va como la tercera tarjeta de «Hoy en Mitopía» (antes de adoptar, la portada ya invita al
     Refugio). */
  function ponElPasoEnLaPortada(indice) {
    var paso = $mudanzaGuion().PASOS[indice], donde = p('#hoy .hoy-tarjeta[data-que="sigue"]');
    if (!donde) return;
    donde.href = paso.pagina;
    donde.classList.add("de-mudanza");
    donde.innerHTML = N("casa") + "<span><em>La mudanza · paso " + (indice + 1) + " de " + total + "</em><b>" + b(paso.titulo) + "</b><small>«" + b(paso.pide || paso.boton) + "»</small></span>";
  }

  return {
    /* Al cargar una página, después de la portada. */
    empieza: function () {
      if (!x || !c || !c.clasico || !p("#contenido")) return;
      var toca = $mudanzaQueToca(guia(), _, $loMirado(c).festejo);
      if (!toca) {
        ke();                         /* los retratos de las tarjetitas de premio, si las hay */
        return;
      }
      if (toca.que === "final") {
        ponElFinal();
      } else if (toca.que === "festejo") {
        ponLaTarjeta("mud-escena mud-festejo", festejo(toca.paso, toca.sigue));
        $loMirado(c).festejo = toca.sigue;
        Le();
      } else if (_ === "portada") {
        ponElPasoEnLaPortada(toca.paso);
      } else {
        alGuardarla(ponLaTarjeta(toca.enSuLugar ? "mud-escena" : "mud-tira", toca.enSuLugar ? escena(toca.paso) : tira(toca.paso)));
      }
      ke();
    }
  };
}
