/* Dónde ponen algo los Anillos del Gran Árbol: los lugares con una huella del gran misterio y el corrillo de cada mapa.
   Los datos son los de herramientas/anillos/datos. */
import CORRILLOS from '../../../anillos/datos/corrillos.json' with { type: 'json' };
import CAPITULOS from '../../../anillos/datos/misterios.json' with { type: 'json' };

export default {
  conHuella: [...new Set(CAPITULOS.flatMap(({ pistas }) => pistas.map(({ lugar }) => lugar)))].sort(),
  corrillos: CORRILLOS,
};
