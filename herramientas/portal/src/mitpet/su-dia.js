/* El día de cada especie: ese día su página del Refugio está de fiesta. */
import { DATOS } from '../nucleo/pagina.js';

const deHoy = () => {
  const fecha = new Date();
  return `${fecha.getMonth() + 1}-${fecha.getDate()}`;
};

export const esSuDia = especie => DATOS.dias[especie] === deHoy();

/** La especie que hoy celebra su día, o null. */
export const especieDelDia = () => Object.keys(DATOS.dias).find(esSuDia) || null;
