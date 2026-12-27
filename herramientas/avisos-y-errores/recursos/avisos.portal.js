/* El rincón de avisos: un solo lugar para todo lo que flota sobre la página.

   Antes había seis cosas flotando sin saber unas de otras: las tarjetitas de premio, el resultado de lo que acabas de
   hacer, la respuesta a un reporte, el aviso de versión nueva, la pastilla de conexión y tu Mitpet con su globo. Cada
   una elegía su esquina y se tapaban entre ellas, tapaban el panel de tu criatura y tapaban los botones de una carta.

   Ahora viven en una sola columna, abajo a la derecha (en el celular, arriba de la barra):

     lista   lo que se lee y se va: premios, resultados, respuestas. Sale de a poco y lo demás espera su turno.
     globo   lo que dice tu Mitpet. Solo habla si no hay nada más que leer.
     base    la conexión y tu Mitpet. Cada uno se quita si debajo tiene un botón o un texto, y vuelve cuando hay lugar.

   En el celular no sobra una esquina: ahí la base no flota. Tu Mitpet va en la barra de abajo, en su pestaña, y la
   conexión es el primer renglón del menú. Lo demás es igual.

   Mientras hay una ventana abierta (una carta, un premio, el menú) o un duelo a la mitad, nada sale y ningún reloj corre.

   Del portal usa: p y O (buscan uno o varios elementos), z (document), U (body), b (texto seguro), _ (el tipo de la
   página), x (hay cuenta), c (la partida), Y (la criatura activa), ae (las preferencias), ne (retrato de una
   criatura), ke (pinta los retratos que falten), Ge (su expresión), jr (una frase suya) y R (la consulta de la
   dirección).
   Fuente: herramientas/avisos-y-errores/recursos/avisos.portal.js */

/* Cuánto dura a la vista un texto para que dé tiempo de leerlo, en milisegundos. */
function $tiempoDeLectura(texto) {
  var MINIMO = 6500, MAXIMO = 14000, SALUDO = 4000, POR_LETRA = 55;
  return Math.max(MINIMO, Math.min(MAXIMO, SALUDO + POR_LETRA * String(texto || "").trim().length));
}

/* El rincón es uno por página: la primera vez que alguien lo pide se arma y después siempre es el mismo. */
function $rincon() {
  if ($rincon.unico) return $rincon.unico;

  var ID = "rincon-avisos";
  var CELULAR = "(max-width:820px)";          /* el mismo corte que la hoja de estilo */
  var A_LA_VEZ = { celular: 2, computadora: 3 };
  /* Lo que pide toda la atención: lo que cubre la página entera y un duelo a la mitad. Mientras tanto, los avisos esperan. */
  var VENTANAS = '[aria-modal="true"]:not([hidden]),dialog[open],.manta-mundo,.ts-mesa:not([data-fase="final"])';
  var ALTO_MAXIMO = .55;                      /* parte de la pantalla que puede ocupar la lista */
  var LATIDO = 250, SALIDA = 260;             /* milisegundos */
  var DURA_EL_GLOBO = 6500;
  var SE_LEYO = 2000;                         /* con este tiempo a la vista, un aviso ya se leyó */
  var SE_VA = "se-va";
  /* Lo que hay en la base y la marca que lleva la base cuando esa pieza no tiene lugar. La marca no va en la pieza
     porque en-linea.js vuelve a dibujar la suya a cada rato. */
  var CONEXION = { pieza: ".nube-pildora", sinLugar: "sin-lugar-conexion" };
  var MITPET = { pieza: "#comp", sinLugar: "sin-lugar-mitpet" };
  /* Lo que se toca: si está debajo de la base, la base se quita. */
  var SE_TOCA = 'a[href],button,input,select,textarea,summary,label,area,iframe,canvas,video,img[usemap],[role="button"]';

  var caja = null, lista = null, globo = null, base = null;
  var aLaVista = [], enFila = [], esperan = [];   /* avisos a la vista, avisos en espera y funciones que esperan */
  var reloj = 0, relojDelGlobo = 0;

  /* ---------- la columna ---------- */

  function crea(clase, dentroDe) {
    var parte = z.createElement("div");
    parte.className = clase;
    dentroDe.appendChild(parte);
    return parte;
  }

  function arma() {
    if (caja && caja.isConnected) return;
    caja = crea("", U);
    caja.id = ID;
    base = crea("ra-base", caja);
    apartaLaBarra();                          /* antes del primer aviso, para que no brinque al aparecer */
    vigilaLaPagina();
  }

  function laLista() {
    arma();
    if (!lista || !lista.isConnected) {
      lista = z.createElement("div");
      lista.className = "ra-lista avisos236";
      caja.insertBefore(lista, caja.firstChild);
      aLaVista = [];
    }
    return lista;
  }

  function laBase() {
    arma();
    return base;
  }

  /* Hay una ventana encima, o la página todavía no se muestra. */
  function hayVentana() {
    return !!p(VENTANAS) || z.documentElement.classList.contains("cargando245");
  }

  /* ---------- la lista ---------- */

  function busca(donde, elemento) {
    return donde.filter(function (uno) { return uno.elemento === elemento; })[0];
  }

  function esDemasiadoAlta() {
    return aLaVista.length > 1 && lista.offsetHeight > innerHeight * ALTO_MAXIMO;
  }

  function pon(uno) {
    laLista().appendChild(uno.elemento);
    aLaVista.push(uno);
    ke();                                     /* si trae un retrato de criatura, se pinta */
  }

  /* Saca de la vista al aviso más viejo que no urge y lo deja primero en la fila. */
  function regresaUno() {
    var viejo = aLaVista.filter(function (uno) { return !uno.urge; })[0];
    if (!viejo) return false;
    aLaVista.splice(aLaVista.indexOf(viejo), 1);
    viejo.elemento.remove();
    enFila.unshift(viejo);
    return true;
  }

  /* Pasa de la fila a la vista los avisos que quepan. */
  function atiende() {
    if (hayVentana()) return;
    var maximo = matchMedia(CELULAR).matches ? A_LA_VEZ.celular : A_LA_VEZ.computadora;
    while (enFila.length && aLaVista.length < maximo) {
      var uno = enFila.shift();
      pon(uno);
      if (esDemasiadoAlta()) {
        aLaVista.pop();
        uno.elemento.remove();
        enFila.unshift(uno);
        return;
      }
    }
  }

  /* Muestra un aviso. `elemento` es su tarjeta, ya armada. Opciones:
       dura      milisegundos a la vista; sin él se queda hasta que alguien lo quite
       urge      es la respuesta a lo que acabas de tocar: sale ya, sin hacer fila
       alLeerse  función que se llama una vez, cuando ya dio tiempo de leerlo o alguien lo cerró
       alIrse    función que se llama cuando el aviso ya no está */
  function mensaje(elemento, opciones) {
    var pedido = opciones || {};
    var uno = busca(aLaVista, elemento) || busca(enFila, elemento);
    var esNuevo = !uno;
    uno = uno || { elemento: elemento };
    uno.falta = pedido.dura || Infinity;
    uno.visto = 0;
    uno.urge = !!pedido.urge;
    uno.alLeerse = pedido.alLeerse;
    uno.alIrse = pedido.alIrse;
    callaElGlobo();
    laLista();
    elemento.classList.remove(SE_VA);
    clearTimeout(uno.salida);
    if (esNuevo && uno.urge) {
      pon(uno);
      while (esDemasiadoAlta() && regresaUno());
    } else if (esNuevo) {
      enFila.push(uno);
      atiende();
    }
    late();
  }

  function yaSeLeyo(uno) {
    var avisa = uno.alLeerse;
    uno.alLeerse = null;
    if (avisa) avisa();
  }

  function quita(elemento) {
    var enEspera = busca(enFila, elemento), uno = busca(aLaVista, elemento);
    if (enEspera) enFila.splice(enFila.indexOf(enEspera), 1);
    if (!uno || elemento.classList.contains(SE_VA)) return;
    yaSeLeyo(uno);
    elemento.classList.add(SE_VA);
    uno.salida = setTimeout(function () {
      aLaVista = aLaVista.filter(function (otro) { return otro !== uno; });
      elemento.classList.remove(SE_VA);
      elemento.remove();
      if (uno.alIrse) uno.alIrse();
      atiende();
      acomoda();
    }, SALIDA);
  }

  /* ---------- el reloj: solo corre con algo que leer, la página a la vista y ninguna ventana encima ---------- */

  function seLee() {
    if (lista.querySelector(":focus-visible")) return true;
    return matchMedia("(hover:hover)").matches && lista.matches(":hover");
  }

  function unLatido() {
    if (!lista || !lista.isConnected) aLaVista = [];
    if (!aLaVista.length && !enFila.length && !esperan.length) {
      clearInterval(reloj);
      reloj = 0;
      return;
    }
    if (z.hidden || hayVentana()) return;
    if (esperan.length) {
      esperan.shift()();
      return;
    }
    atiende();
    aLaVista.forEach(function (uno) {
      uno.visto += LATIDO;
      if (uno.visto >= SE_LEYO) yaSeLeyo(uno);
    });
    if (!aLaVista.length || seLee()) return;
    aLaVista.forEach(function (uno) {
      uno.falta -= LATIDO;
      if (uno.falta <= 0) quita(uno.elemento);
    });
  }

  function late() {
    if (!reloj) reloj = setInterval(unLatido, LATIDO);
  }

  /* Corre `accion` cuando no haya otra ventana abierta: dos ventanas nunca salen una encima de la otra. */
  function cuandoSeDesocupe(accion) {
    if (!hayVentana() && !esperan.length) {
      accion();
      return;
    }
    esperan.push(accion);
    late();
  }

  /* ---------- tu Mitpet ---------- */

  function callaElGlobo() {
    clearTimeout(relojDelGlobo);
    if (globo) globo.remove();
    globo = null;
  }

  function seVeTuMitpet() {
    var enLaBarra = p("#abajo .ab-cara"), enLaBase = p("#comp");
    if (enLaBarra && enLaBarra.getClientRects().length) return true;
    return !!enLaBase && enLaBase.getClientRects().length > 0 && !base.classList.contains(MITPET.sinLugar);
  }

  /* Tu Mitpet dice algo. Si hay algo más importante que leer, si él no está a la vista o si su globo taparía un botón,
     se lo guarda. */
  function dice(texto, seQueda) {
    arma();
    callaElGlobo();
    acomoda();
    if (aLaVista.length || enFila.length || hayVentana() || !seVeTuMitpet()) return;
    globo = z.createElement("span");
    globo.className = "ra-globo" + (seQueda ? " suena" : "");
    globo.setAttribute("role", "status");
    globo.textContent = texto;
    caja.insertBefore(globo, base);
    if (!seQueda) relojDelGlobo = setTimeout(callaElGlobo, DURA_EL_GLOBO);
    acomoda();
  }

  /* ---------- la base no estorba ---------- */

  /* Una letra del elemento cae en `zona`. Cuentan también sus partes en línea (<b>, <small>…): entre renglón y renglón,
     lo que se toca no es la parte, sino el párrafo. */
  function tieneTextoEn(elemento, zona) {
    return [].some.call(elemento.childNodes, function (nodo) {
      if (nodo.nodeType === 1) return getComputedStyle(nodo).display === "inline" && tieneTextoEn(nodo, zona);
      if (nodo.nodeType !== 3 || !nodo.nodeValue.trim()) return false;
      var tramo = z.createRange();
      tramo.selectNodeContents(nodo);
      return [].some.call(tramo.getClientRects(), function (renglon) {
        return renglon.left < zona.right && renglon.right > zona.left && renglon.top < zona.bottom && renglon.bottom > zona.top;
      });
    });
  }

  /* Lo primero de la página que queda debajo de un punto (sin contar el rincón). */
  function loDeAbajo(x0, y0) {
    return z.elementsFromPoint(x0, y0).filter(function (elemento) { return !caja.contains(elemento); })[0];
  }

  /* De `desde` a `hasta` sin saltos de más de unos pixeles: por ahí no cabe un botón ni una palabra sin que se note. */
  function pasos(desde, hasta) {
    var SALTO = 12, ORILLA = 1;
    var largo = hasta - desde - 2 * ORILLA, cuantos = Math.max(1, Math.ceil(largo / SALTO)), puntos = [];
    for (var i = 0; i <= cuantos; i++) puntos.push(desde + ORILLA + largo * i / cuantos);
    return puntos;
  }

  /* Debajo de `zona` hay algo que cumple `importa`. */
  function hayDebajo(zona, importa) {
    var columnas = pasos(zona.left, zona.right), anterior = null;
    return pasos(zona.top, zona.bottom).some(function (alto) {
      return columnas.some(function (ancho) {
        var debajo = loDeAbajo(ancho, alto);
        if (!debajo || debajo === anterior) return false;
        anterior = debajo;
        return importa(debajo, zona);
      });
    });
  }

  function seToca(elemento) {
    return !!elemento.closest(SE_TOCA);
  }

  function seTocaOSeLee(elemento, zona) {
    return seToca(elemento) || tieneTextoEn(elemento, zona);
  }

  function laEstanUsando() {
    return !!base.querySelector('[aria-expanded="true"]') || !!base.querySelector(":focus-visible");
  }

  function apartaLaBarra() {
    var barra = z.getElementById("abajo");
    caja.style.setProperty("--alto-barra", (barra ? barra.offsetHeight : 0) + "px");
  }

  function acomoda() {
    apartaLaBarra();
    if (z.documentElement.classList.contains("cargando245")) return;
    [CONEXION, MITPET].forEach(function (parte) {
      var pieza = base.querySelector(parte.pieza), zona = pieza && pieza.getBoundingClientRect();
      if (zona && zona.width) base.classList.toggle(parte.sinLugar, !laEstanUsando() && hayDebajo(zona, seTocaOSeLee));
    });
    if (globo && (!seVeTuMitpet() || hayDebajo(globo.getBoundingClientRect(), seToca))) callaElGlobo();
  }

  /* Se vuelve a acomodar cuando la página queda quieta: al deslizar, al cambiar de tamaño, al llenarse, al tocar algo. */
  function vigilaLaPagina() {
    var QUIETA = 140, pendiente = 0;
    var pronto = function () {
      clearTimeout(pendiente);
      pendiente = setTimeout(acomoda, QUIETA);
    };
    addEventListener("scroll", pronto, { passive: true });
    addEventListener("resize", pronto);
    addEventListener("load", pronto);
    z.addEventListener("click", pronto);
    new MutationObserver(pronto).observe(z.documentElement, { attributes: true, attributeFilter: ["class"] });
    new MutationObserver(pronto).observe(base, { childList: true, subtree: true });
    if (window.ResizeObserver) new ResizeObserver(pronto).observe(U);
    pronto();
  }

  return ($rincon.unico = { mensaje: mensaje, quita: quita, dice: dice, base: laBase, cuandoSeDesocupe: cuandoSeDesocupe });
}

/* Los premios y las noticias de tu partida que todavía no has leído. Pasan de una página a otra: si te vas antes de que
   salgan (había una carta abierta, o tocaste otro enlace), salen en la siguiente. */
function $porLeer() {
  if ($porLeer.unico) return $porLeer.unico;
  var LLAVE = "mitopia_por_leer";
  var lista = [];

  function guarda() {
    try {
      if (lista.length) sessionStorage.setItem(LLAVE, JSON.stringify({ de: x, lista: lista }));
      else sessionStorage.removeItem(LLAVE);
    } catch (error) { /* sin memoria de la visita: cada aviso sale solo en su página */ }
  }

  function deLaPaginaAnterior() {
    try {
      var guardado = JSON.parse(sessionStorage.getItem(LLAVE));
      return guardado && guardado.de === x ? guardado.lista : [];
    } catch (error) { return []; }
  }

  return ($porLeer.unico = {
    /* Suma los nuevos y devuelve lo que hay que enseñar: primero lo de ahora y, la primera vez en cada página, después
       lo que quedó pendiente. */
    suma: function (nuevos) {
      var pendientes = $porLeer.retomado ? [] : deLaPaginaAnterior();
      $porLeer.retomado = true;
      var porEnsenar = nuevos.concat(pendientes);
      lista = lista.concat(porEnsenar);
      if (porEnsenar.length) guarda();
      return porEnsenar;
    },
    leidos: function (vistos) {
      lista = lista.filter(function (uno) { return vistos.indexOf(uno) < 0; });
      guarda();
    }
  });
}

/* Cómo se reparten en tarjetas. Lo que solo se dice una vez (`sola`: un encargo terminado, una especie nueva) sale
   siempre completo; los premios del día, que después se ven en los logros, salen los primeros y el resto en un renglón. */
function $repartePremios(lista, cuantas) {
  var solas = lista.filter(function (uno) { return uno.sola; });
  var premios = lista.filter(function (uno) { return !uno.sola; });
  var caben = premios.length > cuantas + 1 ? cuantas : premios.length;
  return { completas: solas.concat(premios.slice(0, caben)), juntas: premios.slice(caben) };
}

/* Las tarjetitas de premio. */
function $premios(nuevos) {
  var EN_EL_CELULAR = 1, EN_COMPUTADORA = 2, UNA_TRAS_OTRA = 600;
  var reparto = $repartePremios($porLeer().suma(nuevos), matchMedia("(max-width:820px)").matches ? EN_EL_CELULAR : EN_COMPUTADORA);

  function muestra(tarjeta, turno, cuales) {
    $rincon().mensaje(tarjeta, {
      dura: $tiempoDeLectura(tarjeta.textContent) + turno * UNA_TRAS_OTRA,
      alLeerse: function () { $porLeer().leidos(cuales); }
    });
  }

  reparto.completas.forEach(function (premio, turno) {
    var tarjeta = z.createElement("div");
    tarjeta.className = "ra-tarjeta aviso236";
    tarjeta.setAttribute("role", "status");
    tarjeta.innerHTML = '<span class="a236-ic">' + premio.ic + "</span><b>" + b(premio.t) + "</b><small>" + b(premio.x) +
      (premio.r ? ' <span class="a236-r">' + b(premio.r) + "</span>" : "") + '</small><button type="button" class="ra-cierra" aria-label="Cerrar">×</button>';
    p(".ra-cierra", tarjeta).addEventListener("click", function () { $rincon().quita(tarjeta); });
    muestra(tarjeta, turno, [premio]);
  });
  if (!reparto.juntas.length) return;
  var mas = z.createElement("a");
  mas.className = "ra-tarjeta aviso236 mas";
  mas.href = "logros.html";
  mas.textContent = "Y " + reparto.juntas.length + " premios más · ver mis logros";
  mas.addEventListener("click", function () { $porLeer().leidos(reparto.juntas); });
  muestra(mas, reparto.completas.length, reparto.juntas);
}

/* El aviso de lo que acabas de hacer (#aviso). Si llegas a la página con él, está arriba, en su lugar. Si llega con la
   página ya a la vista (comprar, alimentar, guardar), sale en el rincón: no empuja el contenido ni queda fuera de la
   vista. Al irse vuelve a su lugar, escondido. */
function $avisoDeAccion() {
  if ($avisoDeAccion.unico) return $avisoDeAccion.unico;
  var aviso = z.getElementById("aviso"), raiz = z.documentElement;
  var lugar = null;                           /* de dónde salió el aviso; ahí vuelve */
  var altoArriba = 0;                         /* lo que ocupa el aviso con el que llegaste, mientras siga arriba */
  if (!aviso) return ($avisoDeAccion.unico = { flota: function () { /* esta página no tiene avisos */ }, lugar: function () { return null; } });

  function vuelveASuLugar() {
    aviso.hidden = true;
    aviso.classList.remove("ra-tarjeta");
    if (lugar.isConnected) lugar.before(aviso);
    else (p("#contenido") || U).prepend(aviso);
    if (!lugar.style.height) lugar.remove();
  }

  /* Marca de dónde sale. Si estaba ocupando un renglón de la página, deja ese hueco: el contenido no brinca. */
  function marcaSuLugar() {
    if (!lugar) {
      lugar = z.createElement("div");
      lugar.className = "lugar-del-aviso";
      lugar.setAttribute("aria-hidden", "true");
    }
    if (altoArriba) lugar.style.height = altoArriba + "px";
    altoArriba = 0;
    aviso.after(lugar);
  }

  function flota() {
    if (aviso.hidden) return;
    if (!aviso.closest(".ra-lista")) marcaSuLugar();
    aviso.classList.add("ra-tarjeta");
    aviso.setAttribute("role", "status");
    $rincon().mensaje(aviso, { dura: $tiempoDeLectura(aviso.textContent), urge: true, alIrse: vuelveASuLugar });
  }

  function seVe() {
    var orilla = aviso.getBoundingClientRect();
    return orilla.height > 0 && orilla.bottom > 0 && orilla.top < innerHeight;
  }

  /* Con la página ya a la vista, cada cambio del aviso lo lleva al rincón. El que se está viendo arriba cambia ahí. */
  function vigila() {
    if (!aviso.closest(".ra-lista")) altoArriba = aviso.offsetHeight;
    new MutationObserver(function () {
      if (aviso.hidden) {
        altoArriba = 0;
        if (aviso.closest(".ra-lista")) $rincon().quita(aviso);
      } else if (altoArriba && seVe()) {
        altoArriba = aviso.offsetHeight;
      } else {
        flota();
      }
    }).observe(aviso, { attributes: true, attributeFilter: ["hidden"], childList: true, characterData: true, subtree: true });
  }

  aviso.addEventListener("click", function () {
    if (aviso.closest(".ra-lista")) $rincon().quita(aviso);
  });
  if (raiz.classList.contains("cargando245")) {
    new MutationObserver(function (cambios, vigia) {
      if (raiz.classList.contains("cargando245")) return;
      vigia.disconnect();
      vigila();
    }).observe(raiz, { attributes: true, attributeFilter: ["class"] });
  } else {
    vigila();
  }
  /* El sitio del aviso dentro de la página, para quien quiera poner algo junto a él. */
  function suLugar() {
    return aviso.closest(".ra-lista") ? lugar : aviso;
  }

  return ($avisoDeAccion.unico = { flota: flota, lugar: suLugar });
}

/* Tu Mitpet te acompaña si tienes uno y no lo apagaste en Ajustes. */
function $teAcompana() {
  return !!(x && c && c.pets && c.pets.length) && ae().comp !== false;
}

/* De noche, o si está muy cansado, tu Mitpet duerme. */
function $duerme(mitpet) {
  var hora = new Date().getHours();
  return hora >= 22 || hora < 6 || (mitpet.needs || {}).e < 25;
}

function $caraDe(mitpet, lado, atributos) {
  return ne("activa", lado, "", ' data-expr="' + ($duerme(mitpet) ? "sleep" : Ge(mitpet)) + '"' + (atributos || ""));
}

/* En la barra de abajo del celular, la pestaña «Criatura» lleva la cara de tu Mitpet. Mientras llega su retrato, o si
   no te acompaña, se ve el icono de siempre. */
function $caraEnLaBarra(icono) {
  if (!$teAcompana()) return icono;
  return '<span class="ab-cara">' + icono + $caraDe(Y(), 30, ' aria-hidden="true"') + "</span>";
}

/* La conexión con el mundo en línea, como primer renglón del menú del celular: quiénes están y si te espera un regalo. */
function $conexionEnElMenu() {
  var nube = window.MitopiaNube, ahora = nube ? nube.estado().estado : "apagado";
  if (ahora === "apagado" || ahora === "sin-cuenta") return "";
  var conectado = ahora === "conectado", cuantos = Object.keys(nube.gente()).length, regalos = nube.pendientes();
  var dice = conectado ? cuantos + " en línea" : ahora === "conectando" ? "Conectando…" : "Sin conectar";
  return '<a class="menu-conexion" href="jugadores.html' + (regalos ? "#buzon" : "") + '"><i class="nube-punto ' +
    (conectado ? "si" : ahora === "conectando" ? "medio" : "no") + '" aria-hidden="true"></i><b>' + dice + "</b><span>" +
    (regalos ? "🎁 " + regalos + (regalos === 1 ? " regalo te espera" : " regalos te esperan") : "Mundo en línea") + "</span></a>";
}

/* Tu Mitpet en el rincón y lo que dice al llegar. No sale en una página de juego ni al entrar. */
function $companera() {
  var TARDA_EN_HABLAR = 900, GANAS_DE_HABLAR = .75;
  if (!$teAcompana() || _ === "juego" || _ === "entrar" || p("#comp")) return;
  var mitpet = Y(), duerme = $duerme(mitpet), necesita = mitpet.needs || {};
  var enlace = z.createElement("a");
  enlace.id = "comp";
  enlace.href = "criatura.html";
  enlace.className = duerme ? "duerme" : "";
  enlace.setAttribute("aria-label", "Tu criatura " + mitpet.name + " te acompaña. Ir a su página.");
  enlace.innerHTML = $caraDe(mitpet, 64) + "<i></i>";
  $rincon().base().appendChild(enlace);
  if (R.get("dlg") === "ok") enlace.classList.add("brinca");
  setTimeout(function () {
    $rincon().cuandoSeDesocupe(function () {
      if (duerme && !(necesita.h < 30)) $rincon().dice("z z z", true);
      else if (Math.random() < GANAS_DE_HABLAR || Ge(mitpet) !== "happy") $rincon().dice(jr(mitpet));
    });
  }, TARDA_EN_HABLAR);
}

/* Hay una versión nueva: se queda en el rincón hasta que la actualices o la cierres. */
function $versionNueva() {
  if (p("#nueva-version")) return;
  var tarjeta = z.createElement("div");
  tarjeta.id = "nueva-version";
  tarjeta.className = "ra-tarjeta ra-nota";
  tarjeta.setAttribute("role", "status");
  tarjeta.innerHTML = '<p>Hay una versión nueva de Mitopía.</p><button type="button" class="chico verde-b">Actualizar</button><button type="button" class="ra-cierra" aria-label="Ahora no">×</button>';
  p(".verde-b", tarjeta).addEventListener("click", function () { location.reload(); });
  p(".ra-cierra", tarjeta).addEventListener("click", function () { $rincon().quita(tarjeta); });
  $rincon().mensaje(tarjeta);
}

/* Lo que usan los demás archivos (en-linea.js, tesoros/) para poner algo en el rincón. */
window.MITOPIA_AVISOS = {
  mensaje: function (elemento, opciones) { $rincon().mensaje(elemento, opciones); },
  quita: function (elemento) { $rincon().quita(elemento); },
  base: function () { return $rincon().base(); },
  cuandoSeDesocupe: function (accion) { $rincon().cuandoSeDesocupe(accion); },
  lugarDelAviso: function () { return $avisoDeAccion().lugar(); }
};
