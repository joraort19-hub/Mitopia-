/* ¿La tabla tiene esa clave? Solo cuentan las suyas: «constructor» o «toString», que trae cualquier objeto, no. */
export function tieneLaClave(tabla, clave) {
  return Object.prototype.hasOwnProperty.call(tabla, clave);
}
