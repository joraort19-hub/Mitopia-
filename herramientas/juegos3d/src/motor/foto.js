// Mitopía · foto final: el cuadro que se acaba de dibujar, con una banda que dice el juego y los puntos.

const ANCHO = 960;
const BANDA = 96;
const FUENTE = 'Fredoka, system-ui, sans-serif';

/**
 * Arma la foto a partir del lienzo del juego. Hay que llamarla justo después de dibujar un cuadro:
 * más tarde el navegador ya limpió el lienzo.
 * @returns {Promise<string|null>} dirección de la imagen (blob:) o null si el navegador no la pudo crear
 */
export function tomaFoto(lienzo, { titulo, renglon }) {
  const alto = Math.round((ANCHO * lienzo.height) / Math.max(1, lienzo.width));
  const foto = document.createElement('canvas');
  foto.width = ANCHO;
  foto.height = alto;
  const g = foto.getContext('2d');
  try { g.drawImage(lienzo, 0, 0, ANCHO, alto); } catch (error) { return Promise.resolve(null); }

  const sombra = g.createLinearGradient(0, alto - BANDA * 1.6, 0, alto);
  sombra.addColorStop(0, 'rgba(58,36,82,0)');
  sombra.addColorStop(1, 'rgba(58,36,82,.82)');
  g.fillStyle = sombra;
  g.fillRect(0, alto - BANDA * 1.6, ANCHO, BANDA * 1.6);
  g.fillStyle = '#ffffff';
  g.textBaseline = 'alphabetic';
  g.font = '700 40px ' + FUENTE;
  g.fillText(titulo, 28, alto - 46);
  g.font = '600 26px ' + FUENTE;
  g.fillStyle = '#ffe9a8';
  g.fillText(renglon, 28, alto - 14);
  g.textAlign = 'right';
  g.fillStyle = '#ffffff';
  g.font = '700 30px ' + FUENTE;
  g.fillText('Mitopía', ANCHO - 28, alto - 18);

  return new Promise((resuelve) => {
    foto.toBlob((blob) => resuelve(blob ? URL.createObjectURL(blob) : null), 'image/jpeg', 0.88);
  });
}
