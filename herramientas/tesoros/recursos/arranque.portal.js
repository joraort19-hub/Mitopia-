/* Los objetos de colección con uso: la maleta de expedición, los sueños del Mitpet, los rincones donde despierta cada
   pieza, el Duelo de tesoros, las botellas al mar, las cápsulas del tiempo y la bitácora de las piezas legendarias.

   Aquí va solo lo que hace falta en todas las páginas: cuánto más vale una pieza por lo que ha vivido, la limpieza
   de las marcas de las piezas que ya no son tuyas y quién pide qué. Lo demás vive en la carpeta tesoros/ del sitio
   (fuente: herramientas/tesoros/recursos/tesoros/) y se descarga solo en las páginas que lo usan.

   Usa del portal: c, x, h, $tt, _, A, R, z, p, O, b, q, D, X, K, ne, ke, xe, qe, se, Te, fe, W, ft, je, fa, kt, Le, S, M,
   lo que publican MITOPIA_V236 (tarjetas de aviso) y MITOPIA_V237 (vínculo y gustos), y el medidor del día de los
   juegos ($medidorCuentas y $topeDelDia, de la v26.8) y las tiendas ($surtido, de la v27.2). */

/* La señal de que este sitio ya da uso a los objetos de colección: existe en todas las páginas desde que corre el
   portal. Los módulos de la carpeta tesoros/ se cuelgan de este mismo nombre cuando se descargan. */
window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {};

/* Lo que el portal espera antes de mostrar la página (junto con las letras y el catálogo): que los módulos de los
   tesoros que cambian su acomodo ya la hayan pintado. Así la maleta, el sueño, las cápsulas o el aviso de un rincón
   no empujan lo que ya se estaba viendo. Se cumple siempre, también si un módulo no llega, y el portal tiene su
   propio límite de espera. */
var $tesorosAvisaQueYaPintaron;
var $tesorosYaPintaron = new Promise(function (avisa) { $tesorosAvisaQueYaPintaron = avisa; });

/* Por ciento que vale de más una pieza añejada en una cápsula del tiempo, según los días que pasó enterrada. */
var $TESOROS_ANEJO = { 30: 10, 90: 25, 365: 100 };
/* Los grados de una pieza con bitácora: [puntos de historia que pide, por ciento que vale de más, cómo se le dice]. */
var $TESOROS_GRADOS = [[30, 35, "de leyenda"], [15, 20, "célebre"], [5, 10, "con historia"]];
/* Los puntos de historia que da cada cosa vivida: un viaje, un duelo ganado, un dueño anterior y cada hito (despertar
   en su rincón, ser el tesoro de un Mitpet, salir de una cápsula del tiempo). */
var $TESOROS_PUNTOS = { viaje: 1, duelo: 2, dueno: 2, hito: 3 };

/* Lo que la partida guarda de los tesoros; si aún no guarda nada, una hoja en blanco que no se escribe. */
function $tesorosGuardado() {
  return c && c.clasico && c.clasico.tesoros || {};
}

/* Cuántos ejemplares de una pieza tienes: en la mochila, en la caja fuerte, en el mostrador de tu tienda y enterrados
   en cápsulas del tiempo. */
function $tesorosEjemplares(id) {
  var clave = "acc:" + id, enVenta = c.tienda && c.tienda.stock && c.tienda.stock[clave];
  return (c.owned.indexOf(id) >= 0 ? 1 : 0) + ((c.cajaFuerte || {})[clave] | 0) + (enVenta && enVenta.n > 0 ? enVenta.n | 0 : 0) +
    ($tesorosGuardado().capsulas || []).filter(function (capsula) { return capsula.id === id; }).length;
}

/* La historia de una pieza en números: sus puntos, su grado y cuánto vale de más (en por ciento). Los puntos salen
   de su bitácora, con lo que vale cada cosa en $TESOROS_PUNTOS. */
function $tesorosHistoria(id) {
  var mio = $tesorosGuardado(), hoja = (mio.bitacora || {})[id], anejo = (mio.anejo || {})[id];
  var puntos = 0, grado = null;
  if (hoja) {
    puntos = $TESOROS_PUNTOS.viaje * (hoja.v | 0) + $TESOROS_PUNTOS.duelo * (hoja.g | 0) + $TESOROS_PUNTOS.dueno * Math.max(0, (hoja.u | 0) - 1) +
      $TESOROS_PUNTOS.hito * (((mio.ecos || {})[id] ? 1 : 0) + (hoja.s ? 1 : 0) + (anejo ? 1 : 0));
    grado = $TESOROS_GRADOS.filter(function (fila) { return puntos >= fila[0]; })[0] || null;
  }
  var porAnejo = anejo ? $TESOROS_ANEJO[anejo.d] | 0 : 0;
  return { puntos: puntos, grado: grado ? grado[2] : "", porHistoria: grado ? grado[1] : 0, porAnejo: porAnejo, masValor: (grado ? grado[1] : 0) + porAnejo };
}

/* El valor de una pieza con lo que ha vivido. El portal lo usa en tu tienda: el precio que propone y qué tan pronto
   se vende. Solo cambia el de los accesorios con marcas; todo lo demás vale lo de siempre. Las marcas son de un solo
   ejemplar: mientras tengas dos iguales no se sabe cuál es cuál, y los dos valen lo de catálogo. */
var $valorDeCatalogo = ft;
ft = function (clave) {
  var valor = $valorDeCatalogo(clave);
  if (clave.slice(0, 4) !== "acc:" || !c) return valor;
  var id = clave.slice(4), mas = $tesorosHistoria(id).masValor;
  return mas && $tesorosEjemplares(id) === 1 ? Math.round(valor * (100 + mas) / 10000) * 100 : valor;
};

/* Las marcas de una pieza (añejada, bitácora, descanso) son de ese ejemplar: se van con él cuando sale de tus manos. */
function $tesorosLimpia() {
  var mio = c && c.clasico && c.clasico.tesoros;
  if (!mio) return;
  ["anejo", "bitacora", "descanso"].forEach(function (parte) {
    for (var id in mio[parte]) $tesorosEjemplares(id) || delete mio[parte][id];
  });
}
/* Se limpia al leer la partida, que es cuando tu tienda vende: antes de que una compra traiga otro ejemplar. */
var $leeLaPartida = kt;
kt = function () {
  var leida = $leeLaPartida.apply(this, arguments);
  try { $tesorosLimpia(); } catch (error) { console.error(error); }
  return leida;
};

/* Lo que la maleta le dejó al Mitpet para cuando vuelva (lo llama el regreso de las expediciones): `animo` trae
   cuánto sube cada necesidad, por ejemplo { f: 20, e: 30 }. */
function $tesorosAlVolver(criatura, expedicion) {
  var animo = expedicion.animo;
  if (!criatura.needs || !animo) return;
  for (var necesidad in animo) {
    if (necesidad in criatura.needs) criatura.needs[necesidad] = Math.max(0, Math.min(100, (criatura.needs[necesidad] | 0) + (animo[necesidad] | 0)));
  }
}

/* Cobra un premio que se puede ganar todos los días en un juego de los tesoros (hoy, las victorias repetidas del
   Duelo). Son Mitopuntos de juego, así que entran al medidor del día como los de cualquier partida: se paga lo que
   quepa, y en un día de premio doble, el doble. Devuelve cuánto se pagó. El medidor no reparte aquí experiencia: cada juego de los tesoros da la suya. */
function $tesorosCobraDelDia(juego, premio) {
  var cuentas = $medidorCuentas({ tope: $topeDelDia(), experienciaPorPartida: 0, partidasConExperiencia: 0 });
  var cuenta = cuentas.cobra(cuentas.delDia(c.clasico.medidor, D()), juego, premio * $porDoble("juegos"));
  c.clasico.medidor = cuenta.hoy;
  c.coins += cuenta.pagado;
  return cuenta.pagado;
}

function $tesoros() {
  var CARPETA = "tesoros/", HOJA = CARPETA + "tesoros.css";
  var CATALOGO = "datos-obj.js";               // el paso «modulos» escribe aquí el nombre que tiene en el sitio
  /* Los módulos de cada página (base.js va siempre). Las que no están aquí solo piden algo si una pieza despierta
     en ese lugar o si toca contar el sueño de hoy. */
  var DE_LA_PAGINA = {
    expediciones: ["maleta"], criatura: ["suenos"], jardin: ["capsulas"],
    tesoros: ["maleta", "rivales", "duelo", "ecos", "resonancias", "cofre"],
    resonancias: ["ecos", "resonancias"], duelo: ["rivales", "duelo"], botellas: ["rivales", "ecos", "botellas"]
  };
  /* Donde no se interrumpe: los juegos llenan la pantalla y el Centro de mando es de trabajo. */
  var SIN_AVISOS = { juego: 1, aventura: 1, mando: 1, entrar: 1 };
  var pedidos = {};

  /* El lugar que se está viendo: el que vistió lugares.js («?en=…») o, si no hay, el edificio de esta página. */
  function lugar() {
    return z.documentElement.getAttribute("data-lugar") || _;
  }

  function pideGuion(direccion) {
    if (!pedidos[direccion]) {
      pedidos[direccion] = new Promise(function (listo, falla) {
        var guion = z.createElement("script");
        guion.src = direccion;
        guion.onload = function () { listo(); };
        guion.onerror = function () { delete pedidos[direccion]; falla(new Error("No se pudo cargar " + direccion)); };
        z.head.appendChild(guion);
      });
    }
    return pedidos[direccion];
  }

  /* La hoja de estilos: las páginas de los tesoros ya la traen; en las demás se pide antes de pintar nada. */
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

  function pideCatalogo() {
    return h.acc && Object.keys(h.acc).length ? Promise.resolve() : pideGuion(CATALOGO);
  }

  /* Pone al día los Mitopuntos y el nivel que se ven arriba. El portal vuelve a pintar su cabecera desde cero y
     cuenta con que la página se recargue: aquí se le devuelven el retrato, el reloj que ya andaba y el título del
     jugador, y se corrige la barra de hasta arriba, que el portal pinta una sola vez. */
  function ponLaCabecera() {
    var cabecera = p("#jugador"), titulo = p(".titulo-j", cabecera), barra = p('.enlaces a[href="banco.html"] b');
    var seQuedan = [".avatar", "#reloj"].map(function (cual) { return [cual, p(cual, cabecera)]; });
    qe();
    seQuedan.forEach(function (par) { p(par[0], cabecera).replaceWith(par[1]); });
    if (titulo) p(".quien small", cabecera).prepend(titulo, " · ");
    if (barra) barra.textContent = q(c.coins) + " MP";
  }

  /* La puerta: lo único del portal que ven los módulos de tesoros/. */
  function puerta() {
    return {
      cuenta: x, pagina: _, id: A, consulta: R, datos: h, tierras: $tt, lugar: lugar,
      /* «de la Caldera de Engranes», «al Centro de Mitopía»: el nombre de una tierra dentro de una frase. */
      enFrase: function (preposicion, tierra) { return MITOPIA_VOZ.lugar(preposicion, $tt[tierra]); },
      conArticulos: function (texto) { return MITOPIA_VOZ.conArticulos(texto); },
      partida: function () { return c; },
      guarda: function () { return Le(); },
      hoy: D, azar: X, escapa: b, numero: q, uno: p, todos: O,
      icono: function (id, lado) { return K("acc", id, lado); },
      /* Las tiendas que venden una pieza. Las legendarias no están siempre: llegan de una en una a la vitrina. */
      tiendasDe: function (id) {
        return $surtido.reglas.donde("acc", id).map(function (clave) {
          var tienda = $surtido.reglas.tienda(clave);
          return { nombre: tienda.nombre, tierra: $surtido.conArticulo(tienda.tierra), enlace: $surtido.reglas.direccion(clave), deVezEnCuando: $surtido.reglas.venta("acc", id) === "leyenda" };
        });
      },
      retrato: ne, pintaRetratos: ke,
      /* El índice de la criatura que se está viendo (la de «?i=…» o la activa). */
      criaturaVista: xe,
      /* Suma (o resta) Mitopuntos y pone al día la cabecera. */
      paga: function (mitopuntos) { c.coins = Math.max(0, c.coins + mitopuntos); ponLaCabecera(); },
      /* Paga un premio de todos los días por el medidor de los juegos: devuelve lo que cupo. */
      cobraDelDia: function (juego, premio) { var pagado = $tesorosCobraDelDia(juego, premio); ponLaCabecera(); return pagado; },
      /* Empieza una partida de un juego de los tesoros: se suma, sin decir de quién, a «Qué se usa de verdad». */
      empieza: function (juego) { if (window.MITOPIA_CONTEOS) window.MITOPIA_CONTEOS.cuenta("juego:" + juego); },
      avisa: se, dialogo: Te,
      tarjeta: function (icono, titulo, texto, premio) {
        window.MITOPIA_V236.avisa(icono, titulo, texto, premio || "");
        window.MITOPIA_V236.muestra();
      },
      experiencia: function (puntos) { var avisos = []; fe(puntos, avisos); ponLaCabecera(); return avisos; },
      diario: W,
      valor: function (id) { return ft("acc:" + id); },
      historia: $tesorosHistoria,
      ejemplares: $tesorosEjemplares,
      anejo: $TESOROS_ANEJO, grados: $TESOROS_GRADOS, puntosDeHistoria: $TESOROS_PUNTOS,
      pon: function (id) { return je(c, "acc:" + id); },
      quita: function (id) { return fa(c, "acc:" + id); },
      sumaVinculo: function (criatura, puntos) { var avisos = []; window.MITOPIA_V237.sumaVinculo(criatura, puntos, avisos); return avisos; },
      gustos: function (indice) { return window.MITOPIA_V237.gustos(indice); },
      /* Manda a una criatura de expedición con las reglas de siempre. Devuelve [aviso, 1 si no se pudo]. */
      saleDeExpedicion: function (indice, tierra, duracion) {
        return S.expedicion(new URLSearchParams({ i: indice, tierra: tierra, dur: duracion }), []);
      },
      /* Las filas de cada viaje: { paseo: [nombre, milisegundos, [MP mínimos, MP máximos], …], … }. */
      duraciones: function () { return window.MITOPIA_V237.duraciones; },
      /* Vuelve a pintar lo que el portal pinta en esta página, con sus retratos. */
      pinta: function () { M[_] && M[_](); ke(); },
      nube: function () { return window.MitopiaNube || null; },
      pideModulos: pideModulos
    };
  }

  /* Lo que esta página pide, por grupos: cada grupo se descarga por su cuenta, para que si uno falla sigan los demás. */
  function quePide() {
    var mio = $tesorosGuardado(), deLaPagina = DE_LA_PAGINA[_] || [], grupos = deLaPagina.length ? [deLaPagina] : [];
    var falta = function (nombre) { return deLaPagina.indexOf(nombre) < 0; };
    if (SIN_AVISOS[_]) return grupos;
    var hayPiezaNueva = (mio.cuenta | 0) !== c.owned.length, despiertaAqui = (mio.llamadas || []).indexOf(lugar()) >= 0;
    if (falta("resonancias") && (hayPiezaNueva || despiertaAqui)) grupos.push(["ecos", "resonancias"]);
    if (falta("suenos") && c.pets.length && mio.suenoContado !== D()) grupos.push(["suenos"]);
    return grupos;
  }

  /* Descarga y pone en marcha los módulos pedidos, una vez cada uno. Devuelve una promesa con lo que publican. */
  var enMarcha = null, publicado = {};
  function pideModulos(nombres) {
    var nuevos = nombres.filter(function (nombre) { return !(nombre in publicado); });
    var descargas = [pideHoja(), pideCatalogo(), pideGuion(CARPETA + "base.js")].concat(nuevos.map(function (nombre) {
      return pideGuion(CARPETA + nombre + ".js");
    }));
    var anterior = enMarcha ? enMarcha.catch(function () { /* lo que falló antes ya se avisó */ }) : null;
    enMarcha = Promise.all([anterior].concat(descargas)).then(function () {
      var tesoros = window.MITOPIA_TESOROS, entrada = puerta();
      publicado.base = publicado.base || tesoros.base(entrada);
      nuevos.forEach(function (nombre) {
        if (!(nombre in publicado)) publicado[nombre] = tesoros[nombre](entrada, publicado.base, publicado) || true;
      });
      tesoros.enMarcha = Object.keys(publicado);
      return publicado;
    });
    return enMarcha;
  }

  return {
    /* Pide lo de esta página. Devuelve una promesa que se cumple cuando todo lo pedido ya pintó (o no llegó). */
    empieza: function () {
      var grupos = x && c ? quePide() : [];
      return Promise.all(grupos.map(function (modulos) {
        return pideModulos(modulos).catch(function (error) {
          if (modulos === DE_LA_PAGINA[_] && !M[_]) $laPaginaFallo(error); else console.error(error);
        });
      }));
    }
  };
}

/* Empieza cuando el portal ya pintó lo suyo, y le avisa cuando los tesoros terminaron para que muestre la página. */
(function (empieza) { z.readyState === "loading" ? z.addEventListener("DOMContentLoaded", empieza) : empieza(); })(function () {
  try {
    $tesoros().empieza().then($tesorosAvisaQueYaPintaron);
  } catch (error) {
    console.error(error);
    $tesorosAvisaQueYaPintaron();
  }
});
