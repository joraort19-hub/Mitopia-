/* Lo que las páginas de la Copa (carpeta tesoros/copa/ del sitio) y la sala del Duelo usan del portal. */
import { tieneCuenta } from '../cuenta/sesion.js';
import { abreElTorneo, CIERRA, COPA, enQueVa, losDuelos, PROGRAMA } from './calendario.js';
import { anuncioDeLaCopa, relojDeLaCopa } from './en-el-mundo.js';
import { apuntaEnLaCopa, copasGanadas, miCopa, miTorneo } from './estado.js';
import { daLaEstampa, entregaLaCopa } from './regalos.js';

export const puertaDeLaCopa = () => ({
  datos: COPA,
  programa: PROGRAMA,
  enQueVa,
  abre: abreElTorneo,
  cierra: CIERRA,
  duelos: losDuelos,
  conCuenta: tieneCuenta,
  /* lo guardado, para leer; y para escribir (después, portal.guarda) */
  lee: miCopa,
  apunta: apuntaEnLaCopa,
  torneo: miTorneo,
  ganadas: copasGanadas,
  entrega: entregaLaCopa,
  estampa: daLaEstampa,
  anuncio: anuncioDeLaCopa,
  reloj: relojDeLaCopa,
});
