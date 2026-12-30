/* Los dibujos que JROV aprobó en el Centro de mando y todavía no vienen entre los archivos del sitio. Los trae y los pone
   pref.js (MITOPIA_DIBUJOS); aquí se pregunta por ellos cuando un lugar cambia de acomodo al estrenar dibujo. */

/** La dirección del dibujo nuevo que toma el lugar de un archivo del sitio, o '' si no hay. */
export function dibujoNuevo(archivo) {
  return window.MITOPIA_DIBUJOS?.de(archivo) || '';
}

/** ¿Se está mirando ese dibujo desde el Centro de mando, antes de aprobarlo? Entonces se ve aunque la partida no lo tenga. */
export function esLaMuestra(archivo) {
  return Boolean(window.MITOPIA_DIBUJOS?.esMuestra && dibujoNuevo(archivo));
}

/** Un dibujo suelto que acompaña a un texto; como el texto ya lo cuenta, no lleva descripción. Se ve de ``ancho`` × ``alto``. */
export function estampa(archivo, ancho, alto = ancho, clase = '') {
  return `<img${clase && ` class="${clase}"`} src="img/${archivo}.webp" width="${ancho}" height="${alto}" alt="" loading="lazy" decoding="async">`;
}

/** Una escena en dos anchos, 640 y 1280, para que cada pantalla baje la que le queda; ``sizes`` dice qué tan ancha se ve ahí. */
export function escena(archivo, sizes, alto = 360) {
  const tamanos = tipo => [640, 1280].map(ancho => `img/${archivo}-${ancho}.${tipo} ${ancho}w`).join(',');
  return `<picture><source type="image/avif" srcset="${tamanos('avif')}" sizes="${sizes}"><img src="img/${archivo}-640.webp" srcset="${tamanos('webp')}" sizes="${sizes}" width="640" height="${alto}" alt="" loading="lazy" decoding="async"></picture>`;
}
