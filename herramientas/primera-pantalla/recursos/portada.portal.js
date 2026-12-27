/* Portada «Hoy en Mitopía» (mejora 3): al entrar con tu cuenta, lo primero es tu Mitpet en grande y tres cosas
   para hoy: lo que volvió (expedición, cosecha, ventas de tu tienda), lo que te espera (misión, diarias, fiesta) y
   dónde te quedaste (tu Aventura). El Heraldo queda un escalón abajo.

   La página trae el hueco vacío (<section id="hoy" hidden>): se llena al cargar, antes de que la página se muestre,
   así que nada brinca. De visita el hueco sigue escondido y la portada es la de siempre.

   Del portal usa: p (busca un elemento), z (document), _ (tipo de página), A (su tierra), b (escapa texto), N (icono),
   x (hay cuenta), c (la partida guardada), Y (la criatura que acompaña), Ge y vn (su ánimo y lo que le falta),
   ne y ke (su retrato), Le (guarda la partida), $tt (nombres de las tierras), qa (fiestas de hoy), Rt (lo que tarda
   en madurar una planta) y xt (cuántas diarias faltan).
   Fuente: herramientas/primera-pantalla/recursos/portada.portal.js */

var $HOY = {
  UN_MINUTO: 6e4,
  UNA_HORA: 36e5,
  UN_DIA: 864e5,
  NIVELES_POR_AVENTURA: 10,
  ESTRELLAS_POR_NIVEL: 3,
  PRIMERA_AVENTURA: "isla"
};

/* «12,000»: un número con comas, igual en cualquier navegador. */
function $hoyMiles(numero) {
  return String(Math.round(+numero || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/* «35 min», «2 h 10 min», «1 día y 3 h»: cuánto falta, dicho corto. */
function $hoyFalta(milisegundos) {
  var minutos = Math.max(1, Math.ceil(milisegundos / $HOY.UN_MINUTO)), horas = Math.floor(minutos / 60), dias = Math.floor(horas / 24);
  if (dias) return (dias === 1 ? "1 día" : dias + " días") + (horas % 24 ? " y " + (horas % 24) + " h" : "");
  if (horas) return horas + " h" + (minutos % 60 ? " " + (minutos % 60) + " min" : "");
  return minutos + " min";
}

/* «de Aldea Aurora», «del Centro de Mitopía». */
function $hoyDe(nombre) {
  return (/^Centro\b/.test(nombre) ? "del " : "de ") + nombre;
}

/* «Trajo 12,000 MP, Bollo de niebla y la estampa 3 de Aldea Aurora.» */
function $hoyEnLista(cosas) {
  if (cosas.length < 2) return cosas.join("");
  return cosas.slice(0, -1).join(", ") + " y " + cosas[cosas.length - 1];
}

/* Las tres tarjetas de hoy, sin página. `partida` es lo que la portada sabe de tu partida:
     viajes       [{ quien, tierra, vuelve }]            expediciones en camino (`vuelve`, en milisegundos)
     regresos     [{ quien, tierra, cuando, trajo }]     las que ya volvieron, la más nueva primero
     macetas      [cuándo madura | null, …]              las macetas del jardín
     caja         Mitopuntos en la caja de tu tienda
     misiones     [{ texto, icono, pagina, va, meta, premio, hecha }]
     diarias      cuántas diarias faltan hoy
     fiestas      [nombre de cada fiesta de hoy]
     aventuras    { tierra: [estrellas de cada nivel] }
     ultimaAventura   la tierra de la última Aventura que abriste, o ""
     tierras      { tierra: nombre }
     companera    el nombre de tu Mitpet, o ""
   Devuelve { volvio, espera, sigue }; cada una es { que, icono, rotulo, titulo, detalle, pagina }. */
function $hoyTarjetas(partida, ahora) {
  function tarjeta(que, icono, rotulo, titulo, detalle, pagina) {
    return { que: que, icono: icono, rotulo: rotulo, titulo: titulo, detalle: detalle, pagina: pagina };
  }

  function nombreDe(tierra) {
    return partida.tierras[tierra] || "Mitopía";
  }

  function elMasProximo(cuandos) {
    return cuandos.reduce(function (menor, cuando) { return Math.min(menor, cuando); }, Infinity);
  }

  /* Lo que volvió: primero lo que ya está en tus manos, luego lo que viene en camino. */
  function volvio() {
    var regreso = partida.regresos.filter(function (uno) { return ahora - uno.cuando < $HOY.UN_DIA; })[0];
    var sembradas = partida.macetas.filter(function (madura) { return madura !== null; });
    var conFruto = sembradas.filter(function (madura) { return madura <= ahora; }).length;
    var viaje = partida.viajes.slice().sort(function (uno, otro) { return uno.vuelve - otro.vuelve; })[0];
    if (regreso) {
      return tarjeta("volvio", "mapa", "Volvió", "¡" + regreso.quien + " volvió " + $hoyDe(nombreDe(regreso.tierra)) + "!",
        regreso.trajo.length ? "Trajo " + $hoyEnLista(regreso.trajo) + "." : "Mira su bitácora de viaje.", "expediciones.html");
    }
    if (conFruto) {
      return tarjeta("volvio", "hoja", "Cosecha lista", conFruto === 1 ? "Tu jardín dio fruto" : "Tu jardín dio " + conFruto + " frutos",
        "Cada fruto regala dos comidas. ¡A cosechar!", "jardin.html");
    }
    if (partida.caja > 0) {
      return tarjeta("volvio", "tienda", "Ventas", "Tu tienda vendió", $hoyMiles(partida.caja) + " Mitopuntos te esperan en la caja.", "tienda-caja.html");
    }
    if (viaje) {
      return tarjeta("volvio", "mapa", "En camino", viaje.quien + " anda de expedición",
        "Vuelve " + $hoyDe(nombreDe(viaje.tierra)) + " en " + $hoyFalta(viaje.vuelve - ahora) + ".", "expediciones.html");
    }
    if (sembradas.length) {
      return tarjeta("volvio", "hoja", "En camino", "Tu jardín está creciendo",
        "El primer fruto madura en " + $hoyFalta(elMasProximo(sembradas) - ahora) + ".", "jardin.html");
    }
    return tarjeta("volvio", "mapa", "En camino", "Nada en camino todavía",
      partida.companera ? "Manda a " + partida.companera + " de expedición: vuelve con regalos." : "Siembra una semilla en el jardín: en dos días da fruto.",
      partida.companera ? "expediciones.html" : "jardin.html");
  }

  /* Lo que te espera: la misión que sigue; sin misiones, las diarias; y si ya no queda nada, la fiesta o el descanso. */
  function espera() {
    var mision = partida.misiones.filter(function (una) { return !una.hecha; })[0];
    if (mision) {
      return tarjeta("espera", mision.icono, "Misión de hoy", mision.texto,
        "Vas " + mision.va + " de " + mision.meta + " · premio " + $hoyMiles(mision.premio) + " MP", mision.pagina);
    }
    if (partida.diarias > 0) {
      return tarjeta("espera", "calendario", "Para hoy", partida.diarias === 1 ? "Te queda 1 diaria" : "Te quedan " + partida.diarias + " diarias",
        "Regalo, ruedas y platillos: pasa antes de que acabe el día.", "diarias.html");
    }
    if (partida.fiestas.length) {
      return tarjeta("espera", "regalo", "Fiesta de hoy", partida.fiestas[0], "Mitopía está de fiesta: mira qué hay.", "noticias.html#fiestas");
    }
    return tarjeta("espera", "estrella", "Para mañana", "¡Día completo!", "Cumpliste tus misiones y tus diarias. Mañana hay nuevas.", "misiones.html");
  }

  /* Dónde te quedaste: la Aventura que traes a medias; la última que abriste va primero. */
  function sigue() {
    var todas = $HOY.NIVELES_POR_AVENTURA * $HOY.ESTRELLAS_POR_NIVEL;
    function estrellas(tierra) {
      return (partida.aventuras[tierra] || []).reduce(function (suma, deUnNivel) { return suma + (+deUnNivel || 0); }, 0);
    }
    function aMedias(tierra) {
      return estrellas(tierra) > 0 && estrellas(tierra) < todas;
    }
    var empezadas = Object.keys(partida.aventuras).filter(function (tierra) { return partida.tierras[tierra] && estrellas(tierra) > 0; });
    var pendientes = empezadas.filter(aMedias).sort(function (una, otra) { return estrellas(otra) - estrellas(una); });
    var tierra = aMedias(partida.ultimaAventura) && partida.tierras[partida.ultimaAventura] ? partida.ultimaAventura : pendientes[0];
    if (tierra) {
      var niveles = partida.aventuras[tierra], sinJugar = -1, i;
      for (i = 0; i < $HOY.NIVELES_POR_AVENTURA && sinJugar < 0; i++) if (!(+niveles[i] > 0)) sinJugar = i;
      return tarjeta("sigue", "estrella", "Tu Aventura", "Aventura " + $hoyDe(nombreDe(tierra)),
        (sinJugar < 0 ? "Te faltan " + (todas - estrellas(tierra)) + " estrellas para completarla" : "Sigue el nivel " + (sinJugar + 1)) +
        " · llevas " + estrellas(tierra) + " de " + todas + " ★", "aventura-" + tierra + ".html");
    }
    if (empezadas.length && empezadas.length === Object.keys(partida.tierras).length) {
      return tarjeta("sigue", "trofeo", "Tu Aventura", "¡Completaste todas las Aventuras!", "Ve por un récord nuevo en el Salón de juegos.", "juegos.html");
    }
    var nueva = Object.keys(partida.tierras).filter(function (otra) { return !estrellas(otra); });
    var primera = nueva.indexOf($HOY.PRIMERA_AVENTURA) >= 0 ? $HOY.PRIMERA_AVENTURA : nueva[0];
    return tarjeta("sigue", "estrella", "Tu Aventura", empezadas.length ? "Te espera la Aventura " + $hoyDe(nombreDe(primera)) : "Tu Aventura empieza en el Centro de Mitopía",
      $HOY.NIVELES_POR_AVENTURA + " niveles y un duelo con su guardián.", "aventura-" + primera + ".html");
  }

  return { volvio: volvio(), espera: espera(), sigue: sigue() };
}

/* Cómo saluda tu Mitpet según su ánimo: { titulo, dice, boton, pagina }. `falta` es lo que le hace falta, en palabras. */
function $hoySaludo(nombre, animo, falta, deViaje) {
  if (deViaje) {
    return { titulo: nombre + " anda de expedición", dice: "Vuelve " + deViaje + ". Mientras, mira lo que hay para hoy.", boton: "Ver su viaje", pagina: "expediciones.html" };
  }
  if (animo === "eat") return { titulo: nombre + " tiene hambre", dice: "Dale algo rico de tu mochila y se pone feliz.", boton: "Darle de comer", pagina: "mochila.html" };
  if (animo === "sleep") return { titulo: nombre + " tiene sueño", dice: "Un descanso en su perfil y vuelve con energía.", boton: "Cuidarla", pagina: "criatura.html" };
  if (animo === "sad") return { titulo: nombre + " te extrañó", dice: "Ahora " + $hoyEnLista(falta) + ". Un apapacho lo arregla.", boton: "Cuidarla", pagina: "criatura.html" };
  return { titulo: nombre + " te estaba esperando", dice: "Está contenta y con ganas de salir a jugar.", boton: "Ver a " + nombre, pagina: "criatura.html" };
}

function $hoyEnMitopia() {
  var RETRATO = 176;            /* px del retrato grande (la hoja de estilo lo ajusta al ancho de la pantalla) */
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

  function nombreDeLaTierra(tierra) {
    var dato = tierra === "isla" ? "Centro de Mitopía" : $tt[tierra];
    return typeof dato === "string" ? dato : dato && dato[0] || "";
  }

  function tierras() {
    var nombres = { isla: nombreDeLaTierra("isla") };
    Object.keys($tt).forEach(function (tierra) { nombres[tierra] = nombreDeLaTierra(tierra); });
    return nombres;
  }

  function recuerdos() {
    return c.clasico.hoy = c.clasico.hoy || {};
  }

  /* Lo que la portada sabe de tu partida (ver $hoyTarjetas). */
  function leeLaPartida(ahora) {
    var expediciones = window.MITOPIA_V237 && window.MITOPIA_V237.m() || {}, misiones = [];
    try { misiones = window.MITOPIA_V236.misiones(); } catch (e) { console.error(e); }
    return {
      viajes: c.pets.filter(function (criatura) { return criatura.exp && criatura.exp.fin > ahora; })
        .map(function (criatura) { return { quien: criatura.name, tierra: criatura.exp.tie, vuelve: criatura.exp.fin }; }),
      regresos: (expediciones.hist || []).map(function (viaje) { return { quien: viaje.de, tierra: viaje.tie, cuando: viaje.t, trajo: viaje.out || [] }; }),
      macetas: (c.clasico.jardin || []).map(function (maceta) { return maceta ? maceta.t + Rt : null; }),
      caja: c.tienda ? c.tienda.caja | 0 : 0,
      misiones: misiones,
      diarias: Math.max(0, xt() - misiones.filter(function (una) { return !una.hecha; }).length),
      fiestas: qa().map(function (fiesta) { return fiesta[1]; }),
      aventuras: c.clasico.aventuras || {},
      ultimaAventura: recuerdos().aventura || "",
      tierras: tierras(),
      companera: Y() ? Y().name : ""
    };
  }

  function escribeLaTarjeta(tarjeta) {
    return '<a class="hoy-tarjeta" data-que="' + tarjeta.que + '" href="' + b(tarjeta.pagina) + '">' + N(tarjeta.icono) +
      "<span><em>" + b(tarjeta.rotulo) + "</em><b>" + b(tarjeta.titulo) + "</b><small>" + b(tarjeta.detalle) + "</small></span></a>";
  }

  /* El encabezado del recuadro: «Hoy en Mitopía», la fecha y, si hay, la fiesta del día. */
  function escribeElEncabezado(fiestas) {
    var hoy = new Date(), fecha = DIAS[hoy.getDay()] + " " + hoy.getDate() + " de " + MESES[hoy.getMonth()];
    return '<div class="hoy-cab"><p class="hoy-rotulo"><b>Hoy en Mitopía</b><span>' + fecha + "</span>" +
      (fiestas.length ? '<a href="noticias.html#fiestas">' + b(fiestas[0]) + "</a>" : "") + "</p></div>";
  }

  /* Tu Mitpet en grande y cómo está. Si anda de expedición, su retrato sale desvanecido. */
  function escribeLaEscena(partida, ahora) {
    var criatura = Y(), viaje = partida.viajes.filter(function (uno) { return uno.quien === criatura.name; })[0];
    var saludo = $hoySaludo(criatura.name, Ge(criatura), vn(criatura).map(function (necesidad) { return necesidad[1]; }),
      viaje ? $hoyDe(nombreDeLaTierra(viaje.tierra)) + " en " + $hoyFalta(viaje.vuelve - ahora) : "");
    return '<div class="hoy-escena"><a class="hoy-mitpet' + (viaje ? " de-viaje" : "") + '" href="criatura.html" aria-label="Ver a ' + b(criatura.name) + '">' +
      ne("activa", RETRATO, "Retrato de " + criatura.name, ' fetchpriority="high"') + '</a><div class="hoy-dice">' +
      '<h2 id="hoy-titulo">' + b(saludo.titulo) + "</h2><p>" + b(saludo.dice) + '</p><a class="btn chico verde-b" href="' + saludo.pagina + '">' + b(saludo.boton) + "</a></div></div>";
  }

  /* Cuenta nueva, todavía sin Mitpet: la portada invita a ir por él. */
  function escribeLaInvitacion() {
    return '<div class="hoy-escena"><span class="hoy-mitpet sin-mitpet" aria-hidden="true"></span><div class="hoy-dice">' +
      '<h2 id="hoy-titulo">Tu Mitpet te espera en el Refugio</h2><p>Elige al tuyo y hoy mismo se muda contigo.</p>' +
      '<a class="btn chico verde-b" href="adoptar.html">Ir al Refugio</a></div></div>';
  }

  /* Los botones de sonido de la portada, que van sueltos arriba de la página, pasan al encabezado del recuadro:
     así no ocupan un renglón propio. */
  function acomodaElSonido(caja) {
    var sonido = p("#contenido > .sonidos");
    if (sonido) p(".hoy-cab", caja).appendChild(sonido);
  }

  function pintaLaPortada(caja) {
    var ahora = Date.now(), partida, tarjetas;
    if (!c.pets.length) {
      caja.innerHTML = escribeElEncabezado(qa().map(function (fiesta) { return fiesta[1]; })) + escribeLaInvitacion();
    } else {
      partida = leeLaPartida(ahora);
      tarjetas = $hoyTarjetas(partida, ahora);
      caja.innerHTML = escribeElEncabezado(partida.fiestas) + escribeLaEscena(partida, ahora) + '<div class="hoy-tarjetas">' +
        escribeLaTarjeta(tarjetas.volvio) + escribeLaTarjeta(tarjetas.espera) + escribeLaTarjeta(tarjetas.sigue) + "</div>";
    }
    caja.setAttribute("aria-labelledby", "hoy-titulo");
    caja.hidden = false;
    acomodaElSonido(caja);
    ke();
  }

  /* En la página de una Aventura se anota cuál fue, para que la portada sepa dónde te quedaste. */
  function recuerdaLaAventura() {
    if (_ !== "aventura" || !A || recuerdos().aventura === A) return;
    recuerdos().aventura = A;
    Le();
  }

  return {
    /* Lo que la portada sabe de tu partida en ese momento (para $hoyTarjetas y $avisosPendientes). */
    partida: leeLaPartida,

    /* Al cargar una página, ya pintada por el portal. */
    empieza: function () {
      var caja = p("#hoy");
      if (!x || !c || !c.clasico) return;
      recuerdaLaAventura();
      if (_ === "portada" && caja) pintaLaPortada(caja);
    }
  };
}
