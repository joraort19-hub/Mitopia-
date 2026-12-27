/* La puerta de la Biblia de Mitopía: lo que el portal le presta a biblia.js para pintar sus fichas (qué es cada cosa, ahí). */
M.biblia = function () {
  var ficheros = window.MITOPIA_BIBLIA, tesoros = window.MITOPIA_TESOROS, reglas = $surtido.reglas, piezas = {};
  if (!ficheros || !tesoros.maleta || !tesoros.duelo) return;
  MB243.forEach(function (fila) { piezas[fila[0]] = fila; });
  var deAutorHoy = window.MITOPIA_V243.autor();

  function esDeAutor(tipo, id) { return tipo === "pz" && piezas[id][5] === "au"; }

  function rareza(tipo, id) {
    var pedazo = tipo === "com" ? Ja(id) : null;
    if (pedazo) return { nombre: $e[pedazo.tier], clase: "rz" + pedazo.tier };
    var nombre = tipo === "acc" ? h.acc[id][3] : tipo === "pz" ? RZ244[id] : window.MITOPIA_V245.esp[id] ? "Ultra legendario" : "";
    return nombre ? { nombre: nombre, clase: "rz" + Ga(nombre) } : null;
  }

  ficheros.pinta({
    consulta: R, escapa: b, numero: q, uno: p, datos: h, piezas: piezas, tiendas: reglas, rareza: rareza, escudo: $escudo,
    /* Las piezas de autor rotan aparte: la Mueblería enseña seis al día. */
    estaHoy: function (tienda, tipo, id) { return reglas.estaHoy(tienda, tipo, id) && (!esDeAutor(tipo, id) || deAutorHoy.indexOf(id) >= 0); },
    dibujo: function (tipo, id, lado) {
      return tipo === "pz" ? '<img src="img/objetos/arte/' + id + '.webp" width="' + lado + '" height="' + lado + '" alt="" loading="lazy" decoding="async">' : K(tipo, id, lado);
    },
    frase: function (tipo, id) { return tipo === "pz" ? "" : lr(tipo, id, h[tipo][id]); },
    platillo: function (id) { var pedazo = Ja(id); return pedazo && { clave: pedazo.plato, nombre: h.platos[pedazo.plato][0] }; },
    esEspecial: function (id) { return !!window.MITOPIA_V245.esp[id]; },
    tesoros: { base: tesoros.base({ datos: h, tierras: h.tierras }), maleta: tesoros.maleta.reglas, duelo: tesoros.duelo.reglas }
  });
};
