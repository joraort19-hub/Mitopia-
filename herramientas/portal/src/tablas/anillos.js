/* Dónde ponen algo los Anillos del Gran Árbol: los lugares con una huella del gran misterio, el corrillo de cada mapa y las
   páginas de la Copa que cambian cuando se resuelve el último capítulo.
   Los datos son los de herramientas/anillos/datos. */
import CORRILLOS from '../../../anillos/datos/corrillos.json' with { type: 'json' };
import CAPITULOS from '../../../anillos/datos/misterios.json' with { type: 'json' };

export default {
  conHuella: [...new Set(CAPITULOS.flatMap(({ pistas }) => pistas.map(({ lugar }) => lugar)))].sort(),
  corrillos: CORRILLOS,
  delRegreso: ['campeones', 'estadio'],
};
