// Mitopía · duelo de puntería: quien juega y el guardián buscan los mismos blancos, y gana quien junta primero los que
// pide la meta del nivel.
//
// El guardián se lleva uno cada tantos segundos (`J.nivel.rival`), siempre el que más tiempo lleva a la vista: quien
// juega tiene oportunidad de ganárselo. Los malos no los toca ninguno de los dos.
import { THREE } from '../nucleo.js';
import { blancos } from '../plantillas/blancos.js';
import { criaturaDelGuardian, marcadorDelDuelo, nivelDelDuelo } from './duelo.js';

const PUNTOS_POR_VENTAJA = 15;
const TIEMPO_DE_VENTAJA = 0.6;        // segundos que un blanco lleva a la vista antes de que el guardián lo tome
const PRIMERO_A_LOS = 3;              // segundos de respiro antes de su primer blanco
const VARIA = [0.8, 1.2];             // no es un reloj: a veces tarda un poco menos y a veces un poco más
const LETRERO = {
  ganando: (ventaja) => (ventaja ? 'Le ganas por ' + ventaja : 'Van parejos'),
  perdiendo: (desventaja, nombre) => nombre + ' te gana por ' + desventaja,
};
const CHISPAS = { n: 14, vel: 4, forma: 'estrella' };
const _punto = new THREE.Vector3();

/**
 * @param {object} J la partida
 * @param {object} cfg
 *   escenario: el lugar y sus blancos, como los pide el molde (ver blancos.js); los da el juego de la tierra
 *   guardianEn [nx, ny]: en qué lugar de la pantalla se para, de −1 a 1 · alto: su altura · color: el de sus chispas
 */
export async function dueloDePunteria(J, { escenario, guardianEn, alto, color }) {
  const nivel = nivelDelDuelo(J), { nombre } = nivel.guardian, meta = J.reto.cuanto;
  const marcador = marcadorDelDuelo(J, nombre, LETRERO);
  const guardian = await criaturaDelGuardian(J, alto);
  const chispas = { ...CHISPAS, color: [color, '#ffffff'] };
  let mias = 0, suyas = 0, falta = PRIMERO_A_LOS;
  const pinta = () => marcador.pinta(mias / meta, suyas / meta, mias - suyas);

  /** El blanco que más tiempo lleva a la vista, si ya se le dio su oportunidad a quien juega. */
  function elQueSigue(vivos) {
    let elegido = null;
    for (const blanco of vivos) {
      if (blanco.malo || blanco.tocado || blanco.edad < TIEMPO_DE_VENTAJA) continue;
      if (!elegido || blanco.edad > elegido.edad) elegido = blanco;
    }
    return elegido;
  }

  function seLoLleva(blanco, mesa) {
    mesa.seLoLlevan(blanco);
    suyas++;
    falta = nivel.rival * J.sorteo.azar(...VARIA);
    guardian.apretar(1);
    J.son.fx('tic');
    _punto.copy(blanco.o.position).y += 0.8;
    J.part.emite(_punto, chispas);
    const enPantalla = J.m.aPantalla(_punto);
    J.hud.flotaEn(nombre, enPantalla.x, enPantalla.y, 'mal');
    pinta();
  }

  const juego = blancos(J, {
    ...escenario,
    alAcertar(partida, blanco, mesa) {
      if (escenario.alAcertar) escenario.alAcertar(partida, blanco, mesa);
      mias++;
      pinta();
    },
    update(partida, dt, t, mesa) {
      if (escenario.update) escenario.update(partida, dt, t, mesa);
      if (!J.jugando) return;
      if (J.reto.logrado) {
        J.sumar((mias - suyas) * PUNTOS_POR_VENTAJA);
        J.fin('meta');
        return;
      }
      falta -= dt;
      const blanco = falta <= 0 ? elQueSigue(mesa.vivos) : null;
      if (blanco) seLoLleva(blanco, mesa);
      if (suyas >= meta) { J.hud.aviso(nombre + ' juntó primero ' + meta, 'mal'); J.fin(); }
    },
  });
  J.m.sueloEn(...guardianEn, guardian.g.position);   // la cámara ya quedó en su lugar
  return { ...juego, empieza: pinta };
}
