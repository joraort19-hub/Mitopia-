/* Dónde ponen algo los Anillos del Gran Árbol: los lugares con una huella del gran misterio, el capítulo con que empieza y las
   páginas de la Copa que cambian cuando se resuelve el último.
   Los datos son los de herramientas/anillos/datos. */
import CAPITULOS from '../../../anillos/datos/misterios.json' with { type: 'json' };

export default {
  conHuella: [...new Set(CAPITULOS.flatMap(({ pistas }) => pistas.map(({ lugar }) => lugar)))].sort(),
  primero: CAPITULOS[0].id,
  delRegreso: ['campeones', 'estadio'],
};
