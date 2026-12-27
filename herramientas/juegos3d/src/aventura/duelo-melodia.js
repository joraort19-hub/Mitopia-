// Mitopía · duelo de melodía: quien juega y el guardián tocan la misma canción, y gana quien toca más notas.
//
// Qué notas le salen al guardián lo decide el sorteo del nivel, así que siempre son las mismas (`J.nivel.rival`: qué
// parte de las notas toca, de 0 a 1). Se le ve tocar enfrente: brinca con cada nota que le sale.
import { ritmo } from '../plantillas/ritmo.js';
import { dibujoDelGuardian, marcadorDelDuelo, nivelDelDuelo } from './duelo.js';

const PUNTOS_POR_NOTA_DE_VENTAJA = 15;
const notas = (cuantas) => cuantas + (cuantas === 1 ? ' nota' : ' notas');
const LETRERO = {
  ganando: (ventaja) => (ventaja ? 'Le ganas por ' + notas(ventaja) : 'Van parejos'),
  perdiendo: (desventaja, nombre) => nombre + ' te gana por ' + notas(desventaja),
};

/**
 * @param {object} J la partida
 * @param {object} escenario la canción y su lugar, como los pide el molde de ritmo (ver ritmo.js); los da el juego de la tierra
 */
export async function dueloDeMelodia(J, escenario) {
  const nivel = nivelDelDuelo(J), { nombre } = nivel.guardian;
  const marcador = marcadorDelDuelo(J, nombre, LETRERO);
  let total = 0, mias = 0, suyas = 0;
  const pinta = () => marcador.pinta(mias / total, suyas / total, mias - suyas);
  return ritmo(J, {
    ...escenario,
    amigo: await dibujoDelGuardian(nivel),
    preparaCancion(cancion) {
      if (escenario.preparaCancion) escenario.preparaCancion(cancion);
      total = cancion.length;
      for (const nota of cancion) nota.delGuardian = J.sorteo.probable(nivel.rival);
    },
    alAcertar(partida, nota) {
      if (escenario.alAcertar) escenario.alAcertar(partida, nota);
      mias++;
      pinta();
    },
    alPasar(partida, nota, guardian) {
      if (!nota.delGuardian) return;
      suyas++;
      guardian.apretar(0.9);
      pinta();
    },
    alAcabar() {
      if (mias <= suyas) { J.hud.aviso(mias === suyas ? '¡Empate!' : nombre + ' tocó más notas', 'mal'); return; }
      J.sumar((mias - suyas) * PUNTOS_POR_NOTA_DE_VENTAJA);
      J.paso();
    },
  });
}
