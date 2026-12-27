// Ciudad de los Héroes · Duelo con Plumas: los dos tocan los tambores del mismo desfile.
import { escenario } from '../juegos/coco.js';
import { dueloDeMelodia } from './duelo-melodia.js';

export const meta = {
  titulo: 'Duelo con Plumas',
  ayuda: 'Plumas y tú tocan los tambores del mismo desfile: toca cada uno justo cuando llegue a su círculo. ¡Gana quien toca más notas!',
  factor: 10, tope: 30000,
};

export const iniciar = (J) => dueloDeMelodia(J, escenario(J, { conLetrero: false }));
