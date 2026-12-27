/* Lo que el portal anota con solo mirar una página: la última Aventura que abriste (aventura; la usa «Hoy en
   Mitopía») y hasta qué paso de la mudanza ya se festejó (festejo). Va todo junto en clasico.mirado porque no es
   avance: la nube lo deja fuera de la huella con la que compara partidas (huella() en en-linea.js), así que mirar
   páginas en un aparato nunca le gana a lo que se jugó en otro y todavía no subía. Viaja con la partida en la
   siguiente subida, y lo que se anote aquí debe poder perderse sin que nadie pierda nada.
   Fuente: herramientas/primera-pantalla/recursos/mirado.portal.js */
function $loMirado(partida) {
  return partida.clasico.mirado = partida.clasico.mirado || {};
}
