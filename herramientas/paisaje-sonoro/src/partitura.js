// Mitopía · paisaje sonoro: de un tema escrito (temas.js) saca qué suena en cada corchea.
//
// Aquí no suena nada: la partitura es la lista de sonidos de cada paso, y quien la recibe (el reproductor del portal
// o el sonido de los juegos) los manda a sus bocinas. Por eso se prueba sin navegador y los dos tocan lo mismo.
//
// Un tema tiene capas, y cada lugar deja oír más: en el mapa suena la base (el fondo y el bajo), dentro de un
// edificio entra la melodía y en un juego entra el ritmo. La racha de un juego suma además hasta tres adornos.
// Los pasos se cuentan con el reloj del mundo, no con el de la página: al cambiar de página el tema sigue donde iba.

import { MODOS, TEMAS, TEMA_DE_PASO } from './temas.js';

export const CORCHEAS_POR_NEGRA = 2;
export const COMPASES = 8;

/** Las capas de un tema, de la que siempre suena a la que pide estar más adentro. Los adornos son adorno, adorno + 1… */
export const CAPA = Object.freeze({ base: 0, melodia: 1, ritmo: 2, adorno: 3 });
/** Cuántos adornos puede sumar un juego encima de las tres capas. */
export const ADORNOS = 3;
/** Qué tan adentro estás: se oye toda capa menor que este número. Un disco se oye completo, con todos sus adornos. */
export const PROFUNDIDAD = Object.freeze({ mapa: 1, lugar: 2, juego: 3, disco: 3 + ADORNOS });

/** Cada voz es una suma de parciales: su onda, por cuánto multiplica la nota, su fuerza y cuánto dura de la nota. */
export const VOCES = Object.freeze({
  flauta: [{ onda: 'triangle', por: 1, fuerza: 1, largo: 1 }],
  campana: [{ onda: 'sine', por: 1, fuerza: 1, largo: 2.2 }, { onda: 'sine', por: 2, fuerza: 0.3, largo: 1 }, { onda: 'sine', por: 3, fuerza: 0.1, largo: 0.5 }],
  arpa: [{ onda: 'sine', por: 1, fuerza: 1, largo: 1.8 }, { onda: 'triangle', por: 2, fuerza: 0.18, largo: 0.6 }],
  metal: [{ onda: 'square', por: 1, fuerza: 0.45, largo: 0.8 }, { onda: 'triangle', por: 2, fuerza: 0.2, largo: 0.4 }],
  guitarra: [{ onda: 'triangle', por: 1, fuerza: 1, largo: 0.9 }, { onda: 'sawtooth', por: 1, fuerza: 0.18, largo: 0.35 }],
  organo: [{ onda: 'sine', por: 1, fuerza: 0.9, largo: 1.2 }, { onda: 'sawtooth', por: 1, fuerza: 0.16, largo: 1 }, { onda: 'sine', por: 2, fuerza: 0.2, largo: 1 }],
  cajita: [{ onda: 'sine', por: 2, fuerza: 0.9, largo: 1.4 }, { onda: 'triangle', por: 1, fuerza: 0.35, largo: 0.6 }],
  trompeta: [{ onda: 'square', por: 1, fuerza: 0.4, largo: 0.9 }, { onda: 'sawtooth', por: 1, fuerza: 0.2, largo: 0.7 }],
  caramillo: [{ onda: 'triangle', por: 1, fuerza: 0.5, largo: 1 }, { onda: 'sawtooth', por: 1, fuerza: 0.34, largo: 0.9 }],
});

const COLCHONES = Object.freeze({ triada: [0, 2, 4], quinta: [0, 4] });
const TAMBORES = ['grave', 'palma', 'agudo'];

// El bajo lleva una parcial una octava arriba: la bocina de un celular no alcanza a dar su nota grave.
const BAJO = Object.freeze([{ onda: 'sine', por: 1, fuerza: 1, largo: 1 }, { onda: 'triangle', por: 2, fuerza: 0.35, largo: 0.7 }]);
const VOLUMEN = Object.freeze({ melodia: 0.04, colchon: 0.015, bajo: 0.05, rasgueo: 0.012, brillo: 0.014, tercera: 0.014 });
const OCTAVA = Object.freeze({ colchon: -1, bajo: -2, brillo: 1 });
const DURA = Object.freeze({ bajo: 2 * CORCHEAS_POR_NEGRA, rasgueo: 0.8, brillo: 0.7, tercera: 0.8 });   // en pasos
const QUINTA = 4, TERCERA = 2;

/** Un sonido de la partitura. Todos tienen los mismos campos: una nota lleva frecuencia y onda; un soplo de ruido, corte. */
export const nota = (capa, frecuencia, dura, onda, volumen, desliza = 0) => Object.freeze({ capa, ruido: false, frecuencia, dura, onda, volumen, desliza, corte: 0 });
export const soplo = (capa, dura, volumen, corte) => Object.freeze({ capa, ruido: true, frecuencia: 0, dura, onda: '', volumen, desliza: 0, corte });

const GOLPE = Object.freeze({
  grave: (capa) => nota(capa, 118, 0.24, 'sine', 0.085, 0.36),
  palma: (capa) => soplo(capa, 0.09, 0.034, 2300),
  agudo: (capa) => soplo(capa, 0.04, 0.02, 7200),
});

/** Frecuencia de un grado de la escala del tema (1 es la tónica y 8 la tónica de arriba), más octavas enteras. */
export function frecuenciaDe(tema, grado, octava = 0) {
  const escala = MODOS[tema.modo], indice = grado - 1, vuelta = Math.floor(indice / escala.length);
  return tema.tonica * 2 ** ((escala[indice - vuelta * escala.length] + 12 * (vuelta + octava)) / 12);
}

/** Los grados de las notas del acorde que nace en un grado, del 1 al 7. */
export const notasDelAcorde = (grado) => COLCHONES.triada.map((salto) => ((grado - 1 + salto) % 7) + 1);

const FICHA = /^([1-7])([',]*)$/;
const cuantas = (texto, letra) => texto.split(letra).length - 1;

/** Lee la melodía escrita: sus notas en orden, cada una con el paso donde empieza, su grado, su octava y sus pasos. */
export function leeMelodia(tema) {
  const porCompas = tema.compas * CORCHEAS_POR_NEGRA, notas = [];
  let abierta = null;
  tema.melodia.forEach((compas, numero) => {
    const fichas = compas.trim().split(/\s+/), donde = `«${tema.nombre}», compás ${numero + 1}`;
    if (fichas.length !== porCompas) throw new Error(`${donde}: trae ${fichas.length} fichas y su compás pide ${porCompas}`);
    fichas.forEach((ficha, i) => {
      if (ficha === '-') {
        if (!abierta) throw new Error(`${donde}: un «-» necesita una nota que alargar`);
        abierta.pasos++;
        return;
      }
      abierta = null;
      if (ficha === '.') return;
      const leida = FICHA.exec(ficha);
      if (!leida) throw new Error(`${donde}: no entiendo la ficha «${ficha}»`);
      abierta = { paso: numero * porCompas + i, grado: +leida[1], octava: cuantas(leida[2], "'") - cuantas(leida[2], ','), pasos: 1 };
      notas.push(abierta);
    });
  });
  return notas;
}

function revisa(tema, porCompas) {
  const falla = (que) => { throw new Error(`«${tema.nombre}»: ${que}`); };
  if (!MODOS[tema.modo]) falla(`no conozco el modo «${tema.modo}»`);
  if (!VOCES[tema.voz]) falla(`no conozco la voz «${tema.voz}»`);
  if (!COLCHONES[tema.colchon]) falla(`no conozco el colchón «${tema.colchon}»`);
  if (tema.acordes.length !== COMPASES || tema.melodia.length !== COMPASES) falla(`un tema lleva ${COMPASES} compases de acordes y de melodía`);
  for (const [tambor, patron] of Object.entries(tema.ritmo)) {
    if (tambor !== 'rasgueo' && !GOLPE[tambor]) falla(`no conozco el tambor «${tambor}»`);
    if (patron.length !== porCompas || /[^x.]/.test(patron)) falla(`el ritmo «${tambor}» lleva ${porCompas} fichas, de x o de punto`);
  }
}

/** La base: en cada compás, el colchón de su acorde y el bajo en el primer tiempo. */
function ponLaBase(tema, pasos, paso, porCompas) {
  tema.acordes.forEach((grado, compas) => {
    const aqui = pasos[compas * porCompas];
    for (const salto of COLCHONES[tema.colchon]) aqui.push(nota(CAPA.base, frecuenciaDe(tema, grado + salto, OCTAVA.colchon), porCompas * paso, 'sine', VOLUMEN.colchon));
    ponElBajo(tema, aqui, CAPA.base, grado, paso);
  });
}

function ponElBajo(tema, aqui, capa, grado, paso) {
  const frecuencia = frecuenciaDe(tema, grado, OCTAVA.bajo);
  for (const parcial of BAJO) aqui.push(nota(capa, frecuencia * parcial.por, DURA.bajo * paso * parcial.largo, parcial.onda, VOLUMEN.bajo * parcial.fuerza));
}

/** La melodía con su voz, y encima sus dos adornos: el brillo una octava arriba y la tercera que la acompaña. */
function ponLaMelodia(tema, pasos, paso) {
  for (const { paso: cuando, grado, octava, pasos: largo } of leeMelodia(tema)) {
    const aqui = pasos[cuando], frecuencia = frecuenciaDe(tema, grado, octava);
    for (const parcial of VOCES[tema.voz]) aqui.push(nota(CAPA.melodia, frecuencia * parcial.por, largo * paso * parcial.largo, parcial.onda, VOLUMEN.melodia * parcial.fuerza));
    aqui.push(nota(CAPA.adorno + 1, frecuenciaDe(tema, grado, octava + OCTAVA.brillo), DURA.brillo * paso, 'sine', VOLUMEN.brillo));
    aqui.push(nota(CAPA.adorno + 2, frecuenciaDe(tema, grado + TERCERA, octava), largo * paso * DURA.tercera, 'triangle', VOLUMEN.tercera));
  }
}

/** El ritmo: los tambores del tema, su rasgueo y, si el compás es de cuatro, el bajo que camina a la quinta. */
function ponElRitmo(tema, pasos, paso, porCompas) {
  const aMedioCompas = tema.compas % 2 ? -1 : porCompas / 2;
  tema.acordes.forEach((grado, compas) => {
    for (let i = 0; i < porCompas; i++) {
      const aqui = pasos[compas * porCompas + i];
      for (const tambor of TAMBORES) if (tema.ritmo[tambor] && tema.ritmo[tambor][i] === 'x') aqui.push(GOLPE[tambor](CAPA.ritmo));
      if (tema.ritmo.rasgueo && tema.ritmo.rasgueo[i] === 'x') {
        for (const salto of COLCHONES.triada) aqui.push(nota(CAPA.ritmo, frecuenciaDe(tema, grado + salto, OCTAVA.colchon), DURA.rasgueo * paso, 'triangle', VOLUMEN.rasgueo));
      }
      if (i === aMedioCompas) ponElBajo(tema, aqui, CAPA.ritmo, grado + QUINTA, paso);
      if (i % CORCHEAS_POR_NEGRA) aqui.push(GOLPE.agudo(CAPA.adorno));   // el primer adorno: la sonaja a contratiempo
    }
  });
}

/** La partitura de un tema: `pasos[i]` son los sonidos de la corchea i, y `paso`, los segundos que dura cada una. */
export function partitura(tema) {
  const porCompas = tema.compas * CORCHEAS_POR_NEGRA, paso = 60 / tema.pulso / CORCHEAS_POR_NEGRA;
  revisa(tema, porCompas);
  const pasos = Array.from({ length: COMPASES * porCompas }, () => []);
  ponLaBase(tema, pasos, paso, porCompas);
  ponLaMelodia(tema, pasos, paso);
  ponElRitmo(tema, pasos, paso, porCompas);
  return Object.freeze({ paso, porCompas, pasos: Object.freeze(pasos.map((sonidos) => Object.freeze(sonidos))) });
}

const escritas = new Map();

/** La partitura de una tierra, ya escrita una sola vez. Una tierra sin tema toca el del mapa del mundo. */
export function partituraDe(tierra) {
  const id = TEMAS[tierra] ? tierra : TEMA_DE_PASO;
  if (!escritas.has(id)) escritas.set(id, partitura(TEMAS[id]));
  return escritas.get(id);
}

/** Cuántas corcheas de esta partitura han pasado en el mundo hasta ese instante (en milisegundos del reloj). */
export const corcheasHasta = (partitura, instante) => Math.floor(instante / 1000 / partitura.paso);

/** En qué paso de la vuelta va la partitura en ese instante. */
export const pasoDelReloj = (partitura, instante) => corcheasHasta(partitura, instante) % partitura.pasos.length;
