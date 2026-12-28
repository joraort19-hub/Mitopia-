/* La Copa del Gran Árbol: cuándo empieza cada cosa. Las horas son las de México y están en datos/copa.json. */
import COPA from '../datos/copa.json' with { type: 'json' };

const UN_DIA = 864e5;
const ABRE = Date.parse(COPA.abre);
const CIERRA = Date.parse(COPA.cierra);

const PROGRAMA = COPA.programa.map((duelo, numero) => ({
  ...duelo,
  numero,
  empieza: Date.parse(duelo.cuando),
  termina: Date.parse(duelo.cuando) + COPA.en_vivo_dura * 1000,
}));

/* En qué va la Copa: `fase` es 'antes', 'abierta' o 'despues'; `torneo`, el de hoy (si está abierta), y `cambia`, el
   momento en que eso cambia: cuando abre, cuando termina el torneo de hoy o nunca. */
export function enQueVa(ahora = Date.now()) {
  if (ahora < ABRE) return { fase: 'antes', torneo: null, cambia: ABRE };
  if (ahora >= CIERRA) return { fase: 'despues', torneo: null, cambia: Infinity };
  const dia = Math.floor((ahora - ABRE) / UN_DIA);
  return { fase: 'abierta', torneo: COPA.torneos[dia], cambia: ABRE + (dia + 1) * UN_DIA };
}

/* Los duelos en vivo según la hora: los que ya terminaron, el que se juega ahora (si hay) y los que faltan. */
export function losDuelos(ahora = Date.now()) {
  return {
    fueron: PROGRAMA.filter(({ termina }) => termina <= ahora),
    vivo: PROGRAMA.find(({ empieza, termina }) => empieza <= ahora && ahora < termina) || null,
    vienen: PROGRAMA.filter(({ empieza }) => empieza > ahora),
  };
}

/* El aviso de la Copa se ve desde que se publica hasta un día después de que cierra. */
export const seAnuncia = (ahora = Date.now()) => ahora < CIERRA + UN_DIA;

export { COPA, PROGRAMA };
