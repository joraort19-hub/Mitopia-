// Mitopía · paisaje sonoro: de qué está hecho el ambiente de cada lugar.
//
// Un ambiente tiene dos cosas:
//   fondos      lo que no para. O es ruido filtrado ({ color, filtro, corte, q }) o es un tono largo ({ grado, octava },
//               afinado con el tema de la tierra). `vaiven` lo hace crecer y bajar: cada cuántos segundos y, como
//               fracción de su valor, cuánto se mueven el volumen y el corte.
//   ruiditos    lo que pasa de vez en cuando: cada cuántos segundos (de aquí a aquí, al azar) y qué suena.
//   fuerza      cuánto se le sube para que todos se oigan parejo, un poco abajo de la música. No sale del oído de nadie:
//               se mide con «node muestra.cjs --ambientes», que dice qué tan fuerte se oye cada uno.
//
// Aquí se dice cómo suena un horno o una biblioteca. Qué página es un horno lo decide el portal (herramientas/portal/src/sonido/paisaje.js).
// Y a cada lugar se le cuela algo de su tierra (DE_LA_TIERRA): la misma biblioteca tiene burbujas en Coralina y viento en
// Draco.

import {
  bandera, brocha, burbujas, caja, campana, campanita, cascabel, chispa, costura, criatura, cuchara, destello, engrane, gaviota,
  gota, gotaConEco, grillo, hervor, loza, martillo, monedas, pagina, pajaro, pasos, resorte, sierra, tictac, tijera, trinquete,
  vapor, yunque,
} from './ruiditos.js';

const cada = (desde, hasta, suena) => Object.freeze({ cada: Object.freeze([desde, hasta]), suena });
const EN_PUNTO = (segundos, suena) => cada(segundos, segundos, suena);

// Los fondos que comparten varios lugares.
const VIENTO = { color: 'cafe', filtro: 'bandpass', corte: 420, q: 0.9, volumen: 0.075, vaiven: { segundos: 9, volumen: 0.6, corte: 0.45 } };
const VIENTO_ALTO = { ...VIENTO, corte: 300 };
const FUEGO = { color: 'cafe', filtro: 'lowpass', corte: 240, q: 0.7, volumen: 0.05, vaiven: { segundos: 2.3, volumen: 0.25 } };
const SALA = { color: 'cafe', filtro: 'lowpass', corte: 320, q: 0.5, volumen: 0.022 };
// Dos bandas de ruido que suben y bajan al paso de las sílabas: gente que platica, sin que se entienda nada.
const GENTE = [
  { color: 'rosa', filtro: 'bandpass', corte: 430, q: 1.1, volumen: 0.04, vaiven: { segundos: 1.3, volumen: 0.55, corte: 0.2 } },
  { color: 'rosa', filtro: 'bandpass', corte: 980, q: 1.4, volumen: 0.018, vaiven: { segundos: 0.9, volumen: 0.7, corte: 0.25 } },
];
const LENA = cada(0.07, 0.55, chispa);

export const AMBIENTES = Object.freeze({
  // ---------- al aire libre: los mapas ----------
  bosque: { fuerza: 1.5, fondos: [{ color: 'rosa', filtro: 'bandpass', corte: 1500, q: 0.6, volumen: 0.017, vaiven: { segundos: 7, volumen: 0.6 } }], ruiditos: [cada(1.6, 5, pajaro)] },
  mar: { fuerza: 0.8, fondos: [{ color: 'rosa', filtro: 'lowpass', corte: 700, q: 0.5, volumen: 0.055, vaiven: { segundos: 8, volumen: 0.75, corte: 0.35 } }], ruiditos: [cada(11, 26, gaviota)] },
  nevada: { fuerza: 0.7, fondos: [VIENTO], ruiditos: [cada(7, 15, cascabel)] },
  maquinas: { fuerza: 1, fondos: [{ color: 'cafe', filtro: 'lowpass', corte: 170, q: 0.8, volumen: 0.07, vaiven: { segundos: 1.6, volumen: 0.3 } }], ruiditos: [EN_PUNTO(0.8, engrane), cada(4, 8, vapor), cada(6, 13, yunque)] },
  submarino: { fuerza: 0.9, fondos: [{ color: 'cafe', filtro: 'lowpass', corte: 260, q: 0.8, volumen: 0.07, vaiven: { segundos: 6, volumen: 0.4, corte: 0.4 } }], ruiditos: [cada(1.4, 4, burbujas)] },
  ofrenda: { fuerza: 1.85, fondos: [{ ...FUEGO, volumen: 0.03 }], ruiditos: [cada(0.25, 1.3, chispa), cada(1.4, 3.6, grillo), cada(8, 16, campana)] },
  cumbre: { fuerza: 0.8, fondos: [VIENTO_ALTO, { grado: 1, octava: -1, volumen: 0.005, vaiven: { segundos: 11, volumen: 0.7 } }, { grado: 5, octava: -1, volumen: 0.004, vaiven: { segundos: 7, volumen: 0.7 } }], ruiditos: [cada(4, 9, bandera)] },
  golosinas: { fuerza: 1.8, fondos: [SALA], ruiditos: [cada(0.15, 0.7, hervor), cada(3, 7, resorte), cada(4, 9, campanita)] },
  plaza: { fuerza: 1.25, fondos: [...GENTE, { color: 'rosa', filtro: 'bandpass', corte: 2100, q: 0.7, volumen: 0.01 }], ruiditos: [cada(4, 9, pajaro), cada(5, 12, pasos)] },
  desierto: { fuerza: 0.95, fondos: [{ ...VIENTO, volumen: 0.05 }, { color: 'blanco', filtro: 'highpass', corte: 5200, q: 0.5, volumen: 0.005, vaiven: { segundos: 6, volumen: 0.9 } }], ruiditos: [cada(8, 17, campanita)] },

  // ---------- puertas adentro ----------
  horno: { fuerza: 1.3, fondos: [FUEGO], ruiditos: [LENA, cada(8, 16, campanita), cada(7, 14, loza)] },
  cocina: { fuerza: 1.95, fondos: [{ ...FUEGO, volumen: 0.035 }], ruiditos: [cada(0.12, 0.45, hervor), cada(5, 11, cuchara), cada(6, 13, loza)] },
  fonda: { fuerza: 1.2, fondos: GENTE, ruiditos: [cada(2, 5, loza), cada(5, 11, cuchara), cada(12, 24, campanita)] },
  monedas: { fuerza: 1.6, fondos: [SALA], ruiditos: [cada(1.8, 4.5, monedas), cada(11, 22, caja), cada(6, 13, pagina)] },
  mercado: { fuerza: 1.2, fondos: GENTE, ruiditos: [cada(4, 9, monedas), cada(9, 18, campanita), cada(6, 13, pasos)] },
  biblioteca: { fuerza: 1.95, fondos: [SALA], ruiditos: [EN_PUNTO(2, tictac), cada(5, 12, pagina)] },
  museo: { fuerza: 1.85, fondos: [{ ...SALA, volumen: 0.03 }], ruiditos: [cada(5, 11, pasos), cada(9, 19, destello)] },
  estrellas: { fuerza: 1.15, fondos: [{ grado: 1, octava: -1, volumen: 0.008, vaiven: { segundos: 9, volumen: 0.6 } }, { grado: 5, octava: -1, volumen: 0.006, vaiven: { segundos: 13, volumen: 0.6 } }, SALA], ruiditos: [cada(1.8, 5, destello)] },
  cueva: { fuerza: 1.45, fondos: [{ ...SALA, corte: 210, volumen: 0.05, vaiven: { segundos: 10, volumen: 0.5 } }], ruiditos: [cada(1.5, 4.5, gotaConEco)] },
  agua: { fuerza: 1.1, fondos: [{ color: 'rosa', filtro: 'bandpass', corte: 1050, q: 0.7, volumen: 0.03, vaiven: { segundos: 2.7, volumen: 0.25, corte: 0.15 } }, { color: 'blanco', filtro: 'bandpass', corte: 2700, q: 0.8, volumen: 0.008, vaiven: { segundos: 1.7, volumen: 0.4 } }], ruiditos: [cada(0.3, 1.2, gota)] },
  forja: { fuerza: 0.9, fondos: [{ ...FUEGO, volumen: 0.07 }], ruiditos: [LENA, cada(2.5, 6, yunque), cada(5, 11, vapor)] },
  taller: { fuerza: 1.75, fondos: [SALA], ruiditos: [cada(4, 8, sierra), cada(3, 7, martillo), cada(9, 18, pagina)] },
  costura: { fuerza: 1.8, fondos: [SALA], ruiditos: [cada(3.5, 8, costura), cada(4, 9, tijera), cada(12, 24, campanita)] },
  pintura: { fuerza: 2, fondos: [SALA], ruiditos: [cada(2, 5, brocha), cada(3, 8, gota), cada(8, 16, cuchara)] },
  feria: { fuerza: 1.15, fondos: GENTE, ruiditos: [cada(6, 12, trinquete), cada(5, 10, campanita), cada(7, 14, resorte)] },
  refugio: { fuerza: 2.2, fondos: [SALA], ruiditos: [cada(1.6, 4.5, criatura), cada(8, 16, pasos)] },
  hogar: { fuerza: 1.8, fondos: [{ ...FUEGO, volumen: 0.035 }], ruiditos: [cada(0.12, 0.9, chispa), EN_PUNTO(2, tictac)] },
});

/** Qué tan bajito se oye desde un lugar lo que pasa afuera. */
const DE_LEJOS = 0.45;

/** Lo que se cuela de cada tierra en sus lugares, de lejos y de vez en cuando. */
export const DE_LA_TIERRA = Object.freeze({
  isla: { fondos: [], ruiditos: [cada(7, 16, pajaro)] },
  aurora: { fondos: [VIENTO], ruiditos: [] },
  caldera: { fondos: [], ruiditos: [cada(7, 15, vapor), cada(12, 26, yunque)] },
  coralina: { fondos: [], ruiditos: [cada(2.5, 7, burbujas)] },
  cempasuchil: { fondos: [], ruiditos: [cada(12, 26, campana)] },
  draco: { fondos: [VIENTO_ALTO], ruiditos: [] },
  dulce: { fondos: [], ruiditos: [cada(6, 14, resorte)] },
  heroes: { fondos: [], ruiditos: [cada(10, 22, gaviota)] },
  oasis: { fondos: [{ ...VIENTO, volumen: 0.05 }], ruiditos: [] },
});

const deLejos = (algo) => ({ ...algo, volumen: algo.volumen * DE_LEJOS });

/** El ambiente completo de un sitio: el suyo y, en un 'lugar', lo de su tierra que él no tenga ya. En un 'mapa', solo el suyo. */
export function ambienteDe(cual, tierra, sitio) {
  const suyo = AMBIENTES[cual], afuera = sitio === 'lugar' && DE_LA_TIERRA[tierra];
  if (!afuera) return suyo;
  const yaSuena = ({ suena }) => suyo.ruiditos.some((ruidito) => ruidito.suena === suena);
  return {
    fuerza: suyo.fuerza,
    fondos: [...suyo.fondos, ...afuera.fondos.filter((fondo) => !suyo.fondos.includes(fondo)).map(deLejos)],
    ruiditos: [...suyo.ruiditos, ...afuera.ruiditos.filter((ruidito) => !yaSuena(ruidito)).map(({ cada: espera, suena }) => ({
      cada: espera, suena: (musica) => [suena(musica)].flat().map(deLejos),
    }))],
  };
}
