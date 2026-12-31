/* Tres hilos, nueve tierras. Cada tierra es de un hilo del Gran Árbol y tiene algo a lo que no lleva ningún otro mapa: es lo primero
   que se lee en «Hoy por aquí». Los datos son los mismos con los que se arma el mapa del mundo (herramientas/originalidad, paso «hilos»). */
import TIERRAS from '../datos/tierras-y-hilos.json' with { type: 'json' };
import { estampa } from '../nucleo/dibujos.js';

export function tarjetaDeSoloAqui(mapa) {
  const tierra = TIERRAS[mapa];
  if (!tierra) return null;
  const { que, dice, enlace, boton } = tierra.soloAqui;
  return {
    cual: 'solo-aqui',
    dibujo: estampa(`escudos/esc-${mapa}-128`, 96),
    titulo: `Solo aquí: ${que}`,
    dice,
    botones: [{ txt: boton, cls: 'verde-b', href: enlace }],
  };
}
