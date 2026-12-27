/* Lo que cada tierra lleva: visitas, estampas, secreto del día y escudo. */
import { clasico, escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { busca, signo } from '../nucleo/dom.js';
import { azarDe } from '../nucleo/numeros.js';
import {
  anotaLaEstampaNueva,
  conLugar,
  cuantasTierras,
  estampaNueva,
  PAGINA,
  TIERRA,
  TIERRAS,
} from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { partida } from '../partida/partida.js';

export function recogeElHuevo(datos, mensajes) {
  if (!TIERRA) {
    return ['Aquí no hay nada escondido.', 1];
  }
  const avance = partida.clasico;
  avance.huevos = avance.huevos || {};
  if (avance.huevos[TIERRA]) {
    return ['Ya encontraste la sorpresa de esta tierra.', 1];
  }
  avance.huevos[TIERRA] = Date.now();
  partida.coins += 3000;
  daExperiencia(3, mensajes);
  const cuantas = cuantasTierras(avance.huevos);
  return [
    `¡Encontraste la sorpresa escondida ${conLugar('de', TIERRA)}! Ganaste 3,000 Mitopuntos. Llevas ${cuantas} de ${Object.keys(TIERRAS).length}.`,
  ];
}

export function completaLaVitrina(respuesta) {
  const avance = clasico();
  if (cuantasTierras(avance.huevos) >= Object.keys(TIERRAS).length && !avance.vitrina) {
    avance.vitrina = Date.now();
    partida.coins += 50000;
    respuesta[0] += ' ¡Completaste la vitrina de las 9 sorpresas! Premio: 50,000 Mitopuntos.';
  }
}

export function cuentaLaVisita() {
  const avance = clasico();
  if (!avance || !TIERRA) {
    return 0;
  }
  avance.visTie = avance.visTie || {};
  avance.visTieD = avance.visTieD || {};
  if (avance.visTieD[TIERRA] !== claveDelDia()) {
    avance.visTieD[TIERRA] = claveDelDia();
    avance.visTie[TIERRA] = (avance.visTie[TIERRA] | 0) + 1;
    avance.visTieF = avance.visTieF || {};
    avance.visTieF[TIERRA] ||= claveDelDia();
    const estampas = (avance.estampas = avance.estampas || {});
    const lista = (estampas[TIERRA] = estampas[TIERRA] || []);
    const faltan = [1, 2, 3, 4].filter(cada => lista.indexOf(cada) < 0);
    if (faltan.length) {
      anotaLaEstampaNueva(faltan[Math.floor(Math.random() * faltan.length)]);
      lista.push(estampaNueva);
    }
  }
  return avance.visTie[TIERRA];
}

const TIERRAS_DE_AGUA = {
  arrecife: 1,
  caracolas: 1,
  turquesa: 1,
  errante: 1,
  estanque: 1,
  pantano: 1,
  selva: 1,
  nieve: 1,
  polonorte: 1,
};

export function descubreElSecreto() {
  const secreto = secretoDeAqui();
  const avance = partida.clasico;
  if (secreto) {
    avance.secretos = avance.secretos || {};
    if (avance.secretos[secreto[0]]) {
      return ['Ya descubriste este secreto.', 1];
    } else {
      avance.secretos[secreto[0]] = claveDelDia();
      partida.coins += 15000;
      escribeEnElDiario('Descubrimos un secreto.');
      return [`¡Secreto descubierto! ${secreto[2]} Ganaste 15,000 Mitopuntos.`];
    }
  } else {
    return ['Aquí no hay nada escondido ahora.', 1];
  }
}

const SECRETOS_DEL_LUGAR = [
  [
    'isla-niebla',
    'isla',
    'El Gran Árbol deja caer una hoja dorada justo en tu mano.',
    function () {
      return azarDe(`hoja-dorada${claveDelDia()}`)() < 0.1;
    },
  ],
];

function secretoDeAqui() {
  for (let cuenta = 0; cuenta < SECRETOS_DEL_LUGAR.length; cuenta++) {
    const secreto = SECRETOS_DEL_LUGAR[cuenta];
    if (secreto[1] === PAGINA && secreto[3]()) {
      return secreto;
    }
  }
  return null;
}

export function ponElSecretoDelDia() {
  const secreto = secretoDeAqui();
  const mapa = busca('.mapa');
  if (cuentaId && secreto && mapa && !(partida.clasico.secretos || {})[secreto[0]]) {
    mapa.insertAdjacentHTML(
      'afterend',
      `<p class="centro"><a class="secreto" href="isla.html?accion=secreto" aria-label="Algo brilla por aquí">${signo('estrella')}</a></p>`,
    );
  }
}

const SUELO_DE_TIERRA = {
  nieve: 'hielo',
  escarcha: 'hielo',
  polonorte: 'hielo',
  arrecife: 'coral',
  caracolas: 'coral',
  turquesa: 'coral',
  volcan: 'roca',
  desierto: 'roca',
  olimpo: 'roca',
  doradas: 'roca',
  cristal: 'roca',
  espacio: 'roca',
  neon: '',
  juguetes: '',
};

export function motivoDe(clave) {
  if (TIERRAS_DE_AGUA[clave] && !SUELO_DE_TIERRA[clave]) {
    return 'olas';
  } else if (SUELO_DE_TIERRA[clave] === 'hielo') {
    return 'copos';
  } else if (SUELO_DE_TIERRA[clave] === 'coral') {
    return 'olas';
  } else if (SUELO_DE_TIERRA[clave] === 'roca' || SUELO_DE_TIERRA[clave] === '') {
    return 'grecas';
  } else {
    return 'hojas';
  }
}

/*@LEGIBLE */
/* Escudos de las tierras (ilustraciones de JROV en img/escudos/).
   escudo(tierra, lado) devuelve la imagen del escudo lista para ir dentro de una cadena de HTML; «lado» es su
   tamaño en pantalla, en px. Una tierra sin escudo no pinta nada, así que se puede llamar con datos que llegan de fuera. */
export function escudo(tierra, lado) {
  const CON_ESCUDO = [
    'aurora',
    'caldera',
    'cempasuchil',
    'central',
    'coralina',
    'draco',
    'dulce',
    'heroes',
    'isla',
    'oasis',
  ];
  if (CON_ESCUDO.indexOf(tierra) < 0) return '';
  const base = `img/escudos/esc-${tierra}-`;
  return `<img class="escudo" src="${base}64.webp" srcset="${base}64.webp 64w, ${base}128.webp 128w, ${base}256.webp 256w" sizes="${lado}px" width="${lado}" height="${lado}" alt="" loading="lazy" decoding="async">`;
}
