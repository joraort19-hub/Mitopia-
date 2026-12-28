// Mitopía · paisaje sonoro: el tema de una tierra repartido entre los instrumentos de una banda.
//
// Una banda tiene cinco sillas y cada una toca su parte del tema: la melodía, el acompañamiento, el bajo, el ritmo y los
// adornos. Quién se sienta en cada silla lo decide el jugador en la página de la Orquesta (herramientas/tesoros:
// orquesta.js), con sus instrumentos; aquí se sabe cómo suena cada timbre. Una silla vacía no suena: con uno solo se oye
// el tema en los huesos, y con los cinco, completo.
//
// Como en partitura.js, aquí no suena nada: sale la misma lista de sonidos por corchea que toca el Reproductor.

import { COMPASES, CORCHEAS_POR_NEGRA, frecuenciaDe, leeMelodia, nota, soplo } from './partitura.js';
import { TEMAS, TEMA_DE_PASO } from './temas.js';

/** Las sillas de una banda, en el orden en que se sientan. */
export const SILLAS = Object.freeze(['melodia', 'acompana', 'bajo', 'ritmo', 'adornos']);

const parcial = (onda, por, fuerza, largo) => ({ onda, por, fuerza, largo });
/** Los timbres que dan notas. Cada uno es una suma de parciales, como las voces de los temas (ver VOCES en partitura.js). */
export const TIMBRES = Object.freeze({
  arpa: [parcial('sine', 1, 1, 2), parcial('triangle', 2, 0.18, 0.7)],
  lira: [parcial('triangle', 1, 0.8, 1.5), parcial('sine', 3, 0.16, 0.6)],
  laud: [parcial('triangle', 1, 1, 1), parcial('sawtooth', 1, 0.18, 0.4)],
  violin: [parcial('sawtooth', 1, 0.34, 1.25), parcial('triangle', 1, 0.5, 1.3), parcial('sine', 2, 0.14, 1)],
  guitarron: [parcial('triangle', 1, 1, 1.2), parcial('triangle', 2, 0.4, 0.6), parcial('sawtooth', 1, 0.12, 0.3)],
  flauta: [parcial('triangle', 1, 0.9, 1.1), parcial('sine', 2, 0.12, 0.8)],
  ocarina: [parcial('sine', 1, 1, 1.15), parcial('triangle', 1, 0.2, 0.9)],
  silbato: [parcial('sine', 2, 0.7, 0.8), parcial('triangle', 2, 0.18, 0.5)],
  caracola: [parcial('sine', 1, 1, 1.5), parcial('triangle', 2, 0.12, 0.6)],
  cuerno: [parcial('sawtooth', 1, 0.3, 1.1), parcial('sine', 1, 0.7, 1.2)],
  trompeta: [parcial('square', 1, 0.4, 0.95), parcial('sawtooth', 1, 0.2, 0.7)],
  acordeon: [parcial('sawtooth', 1, 0.26, 1.1), parcial('square', 2, 0.1, 1), parcial('sine', 1, 0.5, 1.1)],
  organo: [parcial('sine', 1, 0.9, 1.3), parcial('sawtooth', 1, 0.14, 1.1), parcial('sine', 2, 0.24, 1.1)],
  burbujas: [parcial('sine', 1, 0.9, 0.5), parcial('sine', 2, 0.4, 0.28)],
  piano: [parcial('triangle', 1, 1, 1.7), parcial('sine', 2, 0.26, 0.9), parcial('sine', 3, 0.08, 0.4)],
  xilofono: [parcial('sine', 1, 1, 0.55), parcial('sine', 4, 0.22, 0.2)],
  marimba: [parcial('sine', 1, 1, 0.8), parcial('sine', 4, 0.12, 0.25)],
  kalimba: [parcial('sine', 1, 0.9, 1.3), parcial('sine', 3, 0.16, 0.4)],
  campana: [parcial('sine', 1, 1, 2.4), parcial('sine', 2, 0.32, 1.2), parcial('sine', 3, 0.12, 0.5)],
  cascabeles: [parcial('sine', 2, 0.7, 1.6), parcial('sine', 3, 0.3, 0.9)],
  cajita: [parcial('sine', 2, 0.9, 1.4), parcial('triangle', 1, 0.35, 0.6)],
  fonografo: [parcial('triangle', 1, 0.8, 1.1), parcial('square', 1, 0.09, 0.8), parcial('sine', 2, 0.12, 0.7)],
});

/** Los timbres que golpean: qué suena cuando el ritmo del tema pide el tambor grave, el golpe seco o el agudo. */
export const PERCUSIONES = Object.freeze({
  tambor: { grave: () => nota(0, 112, 0.28, 'sine', 0.1, 0.36), palma: () => soplo(0, 0.09, 0.04, 2300), agudo: () => soplo(0, 0.045, 0.02, 5200) },
  nube: { grave: () => nota(0, 92, 0.36, 'sine', 0.09, 0.5), palma: () => soplo(0, 0.14, 0.03, 900), agudo: () => soplo(0, 0.07, 0.016, 2600) },
  setas: { grave: () => nota(0, 146, 0.22, 'triangle', 0.09, 0.45), palma: () => nota(0, 262, 0.12, 'triangle', 0.045, 0.6), agudo: () => soplo(0, 0.04, 0.018, 4200) },
  pandereta: { grave: () => soplo(0, 0.11, 0.05, 3200), palma: () => soplo(0, 0.13, 0.04, 8200), agudo: () => soplo(0, 0.06, 0.028, 9000) },
  maracas: { grave: () => soplo(0, 0.07, 0.036, 5200), palma: () => soplo(0, 0.06, 0.036, 7000), agudo: () => soplo(0, 0.045, 0.026, 9000) },
});

const VOLUMEN = Object.freeze({ melodia: 0.044, acompana: 0.017, bajo: 0.05, adornos: 0.02 });
const OCTAVA = Object.freeze({ acompana: -1, bajo: -2, adornos: 1 });
const TRIADA = [0, 2, 4], QUINTA = 4, TERCERA = 2;

/** Manda a sonar una nota con todos los parciales de un timbre. */
function canta(aqui, timbre, frecuencia, dura, volumen) {
  for (const { onda, por, fuerza, largo } of TIMBRES[timbre]) aqui.push(nota(0, frecuencia * por, dura * largo, onda, volumen * fuerza));
}

// Lo que toca cada silla. `cancion` trae { tema, pasos, paso, porCompas }.
const PARTES = {
  melodia: ({ tema, pasos, paso }, timbre) => {
    for (const { paso: cuando, grado, octava, pasos: largo } of leeMelodia(tema)) canta(pasos[cuando], timbre, frecuenciaDe(tema, grado, octava), largo * paso, VOLUMEN.melodia);
  },
  // El acorde de cada compás, desgranado: una nota por negra, del grave al agudo y de vuelta.
  acompana: ({ tema, pasos, paso, porCompas }, timbre) => {
    const vaiven = [...TRIADA, TRIADA[1]];
    tema.acordes.forEach((grado, compas) => {
      for (let negra = 0; negra < tema.compas; negra++) {
        canta(pasos[compas * porCompas + negra * CORCHEAS_POR_NEGRA], timbre, frecuenciaDe(tema, grado + vaiven[negra % vaiven.length], OCTAVA.acompana), 2 * CORCHEAS_POR_NEGRA * paso, VOLUMEN.acompana);
      }
    });
  },
  // La raíz en el primer tiempo y, en los compases de cuatro, la quinta a la mitad. Lleva una octava arriba para que un celular la dé.
  bajo: ({ tema, pasos, paso, porCompas }, timbre) => {
    const suena = (aqui, grado) => {
      const frecuencia = frecuenciaDe(tema, grado, OCTAVA.bajo);
      canta(aqui, timbre, frecuencia, 2 * CORCHEAS_POR_NEGRA * paso, VOLUMEN.bajo * 0.7);
      canta(aqui, timbre, frecuencia * 2, CORCHEAS_POR_NEGRA * paso, VOLUMEN.bajo * 0.3);
    };
    tema.acordes.forEach((grado, compas) => {
      suena(pasos[compas * porCompas], grado);
      if (tema.compas % 2 === 0) suena(pasos[compas * porCompas + porCompas / 2], grado + QUINTA);
    });
  },
  ritmo: ({ tema, pasos, porCompas }, timbre) => {
    const golpes = PERCUSIONES[timbre];
    for (const [tambor, golpe] of Object.entries(golpes)) {
      const patron = tema.ritmo[tambor];
      if (patron) pasos.forEach((aqui, lugar) => { if (patron[lugar % porCompas] === 'x') aqui.push(golpe()); });
    }
  },
  // Contesta a la melodía una octava arriba y a contratiempo, solo cuando ella deja un hueco.
  adornos: ({ tema, pasos, paso }, timbre) => {
    for (const { paso: cuando, grado, octava, pasos: largo } of leeMelodia(tema)) {
      if (largo >= CORCHEAS_POR_NEGRA) canta(pasos[(cuando + largo - 1) % pasos.length], timbre, frecuenciaDe(tema, grado + TERCERA, octava + OCTAVA.adornos), paso, VOLUMEN.adornos);
    }
  },
};

/** ¿Ese timbre puede sentarse en esa silla? El ritmo es de lo que se golpea y lo demás, de lo que da notas. */
export const cabe = (silla, timbre) => Object.hasOwn(silla === 'ritmo' ? PERCUSIONES : TIMBRES, timbre);

/** La partitura del tema de una tierra para una banda: `banda` es { silla: timbre }. Lo que no cabe en su silla no suena. */
export function partituraDeLaBanda(tierra, banda) {
  const tema = TEMAS[tierra] || TEMAS[TEMA_DE_PASO], porCompas = tema.compas * CORCHEAS_POR_NEGRA, paso = 60 / tema.pulso / CORCHEAS_POR_NEGRA;
  const pasos = Array.from({ length: COMPASES * porCompas }, () => []);
  for (const silla of SILLAS) if (cabe(silla, banda[silla])) PARTES[silla]({ tema, pasos, paso, porCompas }, banda[silla]);
  return Object.freeze({ paso, porCompas, pasos: Object.freeze(pasos.map((sonidos) => Object.freeze(sonidos))) });
}

/** Lo que dura un tiempo de ese tema, en segundos: el paso con el que se mueve la banda en la página. */
export const pulsoDe = (tierra) => 60 / (TEMAS[tierra] || TEMAS[TEMA_DE_PASO]).pulso;
