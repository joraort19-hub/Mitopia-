// Caldera de Engranes · Duelo con Ignis: una carrera en vagoneta. Cada imán de la vía jala la vagoneta y da un impulso.
import { paisaje, vagoneta } from '../juegos/vagoneta.js';
import { dueloDeCarrera } from './duelo-carrera.js';
import { criaturaDelGuardian } from './duelo.js';

export const meta = {
  titulo: 'Duelo con Ignis',
  ayuda: 'Una carrera en vagoneta por las minas: cada imán te impulsa y te acerca los cristales, y cada choque te frena. ¡Cruza la meta antes que Ignis!',
  factor: 10, tope: 30000, musica: 'caldera',
};

// Corre por un riel aparte, a un lado de los tres. Va sentado en alto: si no, la caja de la vagoneta le tapa la cara.
const LUGAR = { x: 4.4, alto: 1.7, asiento: 0.6, traqueteo: 0.035 };

export async function iniciar(J) {
  const guardian = await criaturaDelGuardian(J, LUGAR.alto);
  guardian.g.add(vagoneta());
  return dueloDeCarrera(J, {
    paisaje: paisaje(J),
    impulsa: 'especial', consejo: '¡Toma los imanes para ir más rápido!',
    lado: LUGAR.x,
    mueveAlGuardian(x, z, t) {
      guardian.g.position.set(x, 0, z);
      guardian.alturaY = LUGAR.asiento;
      guardian.pivote.rotation.z = Math.sin(t * 13) * LUGAR.traqueteo;
    },
  });
}
