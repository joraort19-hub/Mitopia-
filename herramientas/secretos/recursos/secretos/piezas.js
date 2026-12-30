// Mitopía · secretos de los interiores: los dibujos que comparten el mirador, el álbum y la repisa de los tesoros.

const ANCHOS = { avif: { edificio: [640, 1280, 1920, 2720], lugar: [640, 1280, 1920, 2688] }, webp: { edificio: [640, 1280, 1920, 2720], lugar: [640, 1280, 1920] } };

/** La ilustración completa de un lugar, en el tamaño que haga falta. `escena` es el nombre de su archivo. */
export function laEscena(escena, descripcion, medida) {
  const clase = escena.startsWith('int-') ? 'lugar' : 'edificio';
  const fuentes = ['avif', 'webp'].map((tipo) => `<source type="image/${tipo}" sizes="${medida}" srcset="${ANCHOS[tipo][clase].map((ancho) => `img/interiores/${escena}-${ancho}.${tipo} ${ancho}w`).join(', ')}">`);
  return `<picture>${fuentes.join('')}<img src="img/interiores/${escena}-1280.webp" width="1280" height="720" alt="${descripcion}" draggable="false"></picture>`;
}

/** El recuerdo de un lugar: un medallón recortado de su propia ilustración. */
export function elMedallon(clave, lado, clase = '') {
  return `<img class="sc-medallon ${clase}" src="img/secretos/${clave}.webp" width="${lado}" height="${lado}" alt="" loading="lazy" decoding="async">`;
}

/** El tesoro de una tierra. Sin ganar se ve solo su silueta. */
export function elTesoro(tierra, lado, ganado = true) {
  return `<img class="sc-tesoro${ganado ? '' : ' sc-silueta'}" src="img/secretos/tesoro-${tierra}.webp" width="${lado}" height="${lado}" alt="" loading="lazy" decoding="async">`;
}

/** El escudo de una tierra. */
export function elEscudo(tierra, lado = 28) {
  return `<img src="img/escudos/esc-${tierra}-64.webp" width="${lado}" height="${lado}" alt="">`;
}

/** Un icono de la interfaz del portal (los de la clase «ic»). */
export function ic(nombre) {
  return `<i class="ic ic-${nombre}" aria-hidden="true"></i>`;
}
