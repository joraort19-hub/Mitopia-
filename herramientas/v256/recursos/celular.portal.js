/* Celular (v25.6). Fuente: herramientas/v256/recursos/celular.portal.js */
/* La barra «Ir a» se desliza de lado en pantallas angostas: si la página actual queda fuera de la vista,
   la tira se recorre para dejarla al centro. */
function $centraIrA(tira) {
  var MARGEN_DEL_DESVANECIDO = 28;            /* px del borde derecho donde la tira se desvanece */
  var actual = tira && tira.querySelector('[aria-current="page"]');
  if (!actual || actual.offsetLeft + actual.offsetWidth <= tira.clientWidth - MARGEN_DEL_DESVANECIDO) return;
  tira.scrollLeft = actual.offsetLeft - (tira.clientWidth - actual.offsetWidth) / 2;
}
$centraIrA(p(".ir-a"));
