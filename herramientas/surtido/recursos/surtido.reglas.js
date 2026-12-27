/* Qué hay hoy en cada tienda, cuántas piezas quedan, qué se puede comprar y dónde se vende cada cosa. Sin página.
   La tabla (MDAT.surtido) la arma herramientas/surtido: { giros: { giro: [tipo, nombre] }, tiendas: { clave: { nombre,
   tierra, tendero, pagina, forma, vende: { giro: "id id id" }, juego } } }. Tipos: com, acc, pin y pz (piezas del cuarto).
   De los accesorios, los de fuente «t:…» rotan cada día y los de fuente «z» son legendarios; los demás están siempre.
   `mundo`: { tabla, catalogo(), pieza(id), tierra(id), azar(semilla), dia(), turno(), bazarAbierto(), comprado(tienda, id) }. */
function $surtidoDe(mundo) {
  var PIEZAS = { com: 12, pin: 3, siempre: 4, rota: 3, leyenda: 1 };
  var SE_AGOTA = .12;                                  /* de cada cien veces, las que algo amanece agotado */
  var ROTAN = { parte: .6, maximo: 12, sinRotar: 3 };  /* con tres productos o menos, todos están siempre */
  var TESOROS_DE_LA_CARAVANA = 12;
  var tiendas = mundo.tabla.tiendas, giros = mundo.tabla.giros, vendedores = null, delDia = {};

  function tienda(clave) { return Object.prototype.hasOwnProperty.call(tiendas, clave) ? tiendas[clave] : null; }

  function fila(tipo, id) {
    return tipo === "pz" ? mundo.pieza(id) : (mundo.catalogo()[tipo] || {})[id] || null;
  }

  function nombreDe(tipo, id) { return fila(tipo, id)[tipo === "pz" ? 1 : 0]; }

  /* 0: no se vende, o ya no existe (una página vieja puede seguir nombrándolo). */
  function precio(tipo, id) { return (fila(tipo, id) || [])[{ com: 5, acc: 2, pin: 1, pz: 2 }[tipo]] || 0; }

  /* Cómo se vende un producto: «siempre», «rota», «leyenda» o «premio» (no se vende: se gana). */
  function venta(tipo, id) {
    var cual = fila(tipo, id);
    if (precio(tipo, id) <= 0 || tipo === "acc" && cual[5]) return "premio";
    if (tipo !== "acc") return "siempre";
    return cual[6] === "z" ? "leyenda" : String(cual[6]).indexOf("t:") === 0 ? "rota" : "siempre";
  }

  function idsDe(clave, giro) { return tiendas[clave].vende[giro].split(" "); }

  /* Las tiendas que venden cada producto. Se arma una vez, la primera que alguien pregunta. */
  function donde(tipo, id) {
    if (!vendedores) {
      vendedores = {};
      Object.keys(tiendas).forEach(function (clave) {
        Object.keys(tiendas[clave].vende).forEach(function (giro) {
          idsDe(clave, giro).forEach(function (cual) {
            var producto = giros[giro][0] + ":" + cual;
            (vendedores[producto] = vendedores[producto] || []).push(clave);
          });
        });
      });
    }
    return (vendedores[tipo + ":" + id] || []).slice();
  }

  /* `cuantos` de `ids`, al azar con esa semilla y en el orden en que venían. */
  function escoge(ids, cuantos, semilla) {
    var quedan = ids.slice(), azar = mundo.azar(semilla), salen = {};
    for (var n = 0; n < cuantos && quedan.length; n++) salen[quedan.splice(Math.floor(azar() * quedan.length), 1)[0]] = 1;
    return ids.filter(function (id) { return salen[id]; });
  }

  /* Lo que hay hoy: { cerrado, giros: [{ giro, nombre, tipo, ids }], leyenda: [ids], otroDia: [ids que hoy no llegaron] }.
     Se calcula una vez por tienda y día. */
  function hoy(clave) {
    var esLaCaravana = !!tiendas[clave].caravana, llave = clave + "|" + mundo.dia();
    if (esLaCaravana && !mundo.bazarAbierto()) return { cerrado: true, giros: [], leyenda: [], otroDia: [] };
    if (delDia[llave]) return delDia[llave];
    var rotan = [], leyendas = [], enElEstante = [], faltan = false;
    Object.keys(tiendas[clave].vende).forEach(function (giro) {
      var tipo = giros[giro][0], quedan = [];
      idsDe(clave, giro).forEach(function (id) {
        if (!fila(tipo, id)) { faltan = true; return; }
        var como = venta(tipo, id);
        if (como === "leyenda") leyendas.push(id);
        else if (como !== "premio") { quedan.push(id); como === "rota" && rotan.push(id); }
      });
      if (quedan.length) enElEstante.push({ giro: giro, nombre: giros[giro][1], tipo: tipo, ids: quedan });
    });
    var cuantos = rotan.length <= ROTAN.sinRotar ? rotan.length : Math.min(ROTAN.maximo, Math.ceil(rotan.length * ROTAN.parte));
    var llegaron = escoge(rotan, cuantos, "surtido" + llave);
    var otroDia = rotan.filter(function (id) { return llegaron.indexOf(id) < 0; });
    enElEstante.forEach(function (estante) {
      if (estante.tipo === "acc") estante.ids = estante.ids.filter(function (id) { return otroDia.indexOf(id) < 0; });
    });
    var surtido = {
      cerrado: false,
      giros: enElEstante.filter(function (estante) { return estante.ids.length; }),
      leyenda: escoge(leyendas, esLaCaravana ? TESOROS_DE_LA_CARAVANA : 1, "vitrina" + llave),
      otroDia: otroDia
    };
    if (!faltan) delDia[llave] = surtido;              /* sin los accesorios (se descargan aparte) aún no está completo */
    return surtido;
  }

  function estaHoy(clave, tipo, id) {
    var surtido = hoy(clave);
    return tipo === "acc" && surtido.leyenda.indexOf(id) >= 0 ||
      surtido.giros.some(function (estante) { return estante.tipo === tipo && estante.ids.indexOf(id) >= 0; });
  }

  /* Piezas que le quedan a la tienda hasta el próximo reabastecimiento. La legendaria del día nunca amanece agotada. */
  function piezas(clave, tipo, id) {
    if (!fila(tipo, id)) return 0;
    var semilla = clave + "|" + id + "|" + mundo.turno(), como = venta(tipo, id), tope = PIEZAS[tipo] || PIEZAS[como];
    var llegan = como !== "leyenda" && mundo.azar(semilla)() < SE_AGOTA ? 0 : 1 + Math.floor(mundo.azar(semilla + "b")() * tope);
    return Math.max(0, llegan - mundo.comprado(clave, id));
  }

  function conTierra(clave) { return tiendas[clave].nombre + " (" + mundo.tierra(tiendas[clave].tierra) + ")"; }

  /* "" si esa tienda lo vende ahora; si no, por qué no y dónde está. */
  function impide(clave, tipo, id) {
    if (!fila(tipo, id)) return "Ese objeto no está a la venta.";
    var nombre = nombreDe(tipo, id), venden = donde(tipo, id);
    if (tipo === "acc" && venta(tipo, id) === "premio") return nombre + " es un premio especial: no se vende. Sale en la Rueda de la suerte, en los cofres y en el Gran Tablero.";
    if (!venden.length) return nombre + " no está a la venta.";
    if (venden.indexOf(clave) < 0) return nombre + " no se vende aquí: búscalo en " + venden.map(conTierra).join(" o en ") + ".";
    if (hoy(clave).cerrado) return "La caravana de Kiko no está hoy. Vuelve un día de Bazar.";
    return estaHoy(clave, tipo, id) ? "" : nombre + " hoy no llegó a " + tiendas[clave].nombre + ". El surtido cambia cada día.";
  }

  /* La dirección que abre una tienda. Las del Centro son su página; las demás se piden por su clave. */
  function direccion(clave) {
    var pagina = tiendas[clave].pagina;
    return pagina === clave + ".html" ? pagina : pagina + "?en=" + clave;
  }

  function puestoDe(tierra) {
    return Object.keys(tiendas).filter(function (clave) { return tiendas[clave].puesto && tiendas[clave].tierra === tierra; })[0] || "";
  }

  return {
    claves: function () { return Object.keys(tiendas); }, tienda: tienda, puestoDe: puestoDe, direccion: direccion, conTierra: conTierra,
    hoy: hoy, estaHoy: estaHoy, piezas: piezas, impide: impide, donde: donde, precio: precio, venta: venta, nombreDe: nombreDe
  };
}
