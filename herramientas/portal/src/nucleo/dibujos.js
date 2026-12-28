/* Los dibujos que JROV aprobó en el Centro de mando y todavía no vienen entre los archivos del sitio. Los trae y los pone
   pref.js (MITOPIA_DIBUJOS); aquí se pregunta por ellos cuando un lugar cambia de acomodo al estrenar dibujo. */

/** La dirección del dibujo nuevo que toma el lugar de un archivo del sitio, o '' si no hay. */
export function dibujoNuevo(archivo) {
  return window.MITOPIA_DIBUJOS?.de(archivo) || '';
}
