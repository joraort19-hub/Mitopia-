/* Qué edificios del Centro tienen ilustración con secreto y qué título se gana en cada tierra (el de las nueve es «fin»).
   Los textos son los de herramientas/secretos/datos. */
import EPILOGO from '../../../secretos/datos/epilogo.json' with { type: 'json' };
import { readdirSync, readFileSync } from 'node:fs';
import DEL_CENTRO from '../../../secretos/datos/historias/isla.json' with { type: 'json' };
import TIERRAS from '../../../secretos/datos/tierras.json' with { type: 'json' };

const titulos = Object.entries(TIERRAS).map(([tierra, { titulo }]) => [tierra, titulo]);

const HISTORIAS = new URL('../../../secretos/datos/historias/', import.meta.url);
const cuantasTiene = archivo => Object.keys(JSON.parse(readFileSync(new URL(archivo, HISTORIAS), 'utf8'))).length;

export default {
  /* Cuántos lugares guardan un secreto, en las nueve tierras. */
  cuantos: readdirSync(HISTORIAS)
    .filter(archivo => archivo.endsWith('.json'))
    .reduce((suma, archivo) => suma + cuantasTiene(archivo), 0),
  /* Los demás lugares del Centro llegan con «?en=isla-…». */
  edificios: Object.keys(DEL_CENTRO).filter(lugar => !lugar.startsWith('isla-')),
  titulos: { ...Object.fromEntries(titulos), fin: EPILOGO.tituloDelJugador },
};
