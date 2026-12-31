/* A quién le toca hablar. El primer día solo hablan la guía y lo que contesta a lo que acabas de tocar; lo demás (cartas,
   avatares, la Copa, los sucesos) llega después. Y lo que nadie pidió sale una sola vez por visita, sea lo que sea. */
import { almacenDePestana } from './almacen.js';
import { claveDelDia } from './tiempo.js';
import { partida } from '../partida/partida.js';

const YA_HABLO = 'mitopia_ya_hablo';

/* Al empezar una partida, antes de contar la visita. */
export function anotaElPrimerDia() {
  const { clasico, pets } = partida;
  if (!clasico.visitas && !pets.length) clasico.primerDia = claveDelDia();
}

export const esElPrimerDia = () => partida.clasico.primerDia === claveDelDia();

/* Pide la palabra para contar algo que nadie pidió. Contesta si se la dan. */
export function pideLaPalabra() {
  if (esElPrimerDia() || almacenDePestana.get(YA_HABLO)) return false;
  almacenDePestana.set(YA_HABLO, '1');
  return true;
}
