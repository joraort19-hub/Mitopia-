/* Lo que se ve donde todavía no hay nada: un dibujo que lo cuenta, una frase y por dónde seguir. No son fallas: esas
   van en MITOPIA_ESTADO (pref.js). */
const DIBUJOS = {
  nada: 'Una criatura con cuernitos busca con una lupa',
  nido: 'Un nido con tres huevos que brillan',
  mochila: 'Una mochila abierta y vacía, de la que sale una mariposa',
  cerrada: 'Una tienda con las ventanas cerradas, un candado en la puerta y su farol dormido',
};

export function vacioDibujado(cual, texto, abajo) {
  return `<div class="vacio vacio282"><img src="img/estados/${cual}.webp" width="320" height="240" alt="${DIBUJOS[cual]}" decoding="async"><p>${texto}</p>${abajo || ''}</div>`;
}
