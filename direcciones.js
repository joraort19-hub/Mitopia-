/* Las direcciones que cambiaron. Una página que ahora es una hoja de otra, o que ya no está, se sigue abriendo desde donde
   la hayan guardado: un marcador, un aviso de antes o una noticia vieja.

   self.MITOPIA_MUDADA(direccion)  la dirección de hoy de una de antes, con lo que pedía; vacía si no cambió.

   La usan el trabajador sin conexión (sw.js, que contesta sin bajar nada) y 404.html, que es donde cae quien todavía no lo
   tiene. Desde 404.html solo pasa lo que dice qué se quiere ver: una acción escrita en un enlace de fuera no se hace.
   La tabla sale de herramientas/hojas/datos (paso «direcciones»). Fuente: herramientas/hojas/recursos/direcciones.js */
(function (yo) {
  "use strict";
  var MUDADAS = {
    "adviento.html": "diarias.html?hoja=adviento",
    "anillos.html": "cuaderno.html?hoja=anillos",
    "avatares.html": "album.html?hoja=avatares",
    "aventura-aurora.html": "aventura.html?hoja=aurora",
    "aventura-caldera.html": "aventura.html?hoja=caldera",
    "aventura-cempasuchil.html": "aventura.html?hoja=cempasuchil",
    "aventura-coralina.html": "aventura.html?hoja=coralina",
    "aventura-draco.html": "aventura.html?hoja=draco",
    "aventura-dulce.html": "aventura.html?hoja=dulce",
    "aventura-heroes.html": "aventura.html?hoja=heroes",
    "aventura-isla.html": "aventura.html?hoja=isla",
    "aventura-oasis.html": "aventura.html?hoja=oasis",
    "bazar.html": "tiendas.html?hoja=bazar",
    "biblia.html": "codice.html",
    "botellas.html": "tesoros.html?hoja=botellas",
    "botiquin.html": "pociones.html?hoja=botiquin",
    "boutique-espalda-1.html": "tiendas.html?hoja=boutique",
    "boutique-espalda-2.html": "tiendas.html?hoja=boutique",
    "boutique-espalda-3.html": "tiendas.html?hoja=boutique",
    "boutique-espalda-4.html": "tiendas.html?hoja=boutique",
    "boutique-mano-1.html": "tiendas.html?hoja=boutique",
    "boutique-mano-2.html": "tiendas.html?hoja=boutique",
    "boutique-varios-1.html": "tiendas.html?hoja=boutique",
    "boutique.html": "tiendas.html?hoja=boutique",
    "caja-fuerte.html": "banco.html?hoja=caja-fuerte",
    "calculadora.html": "banco.html",
    "calendario.html": "mundo.html?hoja=calendario",
    "campeones.html": "copa.html?hoja=campeones",
    "carta.html": "acerca.html?hoja=carta",
    "casa.html": "plaza.html?hoja=jugadores",
    "clubes.html": "plaza.html?hoja=clubes",
    "coleccion.html": "album.html?hoja=coleccion",
    "colorear.html": "foto.html?hoja=colorear",
    "consulta.html": "pociones.html?hoja=consulta",
    "cuarto.html": "tesoros.html",
    "curiosidades.html": "tiendas.html?hoja=curiosidades",
    "encargos.html": "diarias.html?hoja=encargos",
    "estadio.html": "copa.html?hoja=estadio",
    "estelar.html": "copa.html?hoja=estelar",
    "estilo.html": "acerca.html?hoja=estilo",
    "familia.html": "ajustes.html?hoja=familia",
    "familias.html": "ayuda.html?hoja=familias",
    "farmacia.html": "tiendas.html?hoja=farmacia",
    "flota.html": "expediciones.html?hoja=flota",
    "fondos.html": "foto.html?hoja=fondos",
    "galeria.html": "album.html?hoja=galeria",
    "gelatina.html": "comedor.html?hoja=gelatina",
    "guia.html": "ayuda.html?hoja=guia",
    "hallazgos.html": "cuaderno.html?hoja=hallazgos",
    "instalar.html": "ajustes.html?hoja=instalar",
    "juego-ascenso.html": "juego.html?hoja=ascenso",
    "juego-asteroides.html": "juego.html?hoja=asteroides",
    "juego-calaveritas.html": "juego.html?hoja=calaveritas",
    "juego-coco.html": "juego.html?hoja=coco",
    "juego-coro.html": "juego.html?hoja=coro",
    "juego-dunas.html": "juego.html?hoja=dunas",
    "juego-escalada.html": "juego.html?hoja=escalada",
    "juego-espiritus.html": "juego.html?hoja=espiritus",
    "juego-fantasmas.html": "juego.html?hoja=fantasmas",
    "juego-guardianes.html": "juego.html?hoja=guardianes",
    "juego-juguetes.html": "juego.html?hoja=juguetes",
    "juego-lava.html": "juego.html?hoja=lava",
    "juego-luciernagas.html": "juego.html?hoja=luciernagas",
    "juego-memoplaza.html": "juego.html?hoja=memoplaza",
    "juego-memorama.html": "juego.html?hoja=memorama",
    "juego-meteoritos.html": "juego.html?hoja=meteoritos",
    "juego-nado.html": "juego.html?hoja=nado",
    "juego-patinaje.html": "juego.html?hoja=patinaje",
    "juego-pelota.html": "juego.html?hoja=pelota",
    "juego-petalos.html": "juego.html?hoja=petalos",
    "juego-rebotecoco.html": "juego.html?hoja=rebotecoco",
    "juego-rebotelago.html": "juego.html?hoja=rebotelago",
    "juego-ritmo.html": "juego.html?hoja=ritmo",
    "juego-saltos.html": "juego.html?hoja=saltos",
    "juego-tablero.html": "juego.html?hoja=tablero",
    "juego-torre.html": "juego.html?hoja=torre",
    "juego-trineo.html": "juego.html?hoja=trineo",
    "juego-vagoneta.html": "juego.html?hoja=vagoneta",
    "juego-vuelohada.html": "juego.html?hoja=vuelohada",
    "jugadores.html": "plaza.html?hoja=jugadores",
    "logros.html": "album.html?hoja=logros",
    "los-diez.html": "copa.html?hoja=los-diez",
    "mercado-2.html": "tiendas.html?hoja=mercado",
    "mercado-3.html": "tiendas.html?hoja=mercado",
    "mercado.html": "tiendas.html?hoja=mercado",
    "mirador.html": "arbol.html?hoja=mirador",
    "misiones.html": "diarias.html?hoja=misiones",
    "misterio.html": "cuaderno.html?hoja=misterio",
    "novedades.html": "noticias.html?hoja=novedades",
    "omelette.html": "comedor.html?hoja=omelette",
    "orquesta.html": "tesoros.html?hoja=orquesta",
    "pan.html": "comedor.html?hoja=pan",
    "pasaporte.html": "album.html?hoja=pasaporte",
    "pastel.html": "tiendas.html?hoja=pastel",
    "pinata.html": "diarias.html?hoja=pinata",
    "pinceles.html": "tiendas.html?hoja=pinceles",
    "pocionario.html": "album.html?hoja=pocionario",
    "prestamos.html": "tesoros.html?hoja=prestamos",
    "reabastecimiento.html": "tiendas.html?hoja=mercado",
    "regalo.html": "diarias.html?hoja=regalo",
    "reglamento.html": "ayuda.html?hoja=reglamento",
    "resonancias.html": "album.html?hoja=resonancias",
    "sabores.html": "album.html?hoja=sabores",
    "secretos.html": "cuaderno.html?hoja=secretos",
    "sopa.html": "comedor.html?hoja=sopa",
    "tienda-almacen.html": "tienda.html?hoja=almacen",
    "tienda-caja.html": "tienda.html?hoja=caja",
    "tienda-editar.html": "tienda.html?hoja=editar",
    "tienda-existencias.html": "tienda.html?hoja=existencias",
    "tienda-ventas.html": "tienda.html?hoja=ventas",
    "torneo.html": "records.html?hoja=torneo",
    "trenza.html": "cuaderno.html?hoja=trenza",
    "trueques.html": "plaza.html?hoja=trueques",
    "vecinos.html": "plaza.html?hoja=jugadores",
    "visitas.html": "plaza.html"
  };
  var SE_VE = ["i", "r", "p", "u", "ver", "q", "en", "j", "tierra", "poc", "rival"];

  yo.MITOPIA_MUDADA = function (direccion, soloLoQueSeVe) {
    var antes = new URL(direccion), archivo = antes.pathname.split("/").pop();
    if (!Object.prototype.hasOwnProperty.call(MUDADAS, archivo)) return "";
    var hoy = new URL(MUDADAS[archivo], antes);
    antes.searchParams.forEach(function (valor, clave) {
      if (!soloLoQueSeVe || SE_VE.indexOf(clave) >= 0) hoy.searchParams.append(clave, valor);
    });
    hoy.hash = antes.hash || hoy.hash;
    return hoy.href;
  };

  if (yo.document && document.currentScript.hasAttribute("data-lleva")) {
    var va = yo.MITOPIA_MUDADA(location.href, true);
    if (va) location.replace(va);
  }
})(self);
