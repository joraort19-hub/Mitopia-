/* Las ruedas de la suerte: qué premia cada una, cuántas vueltas quedan hoy y cómo se pinta su página.
   Las tres se giran en rueda.html: la del Gran Árbol sin pedir lugar y las otras dos en el suyo («?en=<lugar>»). */
import { daExperiencia } from '../cuenta/progreso.js';
import { palanca, porDoble } from './libro.js';
import { CASILLAS, laRueda, pintaElBoton, ponLaRueda } from './rueda-que-gira.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { miles, unoDe } from '../nucleo/numeros.js';
import { consulta, DATOS, PAGINA } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { da } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import DE_FABRICA from '../../../centro/datos/palancas.json' with { type: 'json' };

export const VUELTAS_AL_DIA = 3;
export const GRAN_ARBOL = 'arbol';

/* Los ocho lugares de una rueda: cuatro montos, algo de comer, nada, un pincel y el premio mayor. */
const COMIDA = 2;
const NADA = 4;
const PINCEL = 5;
const PREMIO_MAYOR = 7;

/* Cada rueda: dónde está, su dibujo (ver ruedas.js), qué da más seguido y cuánto pesa cada lugar en el sorteo (suman 100).
   Con cuenta en línea sortea el servidor, con estos mismos pesos (`rueda_girar`). */
export const RUEDAS = {
  arbol: {
    nombre: 'Rueda del Gran Árbol',
    dibujo: 'fantasia',
    da: 'Da más Mitopuntos.',
    pesos: [22, 18, 18, 10, 14, 10, 6, 2],
  },
  dulce: {
    nombre: 'Rueda de la Torre Dona',
    en: 'dulce-torre-dona',
    dibujo: 'dulce',
    da: 'Da comida más seguido.',
    pesos: [18, 12, 34, 8, 12, 8, 6, 2],
  },
  aurora: {
    nombre: 'Rueda del Carrito de la suerte',
    en: 'aurora-carrito-de-la-suerte',
    dibujo: 'neon',
    da: 'Da pinceles más seguido.',
    pesos: [20, 14, 12, 10, 12, 24, 6, 2],
  },
};

/** Cuál de las tres pide una dirección: su «en» trae el lugar o, en las de antes, solo la tierra («dulce»). */
export function ruedaDe(datos) {
  const [tierra] = (datos.get('en') || '').split('-');
  return Object.keys(RUEDAS).includes(tierra) ? tierra : GRAN_ARBOL;
}

/** Lo que una dirección lleva para abrir esta rueda y no otra. */
export const conSuLugar = rueda => (RUEDAS[rueda].en ? { en: RUEDAS[rueda].en } : {});

export function vueltasDeHoy(rueda) {
  const { ruedas, rueda: ultimoDia } = (partida && partida.clasico) || {};
  if (ruedas && ruedas.d === claveDelDia()) return ruedas.n[rueda] | 0;
  return rueda === GRAN_ARBOL && ultimoDia === claveDelDia() ? 1 : 0;
}

export const quedanVueltas = rueda => VUELTAS_AL_DIA - vueltasDeHoy(rueda);

/** Las vueltas de hoy, sumadas las tres ruedas. */
export function vueltasEnTodas() {
  return Object.keys(RUEDAS).reduce((suma, rueda) => suma + vueltasDeHoy(rueda), 0);
}

/** Deja anotado que hoy van `cuantas` vueltas en una rueda. */
export function anotaLasVueltas(rueda, cuantas) {
  const avance = partida.clasico;
  const deHoy = Object.fromEntries(Object.keys(RUEDAS).map(cada => [cada, vueltasDeHoy(cada)]));
  avance.ruedas = { d: claveDelDia(), n: { ...deHoy, [rueda]: cuantas } };
  if (rueda === GRAN_ARBOL && cuantas >= VUELTAS_AL_DIA) avance.rueda = claveDelDia();
}

export function cuantasLeQuedan(quedan) {
  return quedan > 0
    ? ` Te quedan ${quedan} de ${VUELTAS_AL_DIA} vueltas hoy en esta rueda.`
    : ` Ya usaste tus ${VUELTAS_AL_DIA} vueltas de hoy en esta rueda.`;
}

function sortea(pesos) {
  let queda = Math.random() * pesos.reduce((suma, peso) => suma + peso, 0);
  const lugar = pesos.findIndex(peso => (queda -= peso) < 0);
  return lugar < 0 ? 0 : lugar;
}

export function giraLaRueda(datos, mensajes) {
  const rueda = ruedaDe(datos);
  const { nombre, pesos } = RUEDAS[rueda];
  if (quedanVueltas(rueda) <= 0) {
    return [`Ya diste tus ${VUELTAS_AL_DIA} vueltas de hoy en la ${nombre}. ¡Vuelve mañana!`, 1];
  }
  const avance = partida.clasico;
  anotaLasVueltas(rueda, vueltasDeHoy(rueda) + 1);
  const lugar = sortea(pesos);
  const premio = premiosDeLaRueda()[lugar];
  let objeto;
  partida.coins += premio;
  if (lugar === COMIDA) {
    objeto = unoDe(Object.keys(DATOS.com).filter(clave => DATOS.com[clave][5] <= 4500));
    da(partida, `com:${objeto}`);
  }
  if (lugar === PINCEL) {
    objeto = unoDe(Object.keys(DATOS.pin).filter(clave => DATOS.pin[clave][1] <= 40000));
    da(partida, `pin:${objeto}`);
  }
  if (lugar === PREMIO_MAYOR) avance.ruedaGrande = 1;
  avance.ruedaRes = lugar;
  daExperiencia(2, mensajes);
  const dicho = dichoDeLaRueda(lugar, premio, objeto) + cuantasLeQuedan(quedanVueltas(rueda));
  return [dicho, 0, null, { gira: lugar, ...conSuLugar(rueda) }];
}

/** Quien llega con «?gira=<lugar>» ya giró: la rueda se detiene ahí y luego sale el aviso. */
function giraHastaLoQueSalio(lugar) {
  if (!laRueda || partida.clasico.ruedaRes !== lugar) return;
  const aviso = busca('#aviso');
  const casillas = CASILLAS.flatMap((uno, indice) => (uno === lugar ? [indice] : []));
  if (aviso) aviso.hidden = true;
  setTimeout(() => {
    laRueda.gira(unoDe(casillas), 4200).then(() => {
      if (aviso) aviso.hidden = false;
    });
  }, 150);
}

export function pintaRueda() {
  const rueda = busca('#rueda');
  if (!rueda) return;
  const moneda = '<i class="moneda" aria-hidden="true"></i>';
  const SIGNOS = [
    moneda,
    moneda,
    '<i class="ic ic-comida"></i>',
    moneda,
    '<i class="ic ic-nube"></i>',
    '<i class="ic ic-pincel"></i>',
    moneda,
    '<i class="ic ic-trofeo"></i>',
  ];
  const rebanadas = CASILLAS.map(lugar => `<b></b>${SIGNOS[lugar]}`);
  ponLaRueda(window.Rueda22 && Rueda22.crea(rueda, RUEDAS[ruedaDe(consulta)].dibujo, rebanadas));
  const rotula = () => rotulaLaRueda(rueda);
  rotula();
  addEventListener('mitopia-mundo', rotula);
  if (consulta.has('gira')) giraHastaLoQueSalio(+consulta.get('gira'));
  pintaElBoton();
}

export function ponLosSignosDeLaRueda() {
  const lista = ['estrella', 'estrella', 'comida', 'trofeo', 'triste', 'pincel', 'regalo', 'corazon'];
  todos('#rueda>span').forEach((elemento, indice) => {
    elemento.insertAdjacentHTML('afterbegin', signo(lista[indice] || 'estrella'));
  });
}

export function pintaLosPremios() {
  const ruedaDyn = PAGINA === 'rueda' && busca('#rueda-dyn');
  if (!ruedaDyn || busca('.premios240')) return;
  const { nombre, da, pesos } = RUEDAS[ruedaDe(consulta)];
  const renglones = pesos.map((peso, lugar) => `<li><b>${listaDePremios()[lugar]}</b> <span>${peso} %</span></li>`);
  ruedaDyn.insertAdjacentHTML(
    'afterend',
    `<details class="caja premios240"><summary>${signo('rueda')} Premios de la ${escapa(nombre)}</summary><div class="in"><ul>${renglones.join('')}</ul><p class="mini nota">${da} Cada rueda se gira ${VUELTAS_AL_DIA} veces al día.</p></div></details>`,
  );
}

/* los ocho lugares de la rueda, en Mitopuntos; 0 donde toca comida, pincel o nada */
export function premiosDeLaRueda() {
  const lista = palanca('rueda', DE_FABRICA.rueda).map(cada => cada * porDoble('ruedas'));
  return [lista[0], lista[1], 0, lista[2], 0, 0, lista[3], lista[4]];
}

export function dichoDeLaRueda(lugar, monto, objeto) {
  const gana = `anaste ${miles(monto)} Mitopuntos`;
  return [
    `G${gana}.`,
    `G${gana}.`,
    `Ganaste ${(DATOS.com[objeto] || [objeto])[0]}.`,
    `¡G${gana}!`,
    'La rueda se detuvo en «¡Nada!». Mañana tendrás más suerte.',
    `¡Ganaste el ${(DATOS.pin[objeto] || [objeto])[0]}!`,
    `¡¡G${gana}!!`,
    `¡¡PREMIO MAYOR!! G${gana}.`,
  ][lugar];
}

/* los ocho lugares, como los nombra la lista «Premios de la rueda» */
function listaDePremios() {
  return premiosDeLaRueda().map((premio, lugar) => {
    if (lugar === PREMIO_MAYOR) return `Premio mayor: ${miles(premio)} MP`;
    return premio
      ? `${miles(premio)} MP`
      : { [COMIDA]: 'Algo de comer', [NADA]: '¡Nada!', [PINCEL]: 'Un pincel' }[lugar];
  });
}

function rotulaLaRueda(rueda) {
  const lista = premiosDeLaRueda().map(miles);
  const dice = { ...lista, [COMIDA]: 'Comida', [NADA]: '¡Nada!', [PINCEL]: 'Pincel' };
  rueda.setAttribute(
    'aria-label',
    `Rueda de premios: ${[lista[0], lista[1], lista[3]].join(', ')} y ${lista[6]} Mitopuntos, algo de comer, un pincel, nada o el premio mayor de ${lista[7]} Mitopuntos`,
  );
  todos('.r22-disco>span>b', rueda).forEach((elemento, indice) => {
    elemento.textContent = dice[CASILLAS[indice]];
  });
  todos('.premios240 li b').forEach((elemento, lugar) => {
    elemento.textContent = listaDePremios()[lugar];
  });
}
