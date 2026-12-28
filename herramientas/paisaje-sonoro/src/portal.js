// Mitopía · paisaje sonoro: la entrada del portal (se compila a paisaje-sonoro.js, en la raíz del sitio).
//
// El portal pide este archivo solo cuando la música o el ambiente están encendidos, y le dice qué tocar. Qué página es
// de qué tierra, y qué lugar es, lo decide el portal (herramientas/portal/src/sonido/paisaje.js); aquí solo se toca.

import { Ambientador } from './ambientador.js';
import { ambienteDe } from './ambientes.js';
import { partituraDeLaBanda, pulsoDe } from './orquesta.js';
import { PROFUNDIDAD, frecuenciaDe, partituraDe } from './partitura.js';
import { Reproductor } from './reproductor.js';
import { TEMAS, TEMA_DE_PASO } from './temas.js';

/** Un aparato (el reproductor o el ambientador) con lo que está sonando en él. La página tiene un solo contexto de audio. */
function aparato(Clase, enciende) {
  let suyo = null, suena = null, pedido = '';
  return {
    /** Pedir otra vez lo que ya está sonando no lo interrumpe. */
    toca(contexto, ...que) {
      if (suena && pedido === que.join()) return;
      suyo = suyo || new Clase(contexto);
      pedido = que.join();
      suena = enciende(suyo, ...que);
    },
    calla() {
      if (suyo) suyo.calla();
      suena = null;
    },
    /** Lo que suena ahora, o null si está callado. Lo leen las pruebas. */
    estado: () => suena && suena(),
  };
}

window.MitopiaPaisaje = {
  /**
   * musica.toca(contexto, tierra, sitio): el tema de una tierra («central» es el mapa del mundo). El sitio es qué tan
   * adentro se está: en un 'mapa' suena la base, en un 'lugar' entra la melodía y en un 'disco' el tema va completo.
   */
  musica: aparato(Reproductor, (reproductor, tierra, sitio) => {
    reproductor.toca(partituraDe(tierra), PROFUNDIDAD[sitio] || PROFUNDIDAD.mapa);
    return () => ({ tierra, sitio, corcheas: reproductor.siguiente });
  }),

  /**
   * orquesta.toca(contexto, tierra, melodia, acompana, bajo, ritmo, adornos): el tema de esa tierra tocado por una banda.
   * Cada silla trae el timbre de quien la ocupa, o '' si está vacía (ver orquesta.js). El pulso son segundos por tiempo.
   */
  orquesta: aparato(Reproductor, (reproductor, tierra, melodia, acompana, bajo, ritmo, adornos) => {
    reproductor.toca(partituraDeLaBanda(tierra, { melodia, acompana, bajo, ritmo, adornos }), PROFUNDIDAD.disco);
    return () => ({ tierra, pulso: pulsoDe(tierra), corcheas: reproductor.siguiente });
  }),

  /** ambiente.toca(contexto, cual, tierra, sitio): cómo suena un 'mapa' o un 'lugar' de esa tierra (ver ambientes.js). */
  ambiente: aparato(Ambientador, (ambientador, cual, tierra, sitio) => {
    const tema = TEMAS[tierra] || TEMAS[TEMA_DE_PASO];
    ambientador.suena(ambienteDe(cual, tierra, sitio), (grado, octava) => frecuenciaDe(tema, grado, octava));
    return () => ({ cual, tierra, sitio });
  }),
};
