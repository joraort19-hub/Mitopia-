// Mitopía · Aventuras por tierra: un nivel, listo para jugarse.
//
// Junta lo que la tabla dice de un nivel (datos/aventuras.json) con lo que hay que calcular: cuánto dura, si su
// pista tiene largo propio, la semilla de su sorteo y cuántas estrellas da un resultado. No depende del motor.
import AVENTURAS from '../datos/aventuras.json' with { type: 'json' };
import { segundosDelRecorrido } from '../plantillas/recorrido.js';
import { semillaDe } from '../sorteo.js';
import { estrellasDe, puntosDeLaSiguiente } from './reglas.js';

// Segundos de más sobre lo que tarda la pista: quien va a cruzar la meta no pierde por el reloj.
const MARGEN_DEL_RELOJ = 2;

/**
 * @param {{tierra: string, nivel: number}} pedido la tierra y el número del nivel, desde 1
 * @returns {null | {
 *   tierra: string, numero: number, juego: string, titulo: string, di: string, reto: {tipo: string, cuanto?: number},
 *   segundos: number, pista: object, estrellas: (resultado: {logrado: boolean, puntos: number}) => number,
 *   puntosDeLaSiguiente: (ganadas: number) => number|null,
 * }} null si ese nivel no existe
 */
export function nivelDeAventura(pedido) {
  const tierra = AVENTURAS.tierras[pedido.tierra];
  const nivel = tierra && Number.isInteger(pedido.nivel) ? tierra.niveles[pedido.nivel - 1] : null;
  if (!nivel) return null;
  const pista = nivel.pista || {};
  return {
    tierra: pedido.tierra, numero: pedido.nivel, juego: nivel.juego, titulo: nivel.titulo, di: nivel.di, reto: nivel.reto,
    segundos: pista.recorrido ? segundosDelRecorrido(pista.recorrido) + MARGEN_DEL_RELOJ : nivel.segundos,
    pista: { ...pista, semilla: semillaDe(pedido.tierra + '-' + pedido.nivel), guardian: tierra.guardian },
    estrellas: (resultado) => estrellasDe(nivel, resultado),
    puntosDeLaSiguiente: (ganadas) => puntosDeLaSiguiente(nivel, ganadas),
  };
}
