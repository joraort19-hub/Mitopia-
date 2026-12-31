/* Los marcos de avatar: el aro que rodea tu retrato en todo el sitio. Se ganan con medallas y logros.
   Los dibujos (img/marcos/) salen de herramientas/viajeros/dibujos/marcos.py. */
import { cuentaId } from './sesion.js';
import MARCOS from '../datos/marcos-de-avatar.json' with { type: 'json' };
import { copasGanadas, miCopa } from '../copa/estado.js';
import { capitulosResueltos } from '../mundo/misterio.js';
import { barraDeAvance, escapa, signo } from '../nucleo/dom.js';
import { avisaJunto } from '../nucleo/avisos.js';
import { miles } from '../nucleo/numeros.js';
import { conLugar, cuantasTierras } from '../nucleo/pagina.js';
import { partida } from '../partida/partida.js';

const cuantos = tabla => Object.keys(tabla || {}).length;

/* Cada nivel de una Aventura guarda sus mejores estrellas; el último es el duelo con el guardián. */
const vencioAlGuardian = (avance, tierra) => {
  const estrellas = (avance.aventuras || {})[tierra] || [];
  return estrellas.length > 0 && estrellas[estrellas.length - 1] > 0 ? 1 : 0;
};

/* Lo que pide cada marco: cómo se dice, cuánto se lleva y en qué página se logra. */
const METAS = {
  bienvenida: {
    dice: () => 'Es de todas las cuentas',
    lleva: () => 0,
    pagina: () => 'album.html?hoja=avatares',
  },
  medallas: {
    dice: ({ meta }) => `Gana ${meta} medallas en tus logros`,
    lleva: avance => cuantos((avance.m236 || {}).log),
    pagina: () => 'album.html?hoja=logros',
  },
  guardian: {
    dice: ({ tierra }) => `Vence al guardián de la Aventura ${conLugar('de', tierra)}`,
    lleva: (avance, { tierra }) => vencioAlGuardian(avance, tierra),
    pagina: ({ tierra }) => `aventura.html?hoja=${tierra}`,
  },
  tierras: {
    dice: ({ meta }) => `Visita las ${meta} tierras`,
    lleva: avance => cuantasTierras(avance.visTie),
    pagina: () => 'mundo.html',
  },
  vinculo: {
    dice: ({ meta }) => `Llega a ${meta} puntos de vínculo con un Mitpet`,
    lleva: () => partida.pets.reduce((mayor, mitpet) => Math.max(mayor, mitpet.vin | 0), 0),
    pagina: () => 'ajustes.html?hoja=familia',
  },
  secretos: {
    dice: ({ meta }) => `Encuentra ${meta} secretos de los interiores`,
    lleva: avance => cuantos((avance.secretos || {}).hallados),
    pagina: () => 'cuaderno.html?hoja=secretos',
  },
  escalada: {
    dice: ({ meta }) => `Junta ${miles(meta)} puntos en una sola Escalada`,
    lleva: avance => ((avance.records || {}).escalada || {}).p | 0,
    pagina: () => 'juego.html?hoja=escalada',
  },
  misterio: {
    dice: ({ meta }) => `Resuelve los ${meta} capítulos del misterio del Gran Árbol`,
    lleva: () => capitulosResueltos(),
    pagina: () => 'cuaderno.html?hoja=misterio',
  },
  copa: {
    dice: () => 'Gana un torneo de la primera Copa del Gran Árbol',
    lleva: () => Math.min(1, copasGanadas()),
    pagina: () => 'copa.html',
  },
  corona: {
    dice: () => 'Gana las tres copas de la primera edición',
    lleva: () => (miCopa().corona ? 1 : 0),
    pagina: () => 'copa.html',
  },
};

export function marcoPorId(id) {
  return id ? MARCOS.find(marco => marco.id === id) : undefined;
}

const esDeBienvenida = marco => marco.cuenta === 'bienvenida';
const loTiene = marco => !!cuentaId && (esDeBienvenida(marco) || !!(partida.clasico.marcos || {})[marco.id]);
const cuantoLleva = marco => METAS[marco.cuenta].lleva(partida.clasico, marco);

export function marcoElegido() {
  return cuentaId ? marcoPorId(partida.clasico.marco) : undefined;
}

/** Un avatar (su HTML) con el marco alrededor. Sin marco, el avatar solo. */
export function conMarco(avatar, id) {
  return marcoPorId(id)
    ? `<span class="con-marco">${avatar}<img class="marco" src="img/marcos/${id}.svg" alt="" width="64" height="64" decoding="async"></span>`
    : avatar;
}

/** Anota los marcos que se acaban de ganar y avisa. */
export function marcosNuevos() {
  const ganados = MARCOS.filter(marco => !loTiene(marco) && cuantoLleva(marco) >= marco.meta);
  if (!ganados.length) return;
  partida.clasico.marcos = partida.clasico.marcos || {};
  ganados.forEach(marco => {
    partida.clasico.marcos[marco.id] = Date.now();
  });
  const [primero] = ganados;
  avisaJunto(
    `<img src="img/marcos/${primero.id}.svg" width="44" height="44" alt="">`,
    ganados.length === 1 ? `¡Marco nuevo: ${escapa(primero.nombre)}!` : `¡${ganados.length} marcos nuevos!`,
    'Póntelo alrededor de tu avatar, en la página Avatares.',
  );
}

export function cambiaElMarco(datos) {
  const id = datos.get('id') || '';
  const marco = marcoPorId(id);
  if (id && (!marco || !loTiene(marco))) {
    return ['Todavía no ganas ese marco.', 1];
  }
  partida.clasico.marco = id;
  return [id ? `Tu avatar ya lleva «${marco.nombre}».` : 'Tu avatar se quedó sin marco.', 0, null, { h: 'marcos' }];
}

const direccionPara = id => `album.html?hoja=avatares&accion=marco&id=${id}`;

/* `avatar`: el HTML del retrato que se está usando, para verlo dentro de cada marco. */
function unMarco(marco, avatar) {
  const meta = METAS[marco.cuenta];
  const mio = loTiene(marco);
  const enUso = mio && partida.clasico.marco === marco.id;
  const van = cuentaId ? Math.min(cuantoLleva(marco), marco.meta) : 0;
  const pie = mio
    ? enUso
      ? '<span class="etiq">En uso</span>'
      : `<a class="btn chico azul" href="${direccionPara(marco.id)}">Usar</a>`
    : `<small><a href="${meta.pagina(marco)}">${meta.dice(marco)}</a></small>${cuentaId && marco.meta > 1 ? `${barraDeAvance(van, marco.meta)}<small>${miles(van)} de ${miles(marco.meta)}</small>` : ''}`;
  return `<li class="${mio ? (enUso ? 'usado' : '') : 'por-ganar'}">${conMarco(avatar, marco.id)}<b>${escapa(marco.nombre)}</b>${pie}</li>`;
}

/** La sección «Marcos» de la página Avatares. */
export function laSeccionDeMarcos(avatar) {
  const tengo = MARCOS.filter(loTiene).length;
  const quitar = marcoElegido()
    ? `<p class="centro"><a class="btn gris chico" href="${direccionPara('')}">Quitar el marco</a></p>`
    : '';
  return `<section class="av-marcos" id="marcos"><h2>${signo('trofeo')} Marcos</h2><p class="centro">Rodean tu avatar en todo Mitopía. Se ganan con medallas y logros.${cuentaId ? ` Tienes <b>${tengo}</b> de ${MARCOS.length}.` : ''}</p>${quitar}<ul>${MARCOS.map(marco => unMarco(marco, avatar)).join('')}</ul></section>`;
}
