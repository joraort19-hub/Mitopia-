// Oasis Espejismo · Duelo con Zarpón: una carrera por las dunas. Atravesar un espejismo da un impulso.
import { paisaje } from '../juegos/dunas.js';
import { dueloDeCarrera } from './duelo-carrera.js';
import { criaturaDelGuardian } from './duelo.js';

export const meta = {
  titulo: 'Duelo con Zarpón',
  ayuda: 'Una carrera entre las dunas: atraviesa los espejismos, los que tiemblan y no hacen sombra, para tomar impulso. Cada choque te frena. ¡Cruza la meta antes que Zarpón!',
  factor: 10, tope: 30000, musica: 'oasis',
};

const LUGAR = { x: 4.3, alto: 1.6 };   // corre a un lado de la pista, por la arena

export async function iniciar(J) {
  const guardian = await criaturaDelGuardian(J, LUGAR.alto);
  return dueloDeCarrera(J, {
    paisaje: paisaje(J),
    impulsa: 'atravesado', consejo: '¡Atraviesa los espejismos para ir más rápido!',
    lado: LUGAR.x,
    mueveAlGuardian(x, z) {
      guardian.g.position.set(x, 0, z);
      guardian.ritmo = J.jugando ? 1 : 0;
    },
  });
}
