/* v25.1 · Mitopía no se deja incrustar en páginas de otros sitios (así nadie puede taparla con botones falsos) */
(function(){try{if(window.top!==window.self){var mio=!1;try{mio=window.top.location.origin===location.origin}catch(e){}if(!mio){document.documentElement.style.display="none";try{window.top.location=location.href}catch(e){}}}}catch(e){}})();
/* hojas */
/* Qué página es esta. Varias viven juntas en un archivo, cada una en su hoja: «comedor.html» es el Comedor y
   «comedor.html?hoja=sopa», el Valle de la Sopa. Cada hoja trae sus datos en un <meta name="hoja">: su nombre, lo que va en
   el <body> (de ahí sabe el portal qué pintar) y, si no es el de toda la página, su tema. Aquí se elige la que pide la
   dirección; hojas.js pone su contenido.

   window.MITOPIA_HOJA:
     clave                 la hoja: «sopa»; vacía si la página no tiene hojas
     archivo               «comedor.html»
     direccion             «comedor.html?hoja=sopa»; la primera hoja se queda con el puro archivo
     con("accion=probar")  esa dirección con algo más: «comedor.html?hoja=sopa&accion=probar»
     es(direccion)         ¿esa dirección, con lo que además pida, es de esta misma página?
     nombre                «comedor-sopa», como la conocen los conteos
   Es el primer bloque de pref.js porque los demás preguntan en qué página están.
   Fuente: herramientas/hojas/recursos/hojas.pref.js */
window.MITOPIA_HOJA = (function () {
  var archivo = location.pathname.split("/").pop() || "index.html";
  var hojas = [].slice.call(document.querySelectorAll('meta[name="hoja"]'));
  var pedida = new URLSearchParams(location.search).get("hoja");
  var sinPortada = document.querySelector('meta[name="sin-portada"]');      /* a los juegos se llega por su salón */
  var suya = hojas.filter(function (hoja) { return hoja.content === pedida; })[0];
  if (!suya && sinPortada) location.replace(sinPortada.content);
  suya = suya || hojas[0];
  var clave = suya ? suya.content : "";
  var direccion = suya && (sinPortada || suya !== hojas[0]) ? archivo + "?hoja=" + clave : archivo;

  function visteElCuerpo(cuerpo) {
    cuerpo.className = suya.getAttribute("data-cuerpo");
    ["data-pagina", "data-id", "data-clima"].forEach(function (cual) {
      var valor = suya.getAttribute(cual);
      if (valor || cual !== "data-clima") cuerpo.setAttribute(cual, valor || "");
    });
  }
  /* <html data-temporada="adviento">: los enlaces con data-cuando solo se ven en su temporada (hojas.css) */
  var hoy = new Date(), esAdviento = hoy.getMonth() === 11 && hoy.getDate() < 25;
  document.documentElement.setAttribute("data-temporada", esAdviento ? "adviento" : "");

  if (suya) {
    document.title = suya.getAttribute("data-titulo") + " · Mitopía";
    if (suya.hasAttribute("data-tema")) document.write('<link rel="stylesheet" id="css-tema" href="' + suya.getAttribute("data-tema") + '">');
    /* el <body> todavía no llega: se viste en cuanto aparece, antes de que se pinte */
    var vigia = new MutationObserver(function () {
      if (!document.body) return;
      vigia.disconnect();
      visteElCuerpo(document.body);
    });
    vigia.observe(document.documentElement, { childList: true });
  }
  return {
    clave: clave,
    archivo: archivo,
    direccion: direccion,
    nombre: direccion.replace("?hoja=", "-").replace(".html", ""),
    es: function (otra) {
      var va = new URL(otra, location.href), hoja = va.searchParams.get("hoja") || (hojas[0] ? hojas[0].content : "");
      return va.origin === location.origin && va.pathname === location.pathname && hoja === clave;
    },
    con: function (consulta) { return direccion + (direccion.indexOf("?") < 0 ? "?" : "&") + consulta; }
  };
})();
/* fin hojas */
/* estados */
/* Esperas y fallas con salida: cuando algo tarda o falla, un dibujo dice qué pasa y hay por dónde seguir («Reintentar»
   o «Volver al mapa»). Va en pref.js porque tiene que funcionar aunque el resto de la página no haya llegado.

   window.MITOPIA_ESTADO:
     pon(lugar, cual, opciones)       pinta un estado dentro de `lugar` y devuelve su tarjeta
     fallo(lugar, error, opciones)    el de una falla: si lo que falló fue la conexión, es el de «Se fue la señal»
     faltaCuenta(lugar, para)         el de una página que pide cuenta: «Entra … para cuidar tu jardín»
     sinMundo(lugar, opciones)        por qué no hay Mundo en línea: falta tu cuenta, falta conectarla o no hay señal
     dicho(error)                     un error en palabras para quien juega
     enLaPagina()                     el hueco de la página donde va el estado de toda ella
   `opciones`: titulo y texto (en vez de los del estado), chica (dentro de un recuadro: sin «Volver al mapa»),
   salidas ([{ texto, va }] en vez de las del estado) y alReintentar (qué hace «Reintentar»; si no se dice, vuelve a
   abrir la página). Los dibujos: herramientas/ilustraciones (paso dibujos) y herramientas/avisos-y-errores/dibujos.
   Fuente: herramientas/avisos-y-errores/recursos/errores.pref.js */
window.MITOPIA_ESTADO = (function () {
  var raiz = document.documentElement;
  var LA_PAGINA_SE_VE = 3200, TARDA_DE_MAS = 8000;      /* milisegundos */
  var REINTENTAR = { texto: "Reintentar" };
  var EN_EL_MAPA = MITOPIA_HOJA.archivo === "mapa.html";
  var AL_MAPA = EN_EL_MAPA ? { texto: "Ir al inicio", va: "index.html" } : { texto: "Volver al mapa", va: "mapa.html" };
  var SIN_RED = "No se pudo conectar. Revisa tu internet y vuelve a intentarlo.";
  var ESTADOS = {
    espera: {
      titulo: "Un momento…", texto: "Ya casi está.", siTarda: "Está tardando más de lo normal.",
      dibujo: "Un reloj de arena dorado con estrellas que dan vueltas", salidas: [REINTENTAR, AL_MAPA]
    },
    falla: {
      titulo: "Algo se atoró aquí", texto: "Vuelve a intentarlo. Lo que ya tenías guardado sigue en su lugar.",
      dibujo: "Rulito mira dos engranes trabados por una hoja", salidas: [REINTENTAR, AL_MAPA]
    },
    "sin-senal": {
      titulo: "Se fue la señal", texto: "Revisa tu conexión a internet y vuelve a intentarlo. Lo que ya tenías guardado sigue en su lugar.",
      dibujo: "Un farol dormido entre cojines, con el cable desconectado", salidas: [REINTENTAR, AL_MAPA]
    },
    cuenta: {
      titulo: "Aquí hace falta tu cuenta", texto: "Entra con tu nombre y contraseña y vuelves a este mismo lugar.",
      dibujo: "Mono saluda junto a la llave de Mitopía", salidas: [{ texto: "Entrar o crear cuenta", va: "entrar.html?volver=" + encodeURIComponent(MITOPIA_HOJA.direccion) }, AL_MAPA]
    }
  };

  function hazlo(etiqueta, clase, texto) {
    var elemento = document.createElement(etiqueta);
    if (clase) elemento.className = clase;
    if (texto) elemento.textContent = texto;
    return elemento;
  }

  /* ---------- la tarjeta ---------- */

  function dibujo(cual, que) {
    var imagen = hazlo("img", "te-dibujo");
    imagen.width = 320;
    imagen.height = 240;
    imagen.alt = que;
    imagen.addEventListener("error", function () { imagen.remove(); });      /* sin señal y sin copia guardada: queda el texto */
    imagen.src = "img/estados/" + cual + ".webp";
    return imagen;
  }

  /* «Reintentar» sin señal no vuelve a abrir la página: el navegador la cambiaría por su propio aviso de error. */
  function reintenta(tarjeta, boton, alReintentar) {
    if (alReintentar) {
      if (window.MitopiaNube && window.MitopiaNube.reconecta) window.MitopiaNube.reconecta();
      alReintentar();
      return;
    }
    if (navigator.onLine === false) {
      tarjeta.querySelector(".te-texto").textContent = "Todavía no hay señal. En cuanto vuelva, inténtalo otra vez.";
      return;
    }
    boton.disabled = true;
    boton.textContent = "Reintentando…";
    location.reload();
  }

  function salida(tarjeta, cual, alReintentar) {
    var elemento;
    if (cual.va) {
      elemento = hazlo("a", "btn azul", cual.texto);
      elemento.href = cual.va;
    } else {
      elemento = hazlo("button", "btn verde-b te-reintenta", cual.texto);
      elemento.type = "button";
      elemento.addEventListener("click", function () { reintenta(tarjeta, elemento, alReintentar); });
    }
    return elemento;
  }

  /* Una espera que se alarga lo dice y enseña por dónde salir. */
  function siTarda(tarjeta, texto) {
    setTimeout(function () {
      if (!tarjeta.isConnected) return;
      tarjeta.classList.add("te-tarda");
      tarjeta.querySelector(".te-texto").textContent = texto;
    }, TARDA_DE_MAS);
  }

  function pon(lugar, cual, opciones) {
    var estado = ESTADOS[cual], pide = opciones || {};
    var tarjeta = hazlo("div", "tarjeta-estado te-" + cual + (pide.chica ? " te-chica" : ""));
    var dice = hazlo("div", "te-dice"), salidas = hazlo("p", "te-salidas"), caminos = pide.salidas || estado.salidas;
    tarjeta.setAttribute("role", cual === "espera" ? "status" : "alert");
    dice.appendChild(hazlo("p", "te-titulo", pide.titulo || estado.titulo));
    dice.appendChild(hazlo("p", "te-texto", pide.texto || estado.texto));
    caminos.forEach(function (camino) {
      if (!pide.chica || camino !== AL_MAPA) salidas.appendChild(salida(tarjeta, camino, pide.alReintentar));
    });
    dice.appendChild(salidas);
    tarjeta.appendChild(dibujo(cual, estado.dibujo));
    tarjeta.appendChild(dice);
    lugar.textContent = "";
    lugar.appendChild(tarjeta);
    if (estado.siTarda) siTarda(tarjeta, estado.siTarda);
    return tarjeta;
  }

  /* ---------- qué pasó ---------- */

  function mensajeDe(error) { return typeof error === "string" ? error : String(error && error.message || ""); }

  function esDeLaRed(error) {
    var mensaje = mensajeDe(error);
    return navigator.onLine === false || mensaje === SIN_RED || /failed to fetch|networkerror|load failed|fetch failed|network request|^biblioteca$/i.test(mensaje);
  }

  /* Los avisos del servidor ya vienen escritos para quien juega; los de sus tripas, en inglés, no se enseñan. */
  function dicho(error) {
    var mensaje = mensajeDe(error);
    if (esDeLaRed(error)) return SIN_RED;
    return !mensaje || /\b(JWT|permission denied|schema cache|violates|constraint|timeout|does not exist|undefined|null value|cannot read|is not a)\b/i.test(mensaje)
      ? "El servidor no pudo contestar. Inténtalo otra vez en un momento." : mensaje;
  }

  function con(opciones, mas) { return Object.assign({}, mas, opciones); }

  function fallo(lugar, error, opciones) {
    return esDeLaRed(error) ? pon(lugar, "sin-senal", opciones) : pon(lugar, "falla", con(opciones, { texto: dicho(error) }));
  }

  /* `para` completa la frase «Entra con tu nombre y contraseña para…». */
  function faltaCuenta(lugar, para, opciones) {
    return pon(lugar, "cuenta", para ? con(opciones, { texto: "Entra con tu nombre y contraseña para " + para + "." }) : opciones);
  }

  function hayCuenta() {
    try { return !!localStorage.getItem("mitopia_sesion"); } catch (e) { return false; }
  }

  function sinMundo(lugar, opciones) {
    var nube = window.MitopiaNube, como = nube && nube.activo ? nube.estado() : null, para = opciones && opciones.para;
    if (!hayCuenta()) return faltaCuenta(lugar, para, opciones);
    if (nube && !nube.activo) return pon(lugar, "falla", con(opciones, { titulo: "El Mundo en línea está apagado", texto: "Esto se juega con otras personas y en este momento no está disponible." }));
    if (como && como.estado === "sin-cuenta") return faltaCuenta(lugar, para, opciones);
    if (como && como.estado === "falta-clave") {
      return pon(lugar, "cuenta", con(opciones, {
        titulo: "Conecta tu cuenta", texto: como.detalle || "Escribe una vez tu contraseña en Mundo en línea y vuelve aquí.",
        salidas: [{ texto: "Conectar mi cuenta", va: "plaza.html?hoja=jugadores" }, AL_MAPA]
      }));
    }
    if (como && como.estado === "error" && como.detalle) return fallo(lugar, como.detalle, opciones);
    return pon(lugar, "sin-senal", opciones);
  }

  /* ---------- toda la página ---------- */

  /* El hueco que la página guarda para lo que se dibuja solo; si no tiene, uno nuevo bajo su título. */
  function enLaPagina() {
    var contenido = document.getElementById("contenido"), hueco = document.querySelector("#contenido [data-espera]");
    if (hueco || !contenido) return hueco;
    var titulo = contenido.querySelector(".titulo-pag");
    hueco = hazlo("div");
    hueco.setAttribute("data-espera", "");
    hueco.setAttribute("data-puesto", "");      /* no venía en la página: se quita cuando ya no hace falta */
    contenido.insertBefore(hueco, titulo ? titulo.nextSibling : contenido.firstChild);
    return hueco;
  }

  /* La hoja de estilo del portal deja esta seña (errores.css). */
  function llegoLaHoja() { return getComputedStyle(raiz).getPropertyValue("--llego-la-hoja").trim() === "si"; }

  function seVe() { raiz.classList.remove("cargando245", "en-espera"); }

  function noLlego(hueco) {
    pon(hueco, navigator.onLine === false ? "sin-senal" : "falla", { texto: "Una parte de esta página no llegó. Vuelve a intentarlo: lo que ya tenías guardado sigue en su lugar." });
  }

  /* Un guion que solo usa esta página (codice.js) no llegó: si el lugar que él dibuja quedó vacío, ahí se dice. */
  var faltoUnGuion = false;
  addEventListener("error", function (e) {
    if (e.target.tagName === "SCRIPT" && e.target.parentNode === document.body) faltoUnGuion = true;
  }, true);

  function loQueQuedoVacio() {
    return [].filter.call(document.querySelectorAll('#contenido [id$="-dyn"]'), function (hueco) { return !hueco.firstChild; })[0];
  }

  /* Los guiones y la hoja ya llegaron o ya fallaron: el portal dibuja, o se dice qué pasó. */
  function alTerminarDeLlegar() {
    if (window.MITOPIA_CLASICA && llegoLaHoja()) {
      [].forEach.call(document.querySelectorAll("#contenido [data-espera]"), function (hueco) {
        if (hueco.hasAttribute("data-puesto")) {
          if (hueco.querySelector(".te-espera")) hueco.remove();      /* lo que falló al dibujarse se queda */
        } else if (!hueco.firstChild) {
          pon(hueco, hueco.getAttribute("data-espera") || "espera");
        }
      });
      var vacio = faltoUnGuion && loQueQuedoVacio();
      if (vacio) noLlego(vacio);
      return;
    }
    var hueco = enLaPagina();
    if (hueco) noLlego(hueco);
    seVe();
  }

  /* El contenido espera invisible hasta que el portal lo dibuja: así no brinca. Si a los 3.2 s el portal no ha llegado se ve solo la
     tarjeta de espera, y a los 8, la página como esté. */
  raiz.classList.add("cargando245");
  setTimeout(function () {
    var hueco = window.MITOPIA_CLASICA ? null : enLaPagina();
    if (!hueco) { seVe(); return; }
    if (!hueco.firstChild) pon(hueco, "espera");
    raiz.classList.add("en-espera");
  }, LA_PAGINA_SE_VE);
  setTimeout(seVe, TARDA_DE_MAS);
  document.addEventListener("DOMContentLoaded", function () { setTimeout(alTerminarDeLlegar, 0); });      /* después de que el portal dibuje */

  /* Al volver la señal, lo que se quedó sin ella se intenta otra vez solo. */
  addEventListener("online", function () {
    [].forEach.call(document.querySelectorAll(".te-sin-senal .te-reintenta"), function (boton) { boton.click(); });
  });

  return { pon: pon, fallo: fallo, faltaCuenta: faltaCuenta, sinMundo: sinMundo, dicho: dicho, enLaPagina: enLaPagina };
})();
/* fin estados */
/* preferencias que se aplican antes de dibujar la página: letra, movimiento, modo noche y ahorro de datos */
(function(){try{var p=JSON.parse(localStorage.getItem('mitopia_pref')||'{}'),h=document.documentElement,c='',H=new Date().getHours();if(p.letra==='grande')c+=' letra-grande';if(p.letra==='enorme')c+=' letra-enorme';if(p.quieto||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches&&p.quieto!==false))c+=' quieto';if(p.noche==='si'||(p.noche!=='no'&&(H>=20||H<6)))c+=' noche';if(p.ahorro||(navigator.connection&&navigator.connection.saveData&&p.ahorro!==false))c+=' ahorro';if(p.dens&&p.dens!=='comoda')c+=' dens-'+p.dens;if(p.contraste||(window.matchMedia&&matchMedia('(prefers-contrast: more)').matches&&p.contraste!==false))c+=' contraste';if(p.dalton)c+=' dalton';if(p.espacio)c+=' espacio';if(p.facil)c+=' facil';if(p.unamano)c+=' unamano';if(p.luci)c+=(c.indexOf(' noche')<0?' noche':'')+' luci';if(p.acento&&/^#[0-9a-fA-F]{6}$/.test(p.acentoC||'')){h.style.setProperty('--acento-p',p.acentoC);c+=' acento-p'}c+=H<6||H>=20?' m-noche':H<9?' m-amanecer':H<18?' m-dia':' m-tarde';h.className+=c}catch(e){}})();
/* temas */
/* Los temas del portal (ilustraciones de JROV): cuáles hay, con cuál abre Mitopía y cuál le toca a esta persona.
   Es la única lista: de aquí la toman el selector (portal.js) y el Centro de mando (mando-nube.js). Cada tema tiene sus
   colores en pieles.css, dentro de html[data-piel=<clave>], y sus dibujos en img/pieles/. Los de PIEZAS cambian además el
   fondo, los marcos, los botones y la letra: traen su propia hoja, piel-<clave>.css, que solo se baja con el tema puesto.
   Va en pref.js porque se decide antes de que la página se pinte. Fuente: herramientas/pieles/recursos/temas.pref.js */
(function () {
  var PRINCIPAL = "bosque";                    /* el que ve quien no ha elegido ninguno */
  var POR_TEMPORADA = "auto";                  /* la opción que cambia sola: Navidad, y el resto del año el principal */
  var DE_NAVIDAD = "nevada";
  var LISTA = [                                /* clave, nombre y descripción; en este orden salen */
    ["bosque", "Bosque dorado", "Pergamino, hojas y filigrana"],
    ["retazos", "Retazos", "Mezclilla, botones y puntadas"],
    ["cine", "Noche de cine", "Focos, terciopelo y palomitas"],
    ["maquinitas", "Maquinitas", "Neón, fichas y palancas"],
    ["globos", "Cielo de globos", "Mimbre, nubes y moños"],
    ["nevada", "Navidad nevada", "Nieve, luces y listones rojos"]
  ];
  var PIEZAS = ["retazos", "cine", "maquinitas", "globos"];     /* herramientas/ilustrador, paso «temas» */

  function guardado(clave) {
    try { return JSON.parse(localStorage.getItem(clave) || "null") || {}; } catch (e) { return {}; }
  }
  function tema(clave) { return LISTA.filter(function (t) { return t[0] === clave; })[0]; }
  function esNavidad() {                       /* del 1 de diciembre al 6 de enero */
    var hoy = new Date(), mes = hoy.getMonth();
    return mes === 11 || (mes === 0 && hoy.getDate() <= 6);
  }

  var TEMAS = window.MITOPIA_TEMAS = {
    PRINCIPAL: PRINCIPAL,
    LISTA: LISTA,
    /* el que eligió esta persona; vacío si no ha elegido o si el suyo ya no existe (entonces ve el principal) */
    elegido: function () {
      var clave = guardado("mitopia_pref").piel;
      return clave === POR_TEMPORADA || tema(clave) ? clave : "";
    },
    /* el que JROV puso para todos en el Centro de mando { piel, modo, hasta }, o null (lo trae en-linea.js) */
    paraTodos: function () {
      var g = guardado("mitopia_tema_global").g;
      return g && g.piel && (!g.hasta || Date.parse(g.hasta) > Date.now()) ? g : null;
    },
    /* solo si es un evento: se ve aunque la persona haya elegido otro */
    evento: function () {
      var g = TEMAS.paraTodos();
      return g && g.modo === "forzar" ? g : null;
    },
    /* el suyo cuando no hay evento: el que eligió, el que JROV propone a quien no ha elegido, o el principal */
    suyo: function () {
      var g = TEMAS.paraTodos();
      return TEMAS.elegido() || (g && g.modo !== "forzar" ? g.piel : PRINCIPAL);
    },
    puesto: function () {
      var evento = TEMAS.evento();
      return evento ? evento.piel : TEMAS.suyo();
    },
    /* la clave que se pinta: «por temporada» se resuelve con la fecha, y una que ya no existe cae en el principal */
    dibujo: function (clave) {
      if (clave === POR_TEMPORADA) return esNavidad() ? DE_NAVIDAD : PRINCIPAL;
      return tema(clave) ? clave : PRINCIPAL;
    },
    nombre: function (clave) {
      var nombre = tema(TEMAS.dibujo(clave))[1];
      return clave === POR_TEMPORADA ? "Automático (" + nombre + ")" : nombre;
    }
  };

  TEMAS.dePiezas = function (clave) { return PIEZAS.indexOf(clave) >= 0; };
  /* La hoja de un tema de piezas. Mientras la página se está leyendo se escribe en su lugar, para que nada se pinte antes
     de tenerla; si el tema cambia después, se agrega y se espera a que llegue. */
  function trae(clave, listo) {
    var direccion = "piel-" + clave + ".css", hoja = document.getElementById("css-" + clave);
    if (hoja) return listo();
    if (document.readyState === "loading" && document.currentScript) {
      document.write('<link rel="stylesheet" id="css-' + clave + '" href="' + direccion + '">');
      return listo();
    }
    hoja = document.createElement("link");
    hoja.rel = "stylesheet"; hoja.id = "css-" + clave; hoja.href = direccion;
    hoja.onload = hoja.onerror = listo;
    document.head.appendChild(hoja);
  }
  /* pone el tema que toca; «listo» avisa cuando ya se ve */
  TEMAS.viste = function (listo) {
    var raiz = document.documentElement, clave = TEMAS.dibujo(TEMAS.puesto()), dePiezas = TEMAS.dePiezas(clave);
    function pon() {
      raiz.setAttribute("data-piel", clave);
      raiz.classList.toggle("piezas", dePiezas);
      raiz.classList.toggle("piel-evento", !!TEMAS.evento());
      raiz.classList.toggle("piel-fondo", guardado("mitopia_pref").pielFondo === "tema");
      if (listo) listo(clave);
    }
    if (dePiezas) trae(clave, pon); else pon();
  };
  TEMAS.viste();
})();
/* fin temas */
/* voz */
/* Cómo se dicen las fechas, las horas y los lugares, igual en todas las páginas. La guía: herramientas/voz/GUIA.md
     MITOPIA_VOZ.dia(f)                  «27 de diciembre»; con su año si no es el de hoy
     MITOPIA_VOZ.diaCorto(f)             «27 dic», para las listas y las tablas
     MITOPIA_VOZ.enTabla(f)              «27 dic, 7:12 a. m.», también para ellas
     MITOPIA_VOZ.hora(f)                 «7:12 a. m.»
     MITOPIA_VOZ.diaYHora(f)             «27 de diciembre, 7:12 a. m.»
     MITOPIA_VOZ.lugar(preposicion, l)   «del Centro de Mitopía», «en Aldea Aurora»; sin preposición, «el Centro de Mitopía».
                                         Puede ser el principio de la frase: lugar("Volver a", l), «Volver al Centro de Mitopía»
     MITOPIA_VOZ.conArticulos(texto)     lo mismo, dentro de una frase ya escrita
   «f» es una fecha, sus milisegundos o su texto («2026-12-27», «2026-12-27 14:55»). Si no se entiende, sale vacío. */
window.MITOPIA_VOZ = (function () {
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  var ARTICULOS = { "Centro de Mitopía": "el", "Caldera de Engranes": "la", "Ciudad de los Héroes": "la", "Oasis Espejismo": "el", "mapa del mundo": "el" };
  var SOLO_EL_DIA = /^\d{4}-\d\d-\d\d$/, ESPACIO_DURO = "\u00a0";
  var TERMINA_EN_DE_O_A = /(^|\s)(de|a)$/;
  var SIN_ARTICULO = new RegExp("(^|[^\\wáéíóúñ])(de|a|en|por) (" + Object.keys(ARTICULOS).join("|") + ")", "g");

  function fecha(f) {
    if (typeof f === "string") f = SOLO_EL_DIA.test(f) ? f + "T12:00:00" : f.replace(/^(\d{4}-\d\d-\d\d) /, "$1T");
    var leida = new Date(f);
    return f == null || isNaN(leida) ? null : leida;
  }
  function conAnio(texto, leida, union) {
    var anio = leida.getFullYear();
    return anio === new Date().getFullYear() ? texto : texto + union + anio;
  }
  function dia(f) {
    var leida = fecha(f);
    return leida ? conAnio(leida.getDate() + " de " + MESES[leida.getMonth()], leida, " de ") : "";
  }
  function diaCorto(f) {
    var leida = fecha(f);
    return leida ? conAnio(leida.getDate() + " " + MESES[leida.getMonth()].slice(0, 3), leida, " ") : "";
  }
  function mitadDelDia(hora) { return ESPACIO_DURO + (hora % 24 < 12 ? "a." : "p.") + ESPACIO_DURO + "m."; }
  function hora(f) {
    var leida = fecha(f);
    return leida ? (leida.getHours() % 12 || 12) + ":" + ("0" + leida.getMinutes()).slice(-2) + mitadDelDia(leida.getHours()) : "";
  }
  function diaYHora(f) { return fecha(f) ? dia(f) + ", " + hora(f) : ""; }
  function enTabla(f) { return fecha(f) ? diaCorto(f) + ", " + hora(f) : ""; }
  function lugar(preposicion, nombre) {
    nombre = nombre === "Mapa del mundo" ? "mapa del mundo" : nombre;
    var articulo = ARTICULOS[nombre] || "";
    var seJuntan = articulo === "el" && TERMINA_EN_DE_O_A.test(preposicion);
    return [seJuntan ? preposicion + "l" : preposicion, seJuntan ? "" : articulo, nombre].filter(Boolean).join(" ");
  }
  function conArticulos(texto) {
    return String(texto).replace(SIN_ARTICULO, function (todo, antes, preposicion, nombre) { return antes + lugar(preposicion, nombre); });
  }
  return { dia: dia, diaCorto: diaCorto, hora: hora, diaYHora: diaYHora, enTabla: enTabla, mitadDelDia: mitadDelDia, lugar: lugar, conArticulos: conArticulos };
})();
/* fin voz */
/* temporada */
/* Lo que solo se anuncia en su temporada. Va en pref.js para que la página se dibuje ya con lo que toca: del 1 al 24 de
   diciembre, <html> lleva la clase «es-adviento», y las reglas .en-adviento y .sin-adviento hacen el resto. */
(function () {
  var hoy = new Date();
  if (hoy.getMonth() === 11 && hoy.getDate() <= 24) document.documentElement.classList.add("es-adviento");
})();
/* fin temporada */
/* lugares */
/* Lugares de cada tierra: «?en=<lugar>» viste la página con la escena de ese lugar (lugares.js). Una acción o un
   formulario que vuelve a la misma página te deja en el mismo lugar; pescar o buscar conchas en el Centro de Mitopía trae su postal.
   Va en pref.js porque se decide antes de que la página se pinte. Fuente: herramientas/paquetes/recursos/lugares.pide.js */
(function () {
  var POSTAL_DE_LA_ACCION = {"isla.html":{"manantial":"isla-rio","playa":"isla-orilla-del-rio"}};      /* { página: { acción: lugar } } */
  var LUGAR_DE_LA_PAGINA = {"tiendas.html?hoja=curiosidades":"coralina-baul-de-las-mareas","tiendas.html?hoja=ambulante":"aurora-carrito-de-la-suerte"};   /* { página: el lugar donde está siempre, aunque no se pida } */
  var PAGINAS_SIN_LUGARES = ["buscar.html"];   /* ahí «en» es un filtro de la búsqueda */
  var CLAVE_VALIDA = /^[a-z0-9-]{3,48}$/;
  var MEMORIA = "mitopia_lugar";               /* la escribe lugares.js */

  /* El lugar donde estabas, solo si vienes de esta misma página. */
  function lugarRecordado(pagina) {
    var nota = null, origen = null;
    try { nota = JSON.parse(sessionStorage.getItem(MEMORIA) || "null"); } catch (e) { /* nota ilegible */ }
    try { origen = document.referrer ? new URL(document.referrer) : null; } catch (e) { /* sin origen */ }
    var vienesDeAqui = origen && origen.origin === location.origin && origen.pathname === location.pathname;
    if (nota && nota.p === pagina && typeof nota.k === "string" && vienesDeAqui) return nota.k;
    if (nota) sessionStorage.removeItem(MEMORIA);
    return "";
  }

  try {
    var consulta = new URLSearchParams(location.search);
    var pagina = MITOPIA_HOJA.direccion;
    var lugar = consulta.get("en") || "";
    /* Una acción o un formulario traen algo más que la página; un enlace del menú no, y lleva a la de siempre. */
    var traeAlgo = Array.from(consulta.keys()).some(function (dato) { return dato !== "hoja"; });
    if (!lugar && traeAlgo) {
      lugar = lugarRecordado(pagina);
      if (lugar) {                             /* la dirección vuelve a decir dónde estás */
        consulta.set("en", lugar);
        history.replaceState(null, "", location.pathname + "?" + consulta.toString() + location.hash);
      }
    }
    if (!lugar && Object.prototype.hasOwnProperty.call(LUGAR_DE_LA_PAGINA, pagina)) lugar = LUGAR_DE_LA_PAGINA[pagina];
    var postales = POSTAL_DE_LA_ACCION[pagina] || {}, accion = consulta.get("accion") || "";
    if (Object.prototype.hasOwnProperty.call(postales, accion)) lugar = postales[accion];
    if (PAGINAS_SIN_LUGARES.indexOf(pagina) < 0 && CLAVE_VALIDA.test(lugar)) {
      document.documentElement.setAttribute("data-lq", lugar);
      document.write('<script src="lugares.js"><\/script>');
    }
  } catch (e) { /* sin lugares la página funciona como siempre */ }
})();
/* fin lugares */
/* instante */
/* El marco no parpadea (páginas que abren al instante). Lo que es igual en todas las páginas —la barra de la cuenta,
   el listón, la barra del jugador con tu Mitpet y tus Mitopuntos, el menú lateral y la barra de abajo— se pone como
   quedó en la página anterior antes del primer cuadro. En cuanto carga, el portal lo vuelve a dibujar con lo de
   ahora. Lo guarda el portal al salir de cada página (bloque «instante» de portal.js) en la memoria de la pestaña.
   Va en pref.js porque tiene que pasar antes de que la página se pinte.
   Fuente: herramientas/primera-pantalla/recursos/instante.pref.js */
(function () {
  var GUARDADO = "mitopia_marco";             /* { de, partes: { selector: html }, barra: { html, noVa } } */
  var SESION = "mitopia_sesion";              /* de quién es la partida abierta en este aparato */
  var PUESTA = "data-marco-puesto";           /* la parte ya está puesta: no se esconde mientras la página carga */
  var BARRA = "abajo";                        /* la barra de abajo no viene en la página: aquí se adelanta */
  var ADELANTADA = "data-adelantada";         /* así sabe el portal que la barra la puso este archivo */
  var DE_PASO = /[?&]accion=pref(&|$)/;       /* al guardar las preferencias: sale enseguida, sin leer la partida */

  function lee() {
    try {
      var marco = JSON.parse(sessionStorage.getItem(GUARDADO) || "null");
      return marco && marco.partes && marco.de === (localStorage.getItem(SESION) || "") ? marco : null;
    } catch (e) {
      return null;                            /* sin memoria la página carga como siempre */
    }
  }

  var marco = lee();
  if (!marco || DE_PASO.test(location.search)) return;
  var faltan = Object.keys(marco.partes), faltaLaBarra = !!marco.barra;

  /* La barra de abajo, con encendida la pestaña de esta página. No va en las páginas que el portal le dijo. */
  function ponLaBarra(cuerpo) {
    var tipo = cuerpo.getAttribute("data-pagina") || "";
    if ([].concat(marco.barra.noVa || []).indexOf(tipo) >= 0) return;
    var barra = document.createElement("nav");
    barra.id = BARRA;
    barra.setAttribute(ADELANTADA, "");
    barra.innerHTML = marco.barra.html;
    [].forEach.call(barra.querySelectorAll("a[data-paginas]"), function (pestana) {
      if (pestana.getAttribute("data-paginas").split(" ").indexOf(tipo) >= 0) pestana.setAttribute("aria-current", "page");
    });
    cuerpo.appendChild(barra);
  }

  /* Pone cada parte en cuanto la página la trae. */
  function pon() {
    faltan = faltan.filter(function (selector) {
      var parte = document.querySelector(selector);
      if (parte) {
        parte.innerHTML = marco.partes[selector];
        parte.setAttribute(PUESTA, "");
      }
      return !parte;
    });
    if (faltaLaBarra && document.body) {
      faltaLaBarra = false;
      ponLaBarra(document.body);
    }
    if (!faltan.length && !faltaLaBarra) vigia.disconnect();
  }

  var vigia = new MutationObserver(pon);
  vigia.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () { vigia.disconnect(); });
})();
/* fin instante */
/* llegada */
/* Quien está de visita y todavía no tiene Mitpet ve la bienvenida, que ya viene escrita en la portada: no hay que esperar al portal
   para enseñarla, ni bajar los dibujos de lo que no le toca. Se sabe antes de pintar por lo que este aparato guarda de su partida.
   La seña es la misma que después pone el portal (abreLaPagina). Fuente: herramientas/velocidad/recursos/llegada.pref.js */
(function () {
  var PARTIDA = "mitopia_v1:visita", SIN_NINGUNO = '{"pets":[]';      /* así empieza la parte donde van sus Mitpets */
  try {
    if (localStorage.getItem("mitopia_sesion") || sessionStorage.getItem("mitopia_sesion_tmp")) return;
    var suyos = localStorage.getItem(PARTIDA + ":pets");
    var ninguno = suyos ? suyos.indexOf(SIN_NINGUNO) === 0 : !localStorage.getItem(PARTIDA);
    if (ninguno) document.documentElement.classList.add("sin-mitpet", "de-visita");
  } catch (e) { /* sin memoria, lo dice el portal */ }
})();
/* fin llegada */
/* mundo */
/* El mundo de hoy: lo que JROV decide en el Centro de mando y vale para todos (silencio, aviso, tema, mantenimiento,
   lo que está cerrado, las palancas de la economía, los destacados y los días de premio doble). en-linea.js lo trae del
   servidor cada minuto y lo deja en este dispositivo; aquí se lee, porque pref.js corre antes que todo lo demás.
   Si nunca ha llegado o ya es viejo vale lo de fábrica: nada doble, las palancas de siempre (las sabe quien las usa) y en pausa lo
   que necesita gente (supabase/v32.0-social.sql).
   Fuente: herramientas/centro/recursos/mundo.pref.js */
(function () {
  var CLAVE = "mitopia_mundo", MINUTO = 6e4, SE_FIA = 720 * MINUTO, SE_FIA_DEL_MANTENIMIENTO = 60 * MINUTO;
  var EN_PAUSA_DE_FABRICA = ["clubes", "trueques", "retos", "metas"];
  var SIN_MANTENIMIENTO = /^(entrar|mando)$/;      /* por aquí entra la administración */

  function nota() {
    try { var n = JSON.parse(localStorage.getItem(CLAVE)); return n && n.m && typeof n.m === "object" ? n : null; } catch (e) { return null; }
  }
  function edad(n) { var ms = n ? Date.now() - n.t : NaN; return ms >= 0 ? ms : Infinity; }
  /* «hasta» viene con la hora del servidor: cuenta lo que faltaba al llegar menos lo que ha pasado desde entonces, sin
     fiarse del reloj del dispositivo */
  function sigue(n, hasta) { return !hasta || Date.parse(hasta) - Date.parse(n.m.hora) > edad(n); }
  function lee(que, tope) {
    var n = nota(), x = n && edad(n) < (tope || SE_FIA) ? n.m[que] : null;
    return x && sigue(n, x.hasta) ? x : null;
  }

  function apagados() { var a = lee("apagados"); return Array.isArray(a) ? a : EN_PAUSA_DE_FABRICA; }

  var MUNDO = window.MITOPIA_MUNDO = {
    /* `nube`: la dirección del servidor que lo mandó; de ahí salen también los dibujos aprobados (MITOPIA_DIBUJOS) */
    guarda: function (m, nube) { m.nube = nube; try { localStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), m: m })); } catch (e) { /* sin espacio: se vuelve a preguntar */ } },
    edad: function () { return edad(nota()); },
    lee: function (que, tope) { return lee(que, tope); },
    cerrado: function (que) { return apagados().indexOf(que) >= 0; },
    /* <html data-abierto="clubes trueques">: con eso la hoja de estilo esconde los enlaces a lo que está en pausa (data-social) */
    marca: function () {
      document.documentElement.setAttribute("data-abierto", EN_PAUSA_DE_FABRICA.filter(function (que) { return !MUNDO.cerrado(que); }).join(" "));
    },
    /* el mantenimiento que le toca a esta página, o null */
    mantenimiento: function () {
      var pagina = MITOPIA_HOJA.nombre;
      try { if (sessionStorage.getItem("mitopia_adm") || SIN_MANTENIMIENTO.test(pagina)) return null; } catch (e) { return null; }
      return lee("mantenimiento", SE_FIA_DEL_MANTENIMIENTO);
    },
    /* « hasta las 9:00 p. m.», o el día y la hora si no es hoy */
    hastaCuando: function (f) {
      if (!f) return "";
      var d = new Date(f), hora = (d.getHours() % 12 === 1 ? "la " : "las ") + MITOPIA_VOZ.hora(d);
      return d.toDateString() === new Date().toDateString() ? " hasta " + hora : " hasta el " + MITOPIA_VOZ.dia(d) + " a " + hora;
    },
    /* ¿hay algo para mundo.js? */
    hayQueVer: function () {
      var hayJuegoCerrado = apagados().some(function (que) { return que.indexOf("juego:") === 0; }), destacados = lee("destacados");
      return !!(MUNDO.mantenimiento() || lee("aviso") || lee("doble") || hayJuegoCerrado || destacados && Object.keys(destacados).length);
    }
  };
  MUNDO.marca();
  /* si ya se sabe que hay algo que enseñar, se pinta junto con la página: así nada brinca al llegar */
  if (MUNDO.hayQueVer()) document.write('<script src="mundo.js"><\/script>');
})();
/* fin mundo */
/* conteos */
/* Lo que conteos.js necesita saber desde antes de que la página cargue: si es la primera vez que este dispositivo abre
   Mitopía y qué falló mientras tanto. Él llega al final, para no estorbar, aunque el resto de la página se haya roto.
   Fuente: herramientas/centro/recursos/conteos.pref.js */
(function () {
  var A = window.MITOPIA_AL_ABRIR = { fallas: [], estrena: false };
  try { A.estrena = !Object.keys(localStorage).some(function (k) { return /^mitopia/.test(k); }); } catch (e) { /* sin almacenamiento no se cuenta nada */ }
  addEventListener("error", function (e) { if (A.fallas.length < 20) A.fallas.push(e); });
  addEventListener("load", function () { var s = document.createElement("script"); s.src = "conteos.js"; document.head.appendChild(s); });
})();
/* fin conteos */
/* dibujos */
/* Los dibujos que JROV aprobó en el Centro de mando y todavía no vienen entre los archivos del sitio.
   Llegan con lo demás del mundo de hoy (MITOPIA_MUNDO): «dibujos» es { archivo del sitio: su lugar en la nube }. Cada
   imagen que pide uno de esos archivos recibe el dibujo nuevo antes de empezar a descargarse. En la vista previa del Centro
   de mando la página va dentro de un marco y la lista sale de esa pestaña. Fuente: herramientas/taller/recursos/dibujos.pref.js */
(function () {
  "use strict";
  var MUESTRA = "mitopia_muestra", SE_FIA = 60 * 24 * 60 * 6e4, MUNDO = window.MITOPIA_MUNDO;
  var EN_LA_NUBE = /^https:\/\/[a-z0-9]+\.supabase\.co$/, RUTA = /^[\w-]+(\/[\w-]+)*\.(webp|png)$/, DEL_SITIO = /^img\/[\w/-]+\.\w+$/;

  function deMuestra() {
    if (window.top === window.self) return null;
    try { return JSON.parse(sessionStorage.getItem(MUESTRA)); } catch (e) { return null; }
  }
  function aprobados() {
    var nube = MUNDO.lee("nube", SE_FIA), lista = MUNDO.lee("dibujos", SE_FIA), tabla = {};
    if (!EN_LA_NUBE.test(nube)) return tabla;
    Object.keys(lista || {}).forEach(function (archivo) {
      if (DEL_SITIO.test(archivo) && RUTA.test(lista[archivo])) tabla[archivo] = nube + "/storage/v1/object/public/dibujos/" + lista[archivo];
    });
    return tabla;
  }
  var muestra = deMuestra(), tabla = muestra || aprobados();
  function de(archivo) { return Object.prototype.hasOwnProperty.call(tabla, archivo) ? tabla[archivo] : ""; }
  window.MITOPIA_DIBUJOS = { de: de, esMuestra: !!muestra };
  if (!Object.keys(tabla).length || !window.MutationObserver) return;

  /* «a.webp 640w, a-2x.webp 1280w»: si algún tamaño no tiene dibujo nuevo, se queda solo el que sí */
  function tamanos(lista) {
    var todos = lista.split(",").map(function (uno) { return uno.trim().split(/\s+/); });
    var nuevos = todos.filter(function (uno) { return de(uno[0]); });
    return nuevos.length ? nuevos.map(function (uno) { return [de(uno[0])].concat(uno.slice(1)).join(" "); }).join(", ") : lista;
  }
  function viste(imagen) {
    var antes = {}, cambio = false;
    ["src", "srcset"].forEach(function (cual) {
      var tiene = imagen.getAttribute(cual), pone = !tiene ? tiene : cual === "src" ? de(tiene) || tiene : tamanos(tiene);
      antes[cual] = tiene;
      if (pone !== tiene) { cambio = true; imagen.setAttribute(cual, pone); }
    });
    if (!cambio || imagen.nodeName !== "IMG") return;
    /* sin señal, o si el dibujo ya no está en la nube, vuelve el del sitio, y en esta página ya no se insiste con él */
    imagen.addEventListener("error", function () {
      ["srcset", "src"].forEach(function (cual) {
        if (!antes[cual]) return;
        antes[cual].split(",").forEach(function (uno) { delete tabla[uno.trim().split(/\s+/)[0]]; });
        imagen.setAttribute(cual, antes[cual]);
      });
    }, { once: true });
  }
  function revisa(nodo) {
    if (nodo.nodeType !== 1) return;
    if (nodo.nodeName === "IMG" || nodo.nodeName === "SOURCE") viste(nodo);
    else if (nodo.firstElementChild) Array.prototype.forEach.call(nodo.querySelectorAll("img,source"), viste);
  }
  new MutationObserver(function (cambios) {
    cambios.forEach(function (cambio) {
      if (cambio.type === "attributes") { if (de(cambio.target.getAttribute("src"))) viste(cambio.target); }
      else Array.prototype.forEach.call(cambio.addedNodes, revisa);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
})();
/* fin dibujos */
