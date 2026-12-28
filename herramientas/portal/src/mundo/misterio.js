/* El misterio del Gran Árbol: capítulos, pistas y respuestas. */
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { paginaDelMapa } from './hallazgos.js';
import { mundoVivo } from './vivo.js';
import { avisaJunto } from '../nucleo/avisos.js';
import { barraDeAvance, busca, caja, escapa, pideCuenta, signo } from '../nucleo/dom.js';
import { masMitopuntos } from '../nucleo/numeros.js';
import { clavesDeTierras, elMapaDe, PAGINA, paginaDeTierra, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia, fechaEnFrase } from '../nucleo/tiempo.js';
import { revisaLasReliquias } from '../paginas/reliquias.js';
import { comidaODePremio, da, nombreDeComida } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';

/* ---------- el misterio del Gran Árbol ---------- */
const NOMBRES_DE_PISTAS = {
  'central-2': 'Semilla dorada',
  'draco-2': 'El estandarte roto',
  'heroes-1': 'La otra mitad del estandarte',
  'aurora-1': 'Hielo con estrellas',
  'oasis-2': 'Constelación en la duna',
  'cempasuchil-2': 'Papel picado con historia',
  'central-0': 'La brújula de nueve puntas',
};

export const CAPITULOS = [
  [
    'La semilla que late',
    ['central-2'],
    'Le enseñas la semilla dorada a Don Sabio. Se acomoda los lentes y la escucha latir. «Hace muchos años», te cuenta, «el Gran Árbol dio una sola semilla dorada. Cada tierra la cuidaba por turnos, y así todas se visitaban. Un día la semilla se perdió… y las tierras dejaron de verse tan seguido».',
    '¿De qué color es la semilla que encontraste?',
    ['Dorada', 'Plateada', 'Verde'],
    0,
  ],
  [
    'Una promesa partida',
    ['draco-2', 'heroes-1'],
    'Juntas las dos mitades del estandarte: la de Isla Draco y la de la Ciudad de los Héroes. Unidas se lee una frase bordada: «Cuidaremos al árbol que nos cuida». Don Sabio suspira: «Draco y los Héroes discutieron por quién la cuidaba mejor. Partieron el estandarte… y mientras discutían, la semilla rodó muy lejos».',
    '¿Qué estaba bordado en el estandarte?',
    ['Un dragón', 'Un árbol', 'Una espada'],
    1,
  ],
  [
    'Las estrellas que se repiten',
    ['aurora-1', 'oasis-2'],
    'Las estrellas bajo el hielo de Aurora y las que dibujó el viento en el Oasis forman la misma figura: una flecha que apunta al centro del mapa. «La semilla no se perdió», susurra Don Sabio. «Las estrellas la escondieron y dejaron pistas en las tierras más lejanas, para quien tuviera paciencia».',
    '¿Dónde viste esas estrellas por primera vez?',
    ['En el cielo de Villa Dulce', 'Bajo el hielo de Aurora', 'En el fondo de Coralina'],
    1,
  ],
  [
    'Nueve tierras alrededor',
    ['cempasuchil-2', 'central-0'],
    'El papel picado de Cempasúchil cuenta la historia completa: un árbol, una semilla y nueve tierras alrededor. La brújula de nueve puntas apunta, aguja por aguja, hacia el Gran Árbol. «La semilla vuelve a casa cuando alguien visita las nueve tierras con cariño», dice Don Sabio. «Y creo que ese alguien eres tú».',
    '¿Cuántas tierras rodean al Gran Árbol?',
    ['Siete', 'Nueve', 'Doce'],
    1,
  ],
];

function pistasHalladas() {
  return (partida.clasico.m237 || {}).hz || {};
}

function todasVisitadas() {
  const visTie = partida.clasico.visTie || {};
  return clavesDeTierras().every(clave => (visTie[clave] | 0) > 0);
}

function capituloListo(clave) {
  const pistas = pistasHalladas();
  return CAPITULOS[clave][1].every(clave => pistas[clave]) && (clave < 3 || todasVisitadas());
}

export function capitulosResueltos() {
  const mundo = mundoVivo();
  return CAPITULOS.filter((capitulo, indice) => mundo.mis[indice]).length;
}

export function resuelveElCapitulo(datos, mensajes) {
  const cap = +datos.get('cap');
  const rango = +datos.get('r');
  const mundo = mundoVivo();
  const capitulo = CAPITULOS[cap];
  if (!capitulo) {
    return ['Ese capítulo no existe.', 1];
  }
  if (mundo.mis[cap]) {
    return ['Ya resolviste este capítulo.', 1];
  }
  if (cap > 0 && !mundo.mis[cap - 1]) {
    return ['Primero resuelve el capítulo anterior.', 1];
  }
  if (!capituloListo(cap)) {
    return ['Todavía te faltan pistas para este capítulo.', 1];
  }
  if (rango !== capitulo[5]) {
    return ['Mmm, no es eso. Vuelve a leer la historia con calma y elige otra vez.', 1];
  }
  mundo.mis[cap] = claveDelDia();
  partida.coins += 10000;
  daExperiencia(4, mensajes);
  return [
    `¡Capítulo resuelto: «${capitulo[0]}»! Ganaste 10,000 MP.${cap === 3 ? ' Ya puedes llevar la semilla al Gran Árbol.' : ''}`,
  ];
}

export function plantaLaSemilla(datos, mensajes) {
  const mundo = mundoVivo();
  if (PAGINA !== 'isla') {
    return ['La semilla se planta junto al Gran Árbol, en el Centro de Mitopía.', 1];
  }
  if (mundo.mis.fin) {
    return ['La semilla ya está plantada. ¡El Gran Árbol florece gracias a ti!', 1];
  }
  if (capitulosResueltos() < 4) {
    return ['Primero resuelve los cuatro capítulos del misterio.', 1];
  }
  mundo.mis.fin = claveDelDia();
  partida.coins += 50000;
  const comida = comidaODePremio('ambrosia');
  da(partida, `com:${comida}`);
  daExperiencia(10, mensajes);
  avisaJunto(
    signo('arbol'),
    '¡El Gran Árbol florece!',
    'Plantaste la semilla dorada. Ganaste el título «Guardián del Gran Árbol».',
    masMitopuntos(50000),
  );
  return [
    `Plantaste la semilla dorada junto a las raíces. El Gran Árbol se llena de flores doradas y las nueve tierras lo ven brillar desde lejos. Ganaste 50,000 MP, 3 × ${nombreDeComida(comida)} y el título «Guardián del Gran Árbol».`,
  ];
}

const MEDIDAS_DE_VINETAS = {
  'cap-1': [600, 526],
  'cap-2': [596, 600],
  'cap-3': [592, 600],
  'cap-4': [600, 498],
  final: [600, 597],
  flores: [308, 360],
};

function vineta(capitulo, clase, alt) {
  const medida = MEDIDAS_DE_VINETAS[capitulo];
  return `<img class="vin254${clase ? ` ${clase}` : ''}" src="img/misterio/mis-${capitulo}.webp" width="${medida[0]}" height="${medida[1]}" ${alt ? `alt="${escapa(alt)}"` : 'alt="" aria-hidden="true"'} decoding="async">`;
}

export function pintaMisterio() {
  revisaLasReliquias();
  const misterioDyn = busca('#misterio-dyn');
  if (!misterioDyn) {
    return;
  }
  if (!cuentaId) {
    return pideCuenta(misterioDyn, 'el misterio del Gran Árbol');
  }
  const mundo = mundoVivo();
  const pistas = pistasHalladas();
  const valor = capitulosResueltos();
  function req(texto) {
    const parte = texto.split('-')[0];
    if (pistas[texto]) {
      return `<li class="ok">✦ ${escapa(NOMBRES_DE_PISTAS[texto])}</li>`;
    } else {
      return `<li class="no">??? <small class="nota">(un secreto escondido en <a href="${paginaDelMapa(parte)}">${escapa(elMapaDe(parte))}</a>)</small></li>`;
    }
  }
  const texto = CAPITULOS.map((capitulo, indice) => {
    const hecho = mundo.mis[indice];
    const abierto = indice === 0 || mundo.mis[indice - 1];
    const listo = capituloListo(indice);
    const cab = `<h2><span class="num240">${indice + 1}</span> ${(abierto && listo) || hecho ? escapa(capitulo[0]) : 'Capítulo cerrado'}${hecho ? ' <small class="ok240">Resuelto</small>' : ''}</h2>`;
    if (hecho) {
      return `<div class="caja cap240 hecho">${cab}<div class="in">${vineta(`cap-${indice + 1}`, '', `Ilustración del capítulo: ${capitulo[0]}`)}<p>${escapa(capitulo[2])}</p></div></div>`;
    }
    if (!abierto) {
      return `<div class="caja cap240 cerrado">${cab}<div class="in">${vineta(`cap-${indice + 1}`, 'velo')}<p class="nota">Resuelve el capítulo anterior para abrir este.</p></div></div>`;
    }
    if (!listo) {
      return `<div class="caja cap240 cerrado">${cab}<div class="in">${vineta(`cap-${indice + 1}`, 'velo')}<p>Para abrir este capítulo necesitas estas pistas del <a href="hallazgos.html">libro de hallazgos</a>:</p><ul class="req240">${capitulo[1].map(req).join('')}${
        indice === 3
          ? `<li class="${todasVisitadas() ? 'ok' : 'no'}">${todasVisitadas() ? '✦ ' : ''}Visitar las nueve tierras${
              todasVisitadas()
                ? ''
                : ` <small class="nota">(te faltan: ${clavesDeTierras()
                    .filter(clave => !((partida.clasico.visTie || {})[clave] | 0))
                    .map(clave => `<a href="${paginaDeTierra(clave)}">${escapa(TIERRAS[clave])}</a>`)
                    .join(', ')})</small>`
            }</li>`
          : ''
      }</ul></div></div>`;
    }
    return `<div class="caja cap240 abierto">${cab}<div class="in">${vineta(`cap-${indice + 1}`, '', `Ilustración del capítulo: ${capitulo[0]}`)}<p>${escapa(capitulo[2])}</p><p class="preg240"><b>${escapa(capitulo[3])}</b></p><div class="ops240">${capitulo[4].map((texto, opcion) => `<a class="btn" href="misterio.html?accion=misterio240&cap=${indice}&r=${opcion}">${escapa(texto)}</a>`).join('')}</div></div></div>`;
  }).join('');
  const fin = mundo.mis.fin
    ? `${caja('El Gran Árbol florece', 'arbol', 'cap240 final') + vineta('final', '', 'El Gran Árbol florece con flores doradas')}<p>Plantaste la semilla dorada el ${escapa(fechaEnFrase(mundo.mis.fin))}. Desde entonces, las nueve tierras vuelven a visitarse y el Gran Árbol tiene flores doradas todo el año. Gracias, <b>Guardián del Gran Árbol</b>.</p></div></div>`
    : valor >= 4
      ? `${caja('El regreso de la semilla', 'arbol', 'cap240 final abierto') + vineta('final', '', 'La semilla dorada vuelve al Gran Árbol')}<p>Ya sabes toda la historia. Lleva la semilla dorada al Centro de Mitopía y plántala junto a las raíces del Gran Árbol.</p><p class="centro"><a class="btn verde-b" href="isla.html?accion=plantar240">Ir a plantar la semilla</a></p></div></div>`
      : `${caja('Capítulo final', 'arbol', 'cap240 cerrado') + vineta('final', 'velo')}<p class="nota">Resuelve los cuatro capítulos para saber qué hacer con la semilla.</p></div></div>`;
  misterioDyn.innerHTML = `<p class="centro">Hace mucho, algo le pasó a la semilla del Gran Árbol. Junta las pistas escondidas en los mapas y resuelve el misterio con Don Sabio. Llevas <b>${valor}</b> de 4 capítulos.</p>${barraDeAvance(valor, 4)}<div class="caps240">${texto}${fin}</div>`;
}

export function floreceElArbol() {
  if (PAGINA !== 'isla' || !cuentaId) {
    return;
  }
  const mundo = mundoVivo();
  const tituloPag = busca('main .titulo-pag');
  if (!tituloPag) {
    return;
  }
  if (mundo.mis.fin) {
    const mapa = busca('.mapa');
    if (mapa) {
      mapa.classList.add('florece240');
    }
    tituloPag.insertAdjacentHTML(
      'afterend',
      `<p class="caja florece240-txt">${vineta('flores', 'flor')} El Gran Árbol florece con flores doradas gracias a ti, Guardián del Gran Árbol.</p>`,
    );
  } else if (capitulosResueltos() >= 4) {
    tituloPag.insertAdjacentHTML(
      'afterend',
      `<p class="caja florece240-txt">${signo('arbol')} Traes la semilla dorada. <a class="btn verde-b" href="isla.html?accion=plantar240">Plantarla junto al Gran Árbol</a></p>`,
    );
  }
}
