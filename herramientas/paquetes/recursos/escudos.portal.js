/* Escudos de las tierras (ilustraciones de JROV en img/escudos/).
   $escudo(tierra, lado) devuelve la imagen del escudo lista para ir dentro de una cadena de HTML; «lado» es su
   tamaño en pantalla, en px. Una tierra sin escudo no pinta nada, así que se puede llamar con datos que llegan de fuera.
   Fuente: herramientas/paquetes/recursos/escudos.portal.js */
function $escudo(tierra, lado) {
  var CON_ESCUDO = /*TIERRAS*/;
  if (CON_ESCUDO.indexOf(tierra) < 0) return "";
  var base = "img/escudos/esc-" + tierra + "-";
  return '<img class="escudo" src="' + base + '64.webp"'
    + ' srcset="' + base + '64.webp 64w, ' + base + '128.webp 128w, ' + base + '256.webp 256w" sizes="' + lado + 'px"'
    + ' width="' + lado + '" height="' + lado + '" alt="" loading="lazy" decoding="async">';
}
