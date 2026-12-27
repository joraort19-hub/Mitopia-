/* El nombre de una tierra (o del mapa del mundo, «central») dentro de una frase, por su clave:
     $conLugar("Fama en", "caldera")   «Fama en la Caldera de Engranes»      $conLugar("de", "isla")   «del Centro de Mitopía»
   Fuente: herramientas/voz/recursos/lugares.portal.js */
function $conLugar(frase, tierra) {
  return MITOPIA_VOZ.lugar(frase, tierra === "central" ? "Mapa del mundo" : $tt[tierra] || tierra || "Mitopía");
}

/* «el mapa del mundo», «el mapa de la Caldera de Engranes» */
function $elMapaDe(tierra) { return "el mapa " + (tierra === "central" ? "del mundo" : $conLugar("de", tierra)); }
