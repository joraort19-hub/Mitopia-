// Pueblo Cempasúchil · Duelo con Nebulo: los dos atrapan calaveritas en las mismas macetas.
import { escenario } from '../juegos/calaveritas.js';
import { dueloDePunteria } from './duelo-punteria.js';

export const meta = {
  titulo: 'Duelo con Nebulo',
  ayuda: 'Nebulo y tú buscan calaveritas en las mismas macetas. ¡A los gatitos no! Gana quien junta primero las que pide la meta.',
  factor: 10, tope: 30000, musica: 'cempasuchil',
};

export const iniciar = (J) => dueloDePunteria(J, { escenario: escenario(J), guardianEn: [0.5, -0.8], alto: 1.6, color: '#b197fc' });
