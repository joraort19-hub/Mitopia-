// Mitopía · paisaje sonoro: la entrada del portal (se compila a paisaje-sonoro.js, en la raíz del sitio).
//
// El portal pide este archivo solo cuando la música está encendida, y le dice qué tierra tocar y qué tan adentro
// está la página. Qué página es de qué tierra lo decide el portal; aquí solo se toca.

import { PROFUNDIDAD, partituraDe } from './partitura.js';
import { Reproductor } from './reproductor.js';

let reproductor = null;
let tocando = null;

window.MitopiaPaisaje = {
  /**
   * Toca el tema de una tierra.
   * @param {AudioContext} contexto el de la página
   * @param {string} tierra «isla», «aurora»… o «central» para el mapa del mundo
   * @param {'mapa'|'lugar'} sitio en un mapa suena la base; en un lugar entra la melodía
   */
  toca(contexto, tierra, sitio) {
    if (!reproductor || reproductor.contexto !== contexto) reproductor = new Reproductor(contexto);
    reproductor.toca(partituraDe(tierra), PROFUNDIDAD[sitio] || PROFUNDIDAD.mapa);
    tocando = { tierra, sitio };
  },

  calla() {
    if (reproductor) reproductor.calla();
    tocando = null;
  },

  /** Lo que suena ahora ({ tierra, sitio }) o null si está callado. Lo leen las pruebas. */
  estado() {
    return tocando && { ...tocando, corcheas: reproductor.siguiente };
  },
};
