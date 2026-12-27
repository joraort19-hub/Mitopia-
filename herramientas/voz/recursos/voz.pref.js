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
