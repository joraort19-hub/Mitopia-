// Ciudad Coralina · Duelo con Keta: una carrera a nado. Cada aro de burbujas repone el aire y da un impulso.
import { paisaje } from '../juegos/nado.js';
import { dueloDeCarrera } from './duelo-carrera.js';
import { criaturaDelGuardian } from './duelo.js';

export const meta = {
  titulo: 'Duelo con Keta',
  ayuda: 'Una carrera a nado por el arrecife: cada aro de burbujas te impulsa y te repone el aire, y cada choque te frena. ¡Cruza la meta antes que Keta!',
  factor: 10, tope: 30000, musica: 'coralina',
};

const LUGAR = { x: 4.7, y: 1.5, alto: 1.7, vaiven: 0.45 };   // nada a un lado de los carriles, a media agua

export async function iniciar(J) {
  const guardian = await criaturaDelGuardian(J, LUGAR.alto);
  return dueloDeCarrera(J, {
    paisaje: paisaje(J),
    impulsa: 'aro', consejo: '¡Toma los aros para ir más rápido!',
    lado: LUGAR.x,
    mueveAlGuardian(x, z, t) {
      guardian.g.position.set(x, 0, z);
      guardian.alturaY = LUGAR.y + Math.sin(t * 2) * LUGAR.vaiven;
    },
  });
}
