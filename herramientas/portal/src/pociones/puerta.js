/* Lo que las páginas de las pociones (carpeta tesoros/pociones/ del sitio) usan del portal. */
import { frascosDe, FRASCOS_POR_TIERRA, lasAguas } from './aguas.js';
import { OPCIONES } from './efectos.js';
import { activaDe, cuaderno, cuantasDosis, laPocion, loGuardado, todasLasPociones, yaSeUsoHoy } from './estado.js';
import { esLaMuestra } from '../nucleo/dibujos.js';
import { LOS_PERSONAJES } from '../viajeros/personajes.js';
import { direccionDeLaPocion, eleccionesDe, impideLaPocion, laQueSePierde, porQueGuardarla } from './usa.js';

export const puertaDeLasPociones = {
  todas: todasLasPociones,
  ficha: laPocion,
  /* lo guardado, para leer; y para escribir (después, portal.guarda) */
  lee: loGuardado,
  cuaderno,
  dosis: cuantasDosis,
  usadaHoy: yaSeUsoHoy,
  activa: activaDe,
  aguas: lasAguas,
  frascos: tierra => frascosDe(tierra).n,
  frascosPorTierra: FRASCOS_POR_TIERRA,
  elecciones: eleccionesDe,
  opciones: pide => (OPCIONES[pide] ? OPCIONES[pide]() : []),
  porQueGuardarla,
  impide: impideLaPocion,
  laQueSePierde,
  direccion: direccionDeLaPocion,
  /* ¿se está mirando un frasco nuevo desde el Centro de mando? Entonces se enseña sin velo */
  esLaMuestra,
  /* quienes viven en Mitopía y pueden llegar a la consulta; se lee al pedirlo, porque el portal arma este módulo antes que el suyo */
  get vecinos() {
    return LOS_PERSONAJES;
  },
};
