// Mitopía · duelos de Aventura: lo que comparten todos.
//
// Un duelo es el último nivel de la Aventura de una tierra: quien juega se mide con el guardián en el terreno de uno
// de los juegos de ahí. Hay cuatro clases, y cada tierra usa la que le queda:
//   carrera    los dos corren la misma pista (duelo-carrera.js)
//   melodía    los dos tocan la misma canción (duelo-melodia.js)
//   puntería   los dos buscan los mismos blancos (duelo-punteria.js)
//   subida     los dos suben la misma torre (duelo-draco.js)
//
// El guardián es un dibujo que ya está en el sitio (`guardian.retrato` en datos/aventuras.json): el de un Mitpet o,
// en el Centro de Mitopía, el del tendero del Gran Árbol. Un duelo solo se juega desde su nivel: de ahí salen el
// guardián, la pista y qué tan difícil es ganarle (`J.nivel.rival`; cada clase dice qué significa).
import { texImagen } from '../kit.js';

/** Lo que el nivel dice del duelo. Avisa si se abrió fuera de su nivel. */
export function nivelDelDuelo(J) {
  const { nivel } = J;
  if (!nivel || !nivel.guardian || !(nivel.rival > 0)) throw new Error('El duelo se juega desde su nivel de Aventura');
  return nivel;
}

/** El dibujo del guardián, como textura (null si no se pudo traer). */
export const dibujoDelGuardian = (nivel) => texImagen('../' + nivel.guardian.retrato);

/** El guardián como criatura con vida, la misma marioneta que mueve a la de quien juega. */
export async function criaturaDelGuardian(J, alto) {
  return J.criatura(await dibujoDelGuardian(nivelDelDuelo(J)), alto);
}

/**
 * Cómo va el duelo, arriba en el marcador: la barra de quien juega, la marca del guardián sobre ella y un letrero.
 * @param {string} nombre el del guardián
 * @param {{ganando: (ventaja: number) => string, perdiendo: (desventaja: number, nombre: string) => string}} dice
 *   el letrero, según por cuánto se va ganando (0: van parejos) o perdiendo
 */
export function marcadorDelDuelo(J, nombre, dice) {
  let vista = null;
  return {
    /** `mia` y `suya`: lo que lleva cada quien, de 0 a 1. `ventaja`: por cuánto va adelante quien juega, en enteros. */
    pinta(mia, suya, ventaja) {
      J.hud.avanceDelReto(mia);
      J.hud.rivalEnElReto(suya);
      if (ventaja === vista) return;
      vista = ventaja;
      J.hud.extra(ventaja >= 0 ? dice.ganando(ventaja) : dice.perdiendo(-ventaja, nombre));
    },
  };
}
