/* Los dibujos de escudos de antigüedad, medallas de logros e insignias de rango. */
import { TITULOS_POR_NIVEL } from '../cuenta/progreso.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { partida } from '../partida/partida.js';
import CAJAS_DE_INSIGNIAS from '../datos/cajas-de-insignias.json' with { type: 'json' };

const CARPETA = 'img/ui/';
const MARCOS = ['bronce', 'plata', 'oro'];
const LOGROS_CON_DIBUJO = [
  'comidas',
  'sabores',
  'partidas',
  'carino',
  'recetas',
  'misiones',
  'fiel',
  'viajero',
  'album',
  'sorpresas',
  'familia',
  'moda',
  'ahorro',
  'suerte',
  'pociones',
  'nudos',
  'memorias',
  'cabos',
];
const SELLOS_CON_DIBUJO = [
  'primer-hogar',
  'familia-grande',
  'primeros-pasos',
  'vuelta-al-mundo',
  'buen-ojo',
  'vitrina-completa',
  'a-jugar',
  'salon-de-la-fama',
  'comerciante',
  'ahorro',
  'constancia',
  'nivel-10',
];

function enPorCiento(valor) {
  return `left:${valor[0]}%;top:${valor[1]}%;width:${valor[2]}%;height:${valor[3]}%`;
}

/* una pieza por capas: efecto (detrás, animado), dibujo, cinta y texto sobre la cinta */
function insigniaPorCapas(id, opciones) {
  opciones = opciones || {};
  const caja = CAJAS_DE_INSIGNIAS[id];
  if (!caja) {
    return '';
  }
  let html = `<span class="capa247${opciones.cls ? ` ${opciones.cls}` : ''}" style="aspect-ratio:${caja.w}/${caja.h}">`;
  if (caja.fx && opciones.fx) {
    html += `<img class="fx247" src="${CARPETA}${id}-fx.webp" alt="" aria-hidden="true" decoding="async" style="${enPorCiento(caja.fx)}">`;
  }
  html += `${opciones.atras || ''}<img class="b247" src="${CARPETA}${id}.webp" width="${caja.w}" height="${caja.h}" decoding="async" ${opciones.alt ? `alt="${escapa(opciones.alt)}"` : 'alt="" aria-hidden="true"'}>`;
  if (caja.cinta) {
    html += `<img class="ci247" src="${CARPETA}${id}-cinta.webp" alt="" aria-hidden="true" decoding="async" style="${enPorCiento(caja.cinta)}">${opciones.txt != null ? `<b class="tx247" style="${enPorCiento(caja.cinta)}">${opciones.txt}</b>` : ''}`;
  }
  return `${html}</span>`;
}

function rangoDe() {
  let cuenta = 0;
  TITULOS_POR_NIVEL.forEach((titulo, indice) => {
    if (partida.level >= titulo[0]) {
      cuenta = indice;
    }
  });
  return cuenta;
}

function insigniaDeRango(clave, gris, tam) {
  const id = `rng-${clave}${gris && CAJAS_DE_INSIGNIAS[`rng-${clave}-gris`] ? '-gris' : ''}`;
  return `<img class="rng247${gris ? ' no' : ''}" src="${CARPETA}${id}.webp" width="${tam}" height="${tam}" alt="${escapa(TITULOS_POR_NIVEL[clave][1])}" decoding="async" style="object-fit:contain">`;
}

/* medalla de logro: marco del nivel ganado y, en el hueco, el dibujo del logro */
function medallaConDibujo(nivel, src) {
  const id = `log-marco-${MARCOS[nivel < 0 ? 1 : nivel]}`;
  const caja = CAJAS_DE_INSIGNIAS[id];
  if (!caja) {
    return '';
  }
  const ancho = 26400 / caja.w;
  return `<span class="med247 t${nivel}">${insigniaPorCapas(id, {
    fx: nivel >= 0,
    atras: `<span class="hue247" style="left:${(50 - ancho * 0.52).toFixed(1)}%;top:${35}%;width:${(ancho * 1.04).toFixed(1)}%;height:52.6%"><img src="${src}" alt="" aria-hidden="true" decoding="async"></span>`,
  })}</span>`;
}

/** La medalla de un logro de la página Logros, por su lugar en la lista. */
export function medallaDeLogro(indice, nivel) {
  return medallaConDibujo(nivel, `${CARPETA}log-${LOGROS_CON_DIBUJO[indice]}.webp`);
}

function nivelDelElemento(elemento) {
  const halla = /\bt(-?\d)\b/.exec(elemento.className);
  if (halla) {
    return +halla[1];
  } else {
    return -1;
  }
}

export function ponInsigniasEnMisiones() {
  const sellos = busca('.sellos236');
  if (!sellos) {
    return;
  }
  todos('li', sellos).forEach(elemento => {
    const span = busca('span', elemento);
    const texto = span && +span.textContent;
    const id = `esc-ant-${`00${texto}`.slice(-3)}`;
    if (!texto || !CAJAS_DE_INSIGNIAS[id]) {
      return;
    }
    elemento.classList.add('esc247');
    span.outerHTML = insigniaPorCapas(id, {
      txt: texto,
      fx: elemento.classList.contains('ok'),
      alt:
        (elemento.classList.contains('ok') ? 'Escudo ganado: ' : 'Escudo por ganar: ') +
        texto +
        (texto === 1 ? ' día' : ' días'),
    });
  });
}

export function ponInsigniasEnLogros() {
  const logrosDyn = busca('#logros-dyn');
  if (!logrosDyn) {
    return;
  }
  todos('.logro236', logrosDyn).forEach((elemento, indice) => {
    const medalla = busca('.medalla236', elemento);
    if (medalla && LOGROS_CON_DIBUJO[indice]) {
      medalla.outerHTML = medallaDeLogro(indice, nivelDelElemento(medalla));
    }
  });
  todos('.resumen236 .medalla236', logrosDyn).forEach(elemento => {
    elemento.outerHTML = medallaConDibujo(nivelDelElemento(elemento), 'img/ic/trofeo.webp');
  });
  const cam = busca('.camino236', logrosDyn);
  if (cam) {
    const rango = rangoDe();
    const fila = `<div class="rangos247">${TITULOS_POR_NIVEL.map((titulo, indice) => `<figure class="${indice < rango ? 'ya' : indice === rango ? 'aqui' : 'no'}">${insigniaDeRango(indice, indice > rango, 64)}<figcaption><b>${escapa(titulo[1])}</b><small>desde nivel ${titulo[0]}</small></figcaption></figure>`).join('')}</div>`;
    cam.insertAdjacentHTML('beforebegin', fila);
  }
}

export function ponInsigniasEnElPasaporte() {
  const pasaporteDyn = busca('#pasaporte-dyn');
  if (!pasaporteDyn) {
    return;
  }
  const cab = busca('.pas-cab .ic', pasaporteDyn);
  if (cab) {
    cab.outerHTML = insigniaDeRango(rangoDe(), 0, 56);
  }
  todos('.medallas .medalla', pasaporteDyn).forEach((elemento, indice) => {
    const icono = busca('.ic', elemento);
    if (!icono || !SELLOS_CON_DIBUJO[indice]) {
      return;
    }
    const ganada = elemento.classList.contains('ganada');
    const id = `pas-${SELLOS_CON_DIBUJO[indice]}${ganada ? '' : '-gris'}`;
    icono.outerHTML = `<img class="pas247" src="${CARPETA}${id}.webp" width="64" height="64" alt="" aria-hidden="true" decoding="async">`;
  });
}
