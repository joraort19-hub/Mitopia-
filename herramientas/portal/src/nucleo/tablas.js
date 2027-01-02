/* ¿La tabla tiene esa clave? Solo cuentan las suyas: «constructor» o «toString», que trae cualquier objeto, no. */
export function tieneLaClave(tabla, clave) {
  return Object.prototype.hasOwnProperty.call(tabla, clave);
}

/* ¿Ese texto nombra algo que trae cualquier objeto («__proto__», «constructor»)? Nada de Mitopía se llama así: usado como clave
   leería lo que no es un dato, o lo cambiaría para todos los objetos. También cuenta con su tipo delante («acc:constructor»). */
export function esDeCualquierObjeto(texto) {
  return String(texto)
    .split(':')
    .some(parte => parte in Object.prototype);
}
