// Villa Dulce · Duelo con Pompón: los dos bailan la misma canción de caramelo.
import { escenario } from '../juegos/ritmo.js';
import { dueloDeMelodia } from './duelo-melodia.js';

export const meta = {
  titulo: 'Duelo con Pompón',
  ayuda: 'Pompón y tú tocan la misma canción de caramelo: toca cada dulce justo cuando llegue a su círculo. ¡Gana quien toca más notas!',
  factor: 10, tope: 30000,
};

export const iniciar = (J) => dueloDeMelodia(J, escenario(J));
