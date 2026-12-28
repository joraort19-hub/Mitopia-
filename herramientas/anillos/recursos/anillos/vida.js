// Mitopía · Los Anillos del Gran Árbol: lo que está pasando ahora mismo.
//
// El día de Mitopía se decide con su fecha: cuatro historias que avanzan de paso en paso, lo que se ve a cada hora y lo
// que se comenta de la versión más nueva. Todo el mundo ve lo mismo a la misma hora, con internet o sin él, y lo que pasó
// mientras no estabas también pasó. Este archivo no toca la página.
import { diasEntre, masDias } from './reglas.js';

const PRIMER_DIA = '2026-12-01';
const HISTORIAS_AL_DIA = 4;
const DE_CADA_RATO = 2;                       // cuántas cosas sueltas se ven en cada parte del día
const RATOS = [['madrugada', 0, 6], ['manana', 6, 12], ['tarde', 12, 19], ['noche', 19, 24]];
const DIAS_DE_NOVEDAD = 5;                   // cuánto se habla de una versión nueva
const DIAS_DE_MEMORIA = 30;                  // hasta cuándo se busca lo último que pasó en un lugar

/** Azar que siempre sale igual para la misma semilla: una función que da números de 0 a 1. */
export function azarDe(semilla) {
  let estado = 2166136261;
  for (let lugar = 0; lugar < semilla.length; lugar++) estado = Math.imul(estado ^ semilla.charCodeAt(lugar), 16777619);
  return () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let mezcla = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    mezcla = (mezcla + Math.imul(mezcla ^ (mezcla >>> 7), 61 | mezcla)) ^ mezcla;
    return ((mezcla ^ (mezcla >>> 14)) >>> 0) / 4294967296;
  };
}

function revuelto(lista, azar) {
  const cartas = lista.slice();
  for (let quedan = cartas.length - 1; quedan > 0; quedan--) {
    const otra = Math.floor(azar() * (quedan + 1));
    [cartas[quedan], cartas[otra]] = [cartas[otra], cartas[quedan]];
  }
  return cartas;
}

/** Reparte una lista en días sin repetir hasta que se acaba: lo que le toca al día `numero`, de `cuantos` en `cuantos`. */
function loDelDia(lista, cuantos, numero, nombre) {
  const vuelta = Math.floor(lista.length / cuantos), vez = Math.floor(numero / vuelta), lugar = numero - vez * vuelta;
  return revuelto(lista, azarDe(`${nombre}${vez}`)).slice(lugar * cuantos, (lugar + 1) * cuantos);
}

/**
 * Todo lo que pasa en Mitopía ese día, en orden: [{ dia, minuto, lugar, texto }].
 * `vida` es el contenido de sucesos.js y `nuevo` el anillo más nuevo ({ f: fecha, t: título }).
 */
export function loQuePasaEl(dia, vida, nuevo) {
  const numero = diasEntre(PRIMER_DIA, dia), azar = azarDe(`dia${dia}`), pasa = [];
  const anota = (minuto, [lugar, texto]) => pasa.push({ dia, minuto: Math.min(1439, Math.floor(minuto)), lugar, texto });

  for (const { pasos } of loDelDia(vida.historias, HISTORIAS_AL_DIA, numero, 'historias')) {
    let minuto = 390 + azar() * 420;                             // empiezan entre las 6:30 a. m. y la 1:30 p. m.
    for (const paso of pasos) {
      anota(minuto, paso);
      minuto += 50 + azar() * 130;
    }
  }
  for (const [rato, desde, hasta] of RATOS) {
    const tramo = (hasta - desde) * 60 / DE_CADA_RATO;
    loDelDia(vida.del_dia[rato], DE_CADA_RATO, numero, rato)
      .forEach((suelta, cual) => anota(desde * 60 + tramo * (cual + 0.1 + azar() * 0.8), suelta));
  }
  const edad = diasEntre(nuevo.f, dia);
  if (edad >= 0 && edad < DIAS_DE_NOVEDAD) {
    const [lugar, texto] = vida.de_la_version[edad % vida.de_la_version.length];
    anota(600 + azar() * 600, [lugar, texto.replace('{titulo}', nuevo.t)]);
  }
  return pasa.sort((una, otra) => una.minuto - otra.minuto);
}

/** Lo último que pasó hasta ese momento (`cuando` sale de `enMitopia`), lo más nuevo primero, con `hace` en minutos. */
export function loUltimo(cuando, vida, nuevo, cuantas) {
  const { dia, minuto } = cuando;
  return [...loQuePasaEl(masDias(dia, -1), vida, nuevo), ...loQuePasaEl(dia, vida, nuevo)]
    .map((suceso) => ({ ...suceso, hace: minuto - suceso.minuto + (suceso.dia === dia ? 0 : 1440) }))
    .filter(({ hace }) => hace >= 0)
    .slice(-cuantas)
    .reverse();
}

/** Lo último que pasó en alguno de esos lugares (`esAhi(lugar)`), aunque haya sido hace días. */
export function loUltimoAhi(cuando, vida, nuevo, esAhi) {
  for (let dias = 0; dias < DIAS_DE_MEMORIA; dias++) {
    const suceso = loQuePasaEl(masDias(cuando.dia, -dias), vida, nuevo).reverse().find(({ lugar, minuto }) => esAhi(lugar) && (dias || minuto <= cuando.minuto));
    if (suceso) return { ...suceso, hace: cuando.minuto - suceso.minuto + dias * 1440 };
  }
  return null;
}

/** En cuántos minutos pasa lo que sigue. */
export function faltaParaLoQueSigue({ dia, minuto }, vida, nuevo) {
  const hoy = loQuePasaEl(dia, vida, nuevo).find((suceso) => suceso.minuto > minuto);
  return hoy ? hoy.minuto - minuto : 1440 - minuto + loQuePasaEl(masDias(dia, 1), vida, nuevo)[0].minuto;
}

/** «ahorita», «hace 12 min», «hace 3 h», «ayer», «hace 4 días». */
export function haceCuanto(minutos) {
  if (minutos < 3) return 'ahorita';
  if (minutos < 60) return `hace ${minutos} min`;
  if (minutos < 1440) return `hace ${Math.floor(minutos / 60)} h`;
  return minutos < 2880 ? 'ayer' : `hace ${Math.floor(minutos / 1440)} días`;
}
