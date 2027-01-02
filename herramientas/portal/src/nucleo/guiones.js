/* Trae otro archivo del sitio cuando hace falta, una sola vez por página. */
const pedidos = {};

export function pideGuion(direccion) {
  if (!pedidos[direccion]) {
    pedidos[direccion] = new Promise((listo, falla) => {
      const guion = document.createElement('script');
      guion.src = direccion;
      guion.fetchPriority =
        'high'; /* si no, el navegador lo deja para después de las imágenes, y la página lo espera */
      guion.onload = () => {
        listo();
      };
      guion.onerror = () => {
        delete pedidos[direccion];
        guion.remove();
        falla(new Error(`No se pudo cargar ${direccion}`));
      };
      document.head.appendChild(guion);
    });
  }
  return pedidos[direccion];
}
