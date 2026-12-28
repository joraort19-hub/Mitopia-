/* Lo que las pruebas del navegador consultan del portal. El sitio no lo usa: lo que sí usan otros archivos va en publico.js. */
import { cuentaId } from './cuenta/sesion.js';
import { premiosDe } from './economia/ruedas.js';
import { relojDeHoy } from './enlinea/familia.js';
import { gustosDe } from './mitpet/vinculo.js';
import { albumesDeLaColeccion, porCientoDe, titulosGanados } from './mundo/coleccion.js';
import { horaDorada } from './mundo/fama.js';
import { fiestaDeHoy } from './mundo/fiestas.js';
import { nocheDe } from './mundo/noches.js';
import { viajerosDeHoy } from './mundo/vivo.js';
import { nivelDeRareza } from './partida/objetos.js';
import { misionesDeHoy } from './paginas/misiones.js';
import { guardaLaPartida, partida } from './partida/partida.js';

export function seDejaProbar() {
  window.MITOPIA_PRUEBAS = {
    cuenta: () => cuentaId,
    partida: () => partida,
    guarda: guardaLaPartida,
    misiones: misionesDeHoy,
    gustos: cual => gustosDe(partida.pets[cual]),
    coleccion: () => porCientoDe(albumesDeLaColeccion()),
    titulos: titulosGanados,
    viajeros: viajerosDeHoy,
    noche: nocheDe,
    fiesta: fiestaDeHoy,
    horaDorada,
    premiosDeLaRueda: premiosDe,
    rareza: nivelDeRareza,
    relojDeFamilia: relojDeHoy,
  };
}
