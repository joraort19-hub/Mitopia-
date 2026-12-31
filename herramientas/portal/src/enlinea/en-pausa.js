/* Lo que abre por etapas: clubes, trueques, retos y la meta de la comunidad se encienden desde el Centro de mando cuando hay
   suficiente gente. Mientras, su página cuenta por qué y ofrece lo que sí se puede hacer. */
import { vacioDibujado } from '../nucleo/vacios.js';

export const estaAbierto = que => !MITOPIA_MUNDO.cerrado(que);

const PORQUE = {
  clubes:
    'Los clubes abren cuando haya más gente en Mitopía. Un club con tres personas se queda callado, y queremos que el tuyo tenga con quién platicar.',
  trueques:
    'Los trueques y los retos abren cuando haya más gente en Mitopía. Así, cuando propongas algo, habrá quien te conteste.',
};

/** Sin cuenta o sin conexión no se sabe si tienes algo a medias: si está en pausa, se dice eso antes que pedir que te conectes. */
export function ponLaPausa(hueco, que) {
  if (estaAbierto(que)) return false;
  hueco.innerHTML = enPausa(que);
  return true;
}

/** El renglón de lo que sigue en pausa en una página donde lo demás ya abrió. */
export const abrenDespues = que => `<p class="nota centro">Los ${que} abren cuando haya más gente en Mitopía.</p>`;

/** El recuadro de lo que está en pausa. */
export function enPausa(que) {
  return vacioDibujado(
    'nido',
    PORQUE[que],
    '<p>Mientras tanto, esto sí está abierto:</p><p class="fila centro"><a class="btn verde-b" href="records.html?hoja=torneo">El torneo de la semana</a> <a class="btn" href="plaza.html">La Plaza en vivo</a> <a class="btn" href="tesoros.html?hoja=botellas">Las botellas al mar</a></p>',
  );
}
