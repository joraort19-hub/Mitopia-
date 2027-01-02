/* Lo que se ve donde todavía no hay nada: un dibujo que lo cuenta, una frase y por dónde seguir. No son fallas: esas
   van en MITOPIA_ESTADO (pref.js). */
const DIBUJOS = {
  nada: 'Una lupa y un listón con una lupita tachada',
  nido: 'Un nido mullido y vacío, con musgo y helechos',
  mochila: 'Una mochila abierta y vacía, de la que asoma una pluma',
  cerrada: 'Un letrero con una luna dormida y un candadito cuelga de su tejado',
};

export function vacioDibujado(cual, texto, abajo) {
  const imagen = `<img src="img/estados/${cual}.webp" width="320" height="240" alt="${DIBUJOS[cual]}" decoding="async">`;
  return `<div class="vacio vacio282"><picture><source type="image/avif" srcset="img/estados/${cual}.avif">${imagen}</picture><p>${texto}</p>${abajo || ''}</div>`;
}
