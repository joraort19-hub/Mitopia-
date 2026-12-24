/* Piezas que cambian de zona con su dibujo nuevo (la Lámpara medusa ahora es de pie y ya no cuelga del techo):
   al entrar al cuarto, la que estaba en una zona que ya no le toca pasa al primer lugar libre de la suya o,
   si no hay, queda guardada. Mientras tanto no se dibuja donde no va (también en los cuartos de otras personas).
   Fuente: herramientas/paquetes/recursos/muebles.cuarto.js */
function cabeEnLaZona(zonaDeLaPieza, zonaDelLugar) {
  return zonaDelLugar === zonaDeLaPieza || (zonaDeLaPieza === "repisa" && zonaDelLugar === "piso");
}
function reacomodaElCuarto() {
  if (!x || !c || !c.clasico) return;
  var cuarto = cu(), movidas = 0;
  MB243.forEach(function (mueble) {
    var lugar = LUG[cuarto[mueble[0]] - 1];
    if (!lugar || cabeEnLaZona(mueble[3], lugar[3])) return;
    cuarto[mueble[0]] = libre(mueble[3], 0, mueble[0]) + 1;   /* sin lugar libre queda en 0: guardada */
    movidas++;
  });
  if (movidas) Le();
}
