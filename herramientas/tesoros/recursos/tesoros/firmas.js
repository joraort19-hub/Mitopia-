// Mitopía · tesoros: las jugadas con firma de quienes compiten en la Copa del Gran Árbol.
//
// Cada firma cambia una sola regla del Duelo (cartas.js) para quien la trae. Se puede poner de cualquiera de los dos
// lados de la mesa, y así juegan entre sí en los duelos en vivo del Estadio. Lo que puede tener:
//
//   nombre, dice   cómo se llama y qué hace, en una frase
//   antes(…)       lo que pasa al poner las cartas: { suma: a la suya, resta: a la de enfrente, calla: si la de enfrente
//                  juega sin habilidad, alReves: si la rueda de las tierras gira al revés }
//   deshace(…)     ¿convierte en empate la ronda que acaba de perder?
//   despues(…)     lo que deja para la siguiente carta: { suma: a la suya, resta: a la de enfrente }
//
// `memoria` es de cada lado y empieza vacía en cada duelo: ahí la firma recuerda lo que necesite.
(function (tesoros) {
  'use strict';

  const PRIMERAS = 2, ULTIMAS = 2;           // las rondas que abarcan «Llama viva» y «Último hilo»

  const FIRMAS = {
    guardadito: {
      nombre: 'Guardadito', dice: 'Con cada empate guarda fuerza: su siguiente carta entra con 3 más.',
      despues: ({ gano, perdio }) => (gano || perdio ? null : { suma: 3 }),
    },
    avalancha: {
      nombre: 'Avalancha', dice: 'Suma 1 por cada ronda seguida que lleva perdida.',
      antes: ({ lado }) => ({ suma: lado.memoria.racha | 0 }),
      despues: ({ memoria, perdio }) => { memoria.racha = perdio ? (memoria.racha | 0) + 1 : 0; },
    },
    llama: {
      nombre: 'Llama viva', dice: `Sus ${PRIMERAS} primeras cartas suman 2.`,
      antes: ({ ronda }) => ({ suma: ronda <= PRIMERAS ? 2 : 0 }),
    },
    lectura: {
      nombre: 'Página leída', dice: 'Si repites la familia de tu carta anterior, la tuya pierde 2.',
      antes: ({ lado, deEnfrente }) => ({ resta: deEnfrente.familia && deEnfrente.familia === lado.memoria.leida ? 2 : 0 }),
      despues: ({ memoria, deEnfrente }) => { memoria.leida = deEnfrente.familia; },
    },
    hilo: {
      nombre: 'Último hilo', dice: `Sus ${ULTIMAS} últimas cartas suman 2.`,
      antes: ({ quedan }) => ({ suma: quedan <= ULTIMAS ? 2 : 0 }),
    },
    escarcha: {
      nombre: 'Escarcha', dice: 'En las rondas pares, la carta de enfrente juega sin habilidad.',
      antes: ({ ronda }) => ({ calla: ronda % 2 === 0 }),
    },
    chocolate: {
      nombre: 'Chocolate', dice: 'Cuando gana una ronda, la siguiente carta de enfrente entra con 2 menos.',
      despues: ({ gano }) => (gano ? { resta: 2 } : null),
    },
    raiz: {
      nombre: 'Raíz firme', dice: 'Suma 2 mientras va abajo en el marcador.',
      antes: ({ lado, otro }) => ({ suma: lado.puntos < otro.puntos ? 2 : 0 }),
    },
    melena: {
      nombre: 'Melena real', dice: 'La primera ronda que pierde queda en empate.',
      deshace: (memoria) => !memoria.usada,
      despues: ({ memoria, deshizo }) => { if (deshizo) memoria.usada = true; },
    },
    estrellas: {
      nombre: 'Cielo volteado', dice: 'La rueda de las tierras gira al revés: la que perdía ahora vence.',
      antes: () => ({ alReves: true }),
    },
  };

  tesoros.firmas = () => FIRMAS;
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
