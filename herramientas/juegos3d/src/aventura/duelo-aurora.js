// Aldea Aurora · Duelo con Pipín: una bajada en trineo. Cada rampa lanza por los aires y da un impulso.
import { paisaje, trineo } from '../juegos/trineo.js';
import { dueloDeCarrera } from './duelo-carrera.js';
import { criaturaDelGuardian } from './duelo.js';

export const meta = {
  titulo: 'Duelo con Pipín',
  ayuda: 'Una bajada en trineo por la colina nevada: cada rampa te impulsa y cada choque te frena. ¡Cruza la meta antes que Pipín!',
  factor: 10, tope: 30000, musica: 'aurora',
};

const LUGAR = { x: 4, alto: 1.5, ladeo: 0.06 };   // baja a un lado de los carriles, entre ellos y los faroles

export async function iniciar(J) {
  const guardian = await criaturaDelGuardian(J, LUGAR.alto);
  guardian.g.add(trineo());
  return dueloDeCarrera(J, {
    paisaje: await paisaje(J),
    impulsa: 'especial', consejo: '¡Toma las rampas para ir más rápido!',
    lado: LUGAR.x,
    mueveAlGuardian(x, z, t) {
      guardian.g.position.set(x, 0, z);
      guardian.pivote.rotation.z = Math.sin(t * 1.7) * LUGAR.ladeo;
    },
  });
}
