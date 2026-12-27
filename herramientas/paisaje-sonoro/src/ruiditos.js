// Mitopía · paisaje sonoro: los ruiditos de los ambientes. Un pájaro, una moneda que cae, la campanita del mostrador.
//
// Un ruidito es una función que recibe { azar, nota } y devuelve sus sonidos, cada uno con el segundo en que entra
// contado desde que empieza el ruidito (`en`). No toca nada: lo programa el ambientador. Cada vez sale un poco distinto,
// porque lo que se repite igual deja de oírse como un lugar y empieza a oírse como una máquina.
//
//   azar()               un número al azar de 0 a 1 (las pruebas le dan uno fijo)
//   nota(grado, octava)  la frecuencia de ese grado en la escala del tema de la tierra: lo que tiene altura (campanas,
//                        destellos) va afinado con la música, para que no desentonen si suenan juntos

const ECO = Object.freeze([1, 0.45, 0.2, 0.09]);      // la fuerza de un sonido y de sus tres repeticiones en un lugar hueco
const GRADOS_DE_CAMPANA = [1, 3, 5];                  // las notas del acorde de casa

const entre = (azar, desde, hasta) => desde + (hasta - desde) * azar();
const cuantos = (azar, desde, hasta) => Math.floor(entre(azar, desde, hasta + 1));
const unoDe = (azar, lista) => lista[Math.floor(azar() * lista.length)];
const veces = (cuantas, arma) => Array.from({ length: cuantas }, (_, i) => arma(i)).flat();

/** Algo con altura. `desliza` lo lleva a esa fracción de su frecuencia mientras suena. */
const tono = (en, frecuencia, dura, volumen, { onda = 'sine', desliza = 0 } = {}) => ({ en, ruido: false, frecuencia, dura, onda, volumen, desliza });
/** Un soplo de ruido. Su duración sale de una lista corta en cada ruidito: el ruido de cada duración se guarda. */
const soplo = (en, dura, volumen, corte, filtro = 'lowpass') => ({ en, ruido: true, dura, volumen, corte, filtro });

// ---------- al aire libre ----------

export function pajaro({ azar }) {
  const altura = entre(azar, 2200, 3500);
  return veces(cuantos(azar, 2, 4), (i) => tono(i * 0.13, altura * entre(azar, 0.9, 1.12), 0.09, 0.02, { desliza: unoDe(azar, [1.3, 1.22, 0.8]) }));
}

export function gaviota({ azar }) {
  const altura = entre(azar, 1100, 1350);
  return veces(cuantos(azar, 2, 3), (i) => tono(i * 0.44, altura * (1 - i * 0.04), 0.36, 0.011 - i * 0.002, { onda: 'triangle', desliza: 0.7 }));
}

export function grillo({ azar }) {
  const altura = entre(azar, 4100, 4400);
  return veces(4, (i) => tono(i * 0.06, altura, 0.04, 0.007));
}

/** Los cascabeles de un trineo que pasa lejos. */
export const cascabel = ({ azar }) => veces(cuantos(azar, 4, 7), (i) => [
  soplo(i * 0.19, 0.06, 0.012, 6500, 'highpass'),
  tono(i * 0.19, 5200 * entre(azar, 0.97, 1.03), 0.07, 0.004),
]);

/** Una bandera que el viento sacude. */
export const bandera = ({ azar }) => veces(cuantos(azar, 2, 4), (i) => soplo(i * 0.13, 0.1, 0.05 - i * 0.008, 620));

// ---------- agua ----------

export const burbujas = ({ azar }) => {
  let en = 0;
  return veces(cuantos(azar, 3, 7), () => {
    en += entre(azar, 0.05, 0.13);
    return tono(en, entre(azar, 320, 720), 0.08, 0.02, { desliza: 1.9 });
  });
};

/** Una gota que cae en un charco. */
export const gota = ({ azar }) => tono(0, entre(azar, 800, 1300), 0.07, 0.02, { desliza: 1.7 });

/** La misma gota en una cueva: el eco la devuelve tres veces. */
export function gotaConEco({ azar }) {
  const altura = entre(azar, 700, 1200);
  return ECO.map((fuerza, i) => tono(i * 0.31, altura, 0.09, 0.034 * fuerza, { desliza: 1.6 }));
}

/** Lo que revienta en una olla que hierve despacio. */
export const hervor = ({ azar }) => tono(0, entre(azar, 130, 250), 0.08, entre(azar, 0.012, 0.028), { desliza: 1.55 });

// ---------- fuego y máquinas ----------

/** Un tronido de la leña. */
export const chispa = ({ azar }) => soplo(0, unoDe(azar, [0.01, 0.016, 0.026]), entre(azar, 0.01, 0.045), entre(azar, 2200, 5600), 'bandpass');

export function yunque({ azar }) {
  const PARCIALES = [[1, 0.013], [1.51, 0.009], [2.37, 0.006], [3.1, 0.003]], altura = entre(azar, 1080, 1260);
  return [[0, 1], [0.46, 0.55]].flatMap(([en, fuerza]) => [
    soplo(en, 0.02, 0.03 * fuerza, 3000),
    ...PARCIALES.map(([por, volumen]) => tono(en, altura * por, 0.62 / por, volumen * fuerza, { onda: 'triangle' })),
  ]);
}

export const vapor = ({ azar }) => soplo(0, unoDe(azar, [0.7, 1.1]), 0.016, 2800, 'highpass');

/** Un diente de un engrane grande: siempre igual y siempre a tiempo. */
export const engrane = () => [soplo(0, 0.018, 0.045, 1500, 'bandpass'), tono(0, 165, 0.05, 0.014, { onda: 'triangle' })];

// ---------- campanas y destellos (afinados con la música) ----------

/** La campanita de un mostrador. Las parciales de una campana no son múltiplos enteros: por eso suena a metal. */
export function campanita({ azar, nota }) {
  const altura = nota(unoDe(azar, GRADOS_DE_CAMPANA), 2);
  return [tono(0, altura, 1.4, 0.013), tono(0, altura * 2.76, 0.6, 0.004), tono(0, altura * 5.4, 0.25, 0.0015)];
}

/** Una campana de torre, lejos. */
export function campana({ azar, nota }) {
  const altura = nota(unoDe(azar, [1, 5]), -1);
  return [tono(0, altura, 3.2, 0.024), tono(0, altura * 2, 2.2, 0.012), tono(0, altura * 2.76, 1.2, 0.005)];
}

/** Una estrella que parpadea, con su eco. */
export function destello({ azar, nota }) {
  const altura = nota(unoDe(azar, [1, 3, 5, 6]), unoDe(azar, [1, 2]));
  return ECO.slice(0, 3).map((fuerza, i) => tono(i * 0.34, altura, 1.5, 0.012 * fuerza));
}

// ---------- la gente y sus oficios ----------

/** Monedas que caen sobre la mesa. */
export const monedas = ({ azar }) => {
  let en = 0;
  return veces(cuantos(azar, 2, 5), () => {
    en += entre(azar, 0.05, 0.12);
    const altura = entre(azar, 2500, 3300);
    return [tono(en, altura, 0.17, 0.011), tono(en, altura * 1.48, 0.1, 0.006)];
  });
};

/** La caja registradora: corre el cajón y da su campanada. */
export const caja = ({ nota }) => [
  soplo(0, 0.18, 0.05, 800), tono(0.2, nota(5, 1), 0.7, 0.013, { onda: 'triangle' }), tono(0.2, nota(5, 2), 0.4, 0.006),
];

export const pagina = () => [soplo(0, 0.3, 0.026, 3000, 'bandpass'), soplo(0.22, 0.14, 0.015, 2200, 'bandpass')];

/** Un reloj de pared: tic y, un segundo después, tac. Se pide cada dos segundos en punto. */
export const tictac = () => [
  soplo(0, 0.014, 0.05, 3400, 'bandpass'), tono(0, 1850, 0.025, 0.004), soplo(1, 0.014, 0.045, 2300, 'bandpass'), tono(1, 1420, 0.025, 0.004),
];

/** Platos y tazas que se tocan. */
export const loza = ({ azar }) => veces(cuantos(azar, 1, 3), (i) => {
  const altura = entre(azar, 2600, 3400);
  return [tono(i * 0.11, altura, 0.1, 0.008), tono(i * 0.11, altura * 1.42, 0.06, 0.005)];
});

/** Una cuchara que da vueltas en una taza. */
export function cuchara({ azar }) {
  const altura = entre(azar, 2900, 3400);
  return veces(cuantos(azar, 3, 6), (i) => tono(i * 0.15, altura * (i % 2 ? 1.04 : 1), 0.07, 0.006));
}

export const sierra = ({ azar }) => veces(cuantos(azar, 3, 5), (i) => soplo(i * 0.31, 0.24, 0.018, i % 2 ? 2400 : 1700, 'bandpass'));

export const martillo = ({ azar }) => veces(cuantos(azar, 2, 4), (i) => [soplo(i * 0.38, 0.03, 0.06, 1500), tono(i * 0.38, 185, 0.08, 0.026)]);

/** Una costura corrida en la máquina de pedal. */
export const costura = ({ azar }) => veces(cuantos(azar, 10, 18), (i) => soplo(i * 0.075, 0.014, 0.026, 2600, 'bandpass'));

export const tijera = ({ azar }) => veces(cuantos(azar, 2, 3), (i) => [soplo(i * 0.34, 0.06, 0.016, 4200, 'highpass'), soplo(i * 0.34 + 0.08, 0.03, 0.02, 5200, 'highpass')]);

/** Un pincel ancho sobre la tela: va y viene. */
export const brocha = ({ azar }) => veces(cuantos(azar, 2, 3), (i) => soplo(i * 0.44, 0.38, 0.018, i % 2 ? 1900 : 1450, 'bandpass'));

/** La lengüeta de la rueda de la feria, cada vez más despacio hasta parar. */
export function trinquete({ azar }) {
  const FRENA = 1.17;
  let en = 0, espera = entre(azar, 0.05, 0.065);
  return veces(14, () => {
    en += espera;
    espera *= FRENA;
    return [soplo(en, 0.012, 0.035, 2600, 'bandpass'), tono(en, 1250, 0.03, 0.007, { onda: 'triangle' })];
  });
}

/** Alguien camina al fondo de una sala grande. */
export const pasos = ({ azar }) => veces(cuantos(azar, 3, 5), (i) => ECO.slice(0, 2).map((fuerza, eco) => soplo(i * 0.64 + eco * 0.17, 0.05, 0.05 * fuerza, i % 2 ? 520 : 430)));

/** Una criatura que platica sola. */
export function criatura({ azar }) {
  const altura = entre(azar, 560, 920);
  return [
    tono(0, altura, 0.14, 0.015, { onda: 'triangle', desliza: 1.45 }),
    ...(azar() < 0.6 ? [tono(0.19, altura * 1.4, 0.16, 0.013, { onda: 'triangle', desliza: 0.75 })] : []),
  ];
}

/** Un resorte de caramelo. */
export const resorte = ({ azar }) => tono(0, entre(azar, 210, 290), 0.22, 0.02, { onda: 'triangle', desliza: 2.1 });
