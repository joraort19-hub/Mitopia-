/* Los premios de un lugar: copa de oro, de plata o de bronce para los tres primeros, y un listón para quien participó. */
import { estampa } from '../nucleo/dibujos.js';

const COPAS = ['copa-oro', 'copa-plata', 'copa-bronce'];

export const copaDelLugar = (lugar, lado) => estampa(`premios/${COPAS[lugar - 1] || 'liston'}`, lado);

/** La corona de quien va en primer lugar. */
export const corona = lado => estampa('premios/corona', lado, lado, 'la-corona');
