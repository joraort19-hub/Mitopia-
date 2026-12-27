// Mitopía · paisaje sonoro: el tema de cada tierra, escrito como se escribe una canción.
//
// Un tema dura ocho compases y se repite. De cada uno se dice:
//   tonica    la nota en la que descansa, en hercios, a la altura donde canta la melodía
//   modo      la escala (ver MODOS): es lo que más cambia el carácter de una tierra
//   pulso     negras por minuto
//   compas    negras por compás: 4, o 3 si la tierra baila vals
//   acordes   el grado del acorde de cada compás (1 = el de la tónica)
//   melodia   ocho compases; cada compás trae una ficha por corchea, separadas por espacios:
//               1 a 7   un grado de la escala          '   una octava arriba (1')
//               -       la nota anterior sigue sonando  ,   una octava abajo  (5,)
//               .       silencio
//   voz       el instrumento que canta la melodía (ver VOCES en partitura.js)
//   colchon   qué notas del acorde sostiene el fondo: 'triada' o 'quinta' (más hueco, más antiguo)
//   ritmo     un compás de percusión, una ficha por corchea (x suena, . calla):
//               grave    el tambor que marca        palma    el golpe seco
//               agudo    la sonaja                  rasgueo  el acorde tocado corto
//
// Regla de la casa, que cuida una prueba: en el primer tiempo de cada compás (y en el tercero, si el compás es de
// cuatro) la melodía pisa una nota del acorde. Así una melodía escrita sin oírla no desafina contra su fondo.

/** Los modos: a cuántos semitonos de la tónica queda cada uno de sus siete grados. */
export const MODOS = Object.freeze({
  mayor: [0, 2, 4, 5, 7, 9, 11],
  lidio: [0, 2, 4, 6, 7, 9, 11],
  menor: [0, 2, 3, 5, 7, 8, 10],
  dorico: [0, 2, 3, 5, 7, 9, 10],
  armonico: [0, 2, 3, 5, 7, 8, 11],
  arabe: [0, 1, 4, 5, 7, 8, 10],
});

const TONICA = Object.freeze({ si: 246.94, do: 261.63, re: 293.66, miBemol: 311.13, mi: 329.63, fa: 349.23, sol: 392.0, la: 440.0, siBemol: 466.16 });

export const TEMAS = Object.freeze({
  // El mapa del mundo: ancho y tranquilo, para mirar a dónde ir.
  central: {
    nombre: 'Mapa del mundo', tonica: TONICA.siBemol / 2, modo: 'mayor', pulso: 84, compas: 4,
    acordes: [1, 6, 4, 5, 1, 3, 4, 5], voz: 'flauta', colchon: 'triada',
    melodia: [
      "5 - - 3 1 - 3 5", "6 - - 3 1 - 3 6", "1' - - 6 4 - 6 1'", "7 - - 5 2 - - .",
      "3 - 5 - 1' - - 5", "7 - 5 - 3 - - 5", "6 - 4 - 1 - 4 6", "5 - - - 2 - - .",
    ],
    ritmo: { grave: 'x.......', agudo: '....x...' },
  },

  // La Isla del Gran Árbol: casa. Una flauta de campo sobre hojas.
  isla: {
    nombre: 'Isla del Gran Árbol', tonica: TONICA.do, modo: 'mayor', pulso: 92, compas: 4,
    acordes: [1, 5, 6, 4, 1, 5, 4, 5], voz: 'flauta', colchon: 'triada',
    melodia: [
      "3 - 5 6 5 - 3 -", "2 - 3 2 5, - - .", "1 - 3 5 6 - 5 3", "4 - 3 1 6, - - .",
      "3 - 5 6 1' - 5 -", "7 - 6 5 2 - 3 2", "1 - 4 5 6 - 1' 6", "5 - 2 3 2 - - .",
    ],
    ritmo: { grave: 'x...x...', agudo: '..x...x.' },
  },

  // Aldea Aurora: campanas despacio sobre la nieve.
  aurora: {
    nombre: 'Aldea Aurora', tonica: TONICA.re, modo: 'mayor', pulso: 80, compas: 4,
    acordes: [1, 4, 1, 5, 6, 4, 5, 1], voz: 'campana', colchon: 'triada',
    melodia: [
      "5 - - 3 1 - - -", "6 - - 4 1 - - -", "5 - 3 - 1' - 5 -", "2' - 7 - 5 - - .",
      "1' - - 6 3 - - -", "4 - 6 - 1' - 6 -", "7 - 5 - 2 - 5 -", "3 - 1 - - - . .",
    ],
    ritmo: { grave: 'x.......', agudo: '..x.x.x.' },
  },

  // Caldera de Engranes: una máquina que no se detiene.
  caldera: {
    nombre: 'Caldera de Engranes', tonica: TONICA.mi, modo: 'dorico', pulso: 112, compas: 4,
    acordes: [1, 7, 1, 4, 1, 7, 4, 1], voz: 'metal', colchon: 'quinta',
    melodia: [
      "1 . 1 3 5 . 3 .", "7, . 7, 2 4 . 2 .", "1 . 3 5 1' . 5 3", "4 . 6 4 1 - - .",
      "5 . 5 3 1 . 3 .", "4 . 4 2 7, . 2 .", "6 . 4 6 1' . 6 4", "5 - 3 - 1 - . .",
    ],
    ritmo: { grave: 'x..x..x.', palma: '....x...', agudo: 'x.xxx.xx' },
  },

  // Ciudad Coralina: un arpa que sube y baja como el agua.
  coralina: {
    nombre: 'Ciudad Coralina', tonica: TONICA.fa, modo: 'lidio', pulso: 76, compas: 4,
    acordes: [1, 2, 1, 2, 6, 5, 2, 1], voz: 'arpa', colchon: 'triada',
    melodia: [
      "1 3 5 3 1' 5 3 5", "2 4 6 4 2' 6 4 6", "3 5 1' 5 3' - 1' -", "2' - 6 - 4 - 2 -",
      "6, 1 3 1 6 3 1 3", "5, 7, 2 7, 5 2 7, 2", "4 6 2' 6 4 - 6 -", "5 - 3 - 1 - - -",
    ],
    ritmo: { grave: 'x.......', agudo: '..x...x.' },
  },

  // Pueblo Cempasúchil: un vals de guitarra para la ofrenda.
  cempasuchil: {
    nombre: 'Pueblo Cempasúchil', tonica: TONICA.la, modo: 'armonico', pulso: 132, compas: 3,
    acordes: [1, 1, 5, 5, 4, 5, 1, 1], voz: 'guitarra', colchon: 'triada',
    melodia: [
      "5 - 3 4 5 -", "1' - 7 1' 5 -", "7 - 5 7 2' -", "7 - - - 5 -",
      "6 - 4 6 1' -", "7 - 2' 7 5 -", "3 - 5 3 1 -", "1 - - - . .",
    ],
    ritmo: { grave: 'x.....', rasgueo: '..x.x.' },
  },

  // Isla Draco: un castillo viejo, con su nota grave que nunca se va.
  draco: {
    nombre: 'Isla Draco', tonica: TONICA.si, modo: 'menor', pulso: 72, compas: 4,
    acordes: [1, 6, 7, 1, 1, 4, 7, 1], voz: 'organo', colchon: 'quinta',
    melodia: [
      "1 - - 2 3 - 5 -", "6 - - 5 3 - 1 -", "2 - - 3 4 - 2 -", "1 - - - 5, - - -",
      "5 - - 4 3 - 1 -", "4 - - 5 6 - 1' -", "7 - - 6 4 - 2 -", "1 - - - . . . .",
    ],
    ritmo: { grave: 'x.....x.', agudo: '....x...' },
  },

  // Villa Dulce: una cajita de música que brinca.
  dulce: {
    nombre: 'Villa Dulce', tonica: TONICA.sol, modo: 'mayor', pulso: 116, compas: 4,
    acordes: [1, 4, 5, 1, 1, 6, 4, 5], voz: 'cajita', colchon: 'triada',
    melodia: [
      "1 3 5 3 1' . 5 .", "6 4 6 1' 6 . 4 .", "7 5 7 2' 7 . 5 .", "1' . 5 . 3 - . .",
      "3 5 1' 5 3 . 1 .", "1 3 6 3 1 . 6, .", "4 6 1' 6 4 . 6 .", "5 . 7 . 2' - . .",
    ],
    ritmo: { grave: 'x...x...', palma: '..x...x.', agudo: '.x.x.x.x' },
  },

  // Ciudad de los Héroes: una marcha con su llamada de trompeta.
  heroes: {
    nombre: 'Ciudad de los Héroes', tonica: TONICA.miBemol, modo: 'mayor', pulso: 108, compas: 4,
    acordes: [1, 4, 1, 5, 1, 4, 5, 1], voz: 'trompeta', colchon: 'triada',
    melodia: [
      "1 . 1 1 3 - 5 -", "6 . 6 6 4 - 1' -", "5 . 5 5 3 - 1 -", "2 . 2 3 2 - - .",
      "1 . 3 5 1' - 5 -", "1' . 6 4 6 - 4 -", "7 . 5 7 2' - 7 -", "1' - - 5 1' - . .",
    ],
    ritmo: { grave: 'x...x...', palma: '..x...xx' },
  },

  // Oasis Espejismo: una melodía que serpentea sobre el tambor de mano.
  oasis: {
    nombre: 'Oasis Espejismo', tonica: TONICA.re, modo: 'arabe', pulso: 88, compas: 4,
    acordes: [1, 2, 1, 7, 4, 2, 1, 1], voz: 'caramillo', colchon: 'quinta',
    melodia: [
      "1 - 2 3 5 - 3 2", "2 - 4 6 4 - 2 -", "3 - 5 6 5 - 3 2", "7, - 2 4 2 - 7, -",
      "4 - 6 1' 6 - 5 4", "6 - 4 2 4 - 3 2", "1 - 3 2 1 - 7, 1", "1 - - - . . . .",
    ],
    ritmo: { grave: 'x...x...', palma: '.x.x..x.' },
  },
});

/** La tierra que suena cuando una página no es de ninguna. */
export const TEMA_DE_PASO = 'central';
