/* Los avatares: cuáles hay, cómo se gana cada uno, cuál lleva la cuenta y dónde se ve. */
import { conMarco, laSeccionDeMarcos } from './marcos.js';
import { LOGROS, logrosNuevos } from './progreso.js';
import AVATARES from '../datos/avatares.json' with { type: 'json' };
import { juegosDelSalonCon } from '../juegos/puente.js';
import { escudo } from '../mundo/tierras.js';
import { avisaYEspera } from '../nucleo/avisos.js';
import { barraDeAvance, busca, escapa, todos } from '../nucleo/dom.js';
import { DATOS, paginaDeTierra, TIERRAS } from '../nucleo/pagina.js';
import { pideLaPalabra } from '../nucleo/turnos.js';
import { ventana } from '../nucleo/ventanas.js';
import { cuantasEstampas } from '../paginas/misiones.js';
import { partida } from '../partida/partida.js';
import { atiendeElAlbumDePersonajes, laSeccionDePersonajes } from '../viajeros/personajes.js';

const cuantos = tabla => Object.keys(tabla || {}).length;

/* Lo que pide cada obra de la galería: cómo se dice, cuánto se lleva y en qué página se logra. */
const METAS = {
  estampas: {
    dice: meta => `Pega ${meta} estampas en tu álbum`,
    lleva: () => cuantasEstampas(),
    pagina: 'album.html?hoja=estampas',
  },
  diario: {
    dice: meta => `Llena ${meta} días de tu diario`,
    lleva: avance => (avance.diario || []).length,
    pagina: 'biblioteca.html',
  },
  cosechas: {
    dice: meta => `Levanta ${meta} cosechas en el jardín`,
    lleva: avance => avance.cosechas | 0,
    pagina: 'jardin.html',
  },
  prestamos: {
    dice: meta => `Presta ${meta} objetos a los tenderos`,
    lleva: avance => ((avance.tesoros || {}).prestamos || {}).n | 0,
    pagina: 'tesoros.html?hoja=prestamos',
  },
  aurora: {
    dice: meta => `Visita Aldea Aurora ${meta} días`,
    lleva: avance => (avance.visTie || {}).aurora | 0,
    pagina: 'ciudad-aurora.html',
  },
  hallazgos: {
    dice: meta => `Descubre ${meta} secretos de los mapas`,
    lleva: avance => cuantos((avance.m237 || {}).hz),
    pagina: 'cuaderno.html?hoja=hallazgos',
  },
  comidas: {
    dice: meta => `Sirve ${meta} comidas a tus Mitpets`,
    lleva: () => partida.stats.comidas | 0,
    pagina: 'mochila.html',
  },
  secretos: {
    dice: meta => `Encuentra ${meta} secretos de los interiores`,
    lleva: avance => cuantos((avance.secretos || {}).hallados),
    pagina: 'cuaderno.html?hoja=secretos',
  },
  juegos: {
    dice: meta => `Juega ${meta} juegos distintos`,
    lleva: avance => juegosDelSalonCon(avance.records),
    pagina: 'juegos.html',
  },
  expediciones: {
    dice: meta => `Completa ${meta} expediciones`,
    lleva: avance => (avance.m237 || {}).expTot | 0,
    pagina: 'expediciones.html',
  },
  misiones: {
    dice: meta => `Cumple ${meta} misiones del día`,
    lleva: avance => (avance.m236 || {}).misTot | 0,
    pagina: 'diarias.html?hoja=misiones',
  },
  vinculo: {
    dice: meta => `Llega a ${meta} puntos de vínculo con un Mitpet`,
    lleva: () => partida.pets.reduce((mayor, mitpet) => Math.max(mayor, mitpet.vin | 0), 0),
    pagina: 'ajustes.html?hoja=familia',
  },
};

const visitasQuePide = lugar => AVATARES.visitas[lugar];

/* Todos los avatares, cada uno una vez: { id, nombre, clase: 'obra' | 'retrato' | 'logro', … }. Se juntan la primera vez que
   hacen falta, porque los de logros viven en otro módulo. */
let losAvatares;

const juntaLosAvatares = () => [
  ...AVATARES.obras.map(obra => ({ ...obra, clase: 'obra' })),
  ...Object.keys(AVATARES.retratos).flatMap(tierra =>
    AVATARES.retratos[tierra].map(([id, nombre], lugar) => ({ id, nombre, clase: 'retrato', tierra, lugar })),
  ),
  ...LOGROS.map(([id, nombre, especie, cumple]) => ({ id, nombre, clase: 'logro', especie, cumple })),
];

const todosLosAvatares = () => (losAvatares ||= juntaLosAvatares());

export function avatarPorId(id) {
  return id ? todosLosAvatares().find(avatar => avatar.id === id) : undefined;
}

/* Los de bienvenida son de todas las cuentas; los demás se anotan en clasico.logros el día en que se ganan. */
const esDeBienvenida = avatar => avatar.tierra === 'bienvenida';
const loTiene = avatar => esDeBienvenida(avatar) || !!partida.clasico.logros[avatar.id];

/** Cuántos tienes y cuántos hay, para el Álbum. */
export const cuantosAvatares = () => [todosLosAvatares().filter(loTiene).length, todosLosAvatares().length];

function yaLoGano(avatar) {
  const avance = partida.clasico;
  if (avatar.clase === 'obra') {
    return METAS[avatar.cuenta].lleva(avance) >= avatar.meta;
  }
  return ((avance.visTie || {})[avatar.tierra] | 0) >= visitasQuePide(avatar.lugar);
}

/** Anota los avatares que se acaban de ganar y los devuelve, primero las obras de la galería. */
export function avataresNuevos() {
  const deLogros = logrosNuevos().map(logro => avatarPorId(logro[0]));
  const ganados = todosLosAvatares().filter(
    avatar => avatar.clase !== 'logro' && !esDeBienvenida(avatar) && !loTiene(avatar) && yaLoGano(avatar),
  );
  ganados.forEach(avatar => {
    partida.clasico.logros[avatar.id] = Date.now();
  });
  return [...ganados, ...deLogros];
}

/** El dibujo de un avatar para un círculo. Los de logros son un Mitpet de cuerpo entero. */
export function dibujoDeAvatar(avatar, lado = 46) {
  return avatar.clase === 'logro'
    ? `<img src="img/especies/${avatar.especie}.svg" width="${lado}" height="${lado}" alt="">`
    : `<img class="lleno" src="img/avatares/${avatar.id}-c.webp" width="${lado}" height="${lado}" alt="" decoding="async">`;
}

export function avatarElegido() {
  return avatarPorId(partida.clasico.avatar);
}

/** El círculo con un avatar y su marco (si trae), para ponerlo junto a un nombre. */
export function medallonDeAvatar(id, lado, marco = '') {
  const avatar = avatarPorId(id);
  return avatar
    ? conMarco(
        `<span class="avatar" style="width:${lado}px;height:${lado}px">${dibujoDeAvatar(avatar, lado)}</span>`,
        marco,
      )
    : '';
}

/* El retrato de quien juega, elija avatar o no: el del Mitpet se toma de la barra de arriba, que ya lo pintó. */
function miRetrato(lado) {
  const elegido = avatarElegido();
  if (elegido) return medallonDeAvatar(elegido.id, lado);
  const deLaBarra = busca('#jugador .avatar');
  return `<span class="avatar" style="width:${lado}px;height:${lado}px">${deLaBarra ? deLaBarra.innerHTML : ''}</span>`;
}

export function cambiaElAvatar(datos) {
  const id = datos.get('id') || '';
  const avatar = avatarPorId(id);
  if (id && (!avatar || !loTiene(avatar))) {
    return ['Todavía no ganas ese avatar.', 1];
  }
  partida.clasico.avatar = id;
  return [id ? `Ahora te acompaña ${avatar.nombre}.` : 'Ahora se muestra el retrato de tu Mitpet.'];
}

/** Avisa de los avatares que se acaban de ganar; la ventana con ellos se abre si la tocas. */
export function presentaLosAvatares(ganados) {
  if (!pideLaPalabra()) return;
  avisaYEspera({
    dibujo: medallonDeAvatar(ganados[0].id, 56),
    titulo: ganados.length === 1 ? 'Ganaste un avatar' : `Ganaste ${ganados.length} avatares`,
    texto: `${ganados.length === 1 ? 'Puede' : 'Pueden'} acompañar a tu nombre en todo Mitopía.`,
    boton: ganados.length === 1 ? 'Verlo' : 'Verlos',
    alTocar: () => ventanaDeAvatares(ganados),
  });
}

/* Uno solo se ve en grande; varios, juntos. */
function ventanaDeAvatares(ganados) {
  const [primero] = ganados;
  const uno = ganados.length === 1;
  const alaVista = ganados.slice(0, 5);
  ventana({
    titulo: uno ? '¡Nuevo avatar!' : `¡${ganados.length} avatares nuevos!`,
    html: `<div class="av-ganados">${alaVista.map(avatar => medallonDeAvatar(avatar.id, uno ? 128 : 72)).join('')}</div>`,
    nombre: uno ? primero.nombre : '',
    texto: uno
      ? 'Lograste una meta y ganaste un avatar. Puede acompañar a tu nombre en todo Mitopía.'
      : 'Todo lo que ya hiciste en Mitopía cuenta. Elige el que más te guste.',
    botones: [
      { txt: 'Ver avatares', cls: 'azul', href: 'album.html?hoja=avatares' },
      { txt: '¡Genial!', cls: 'verde-b' },
    ],
  });
}

/* ------------------------------------------------------------ la página Avatares */

const direccionPara = id => `album.html?hoja=avatares&accion=avatar&id=${id}`;

function botonDeUso(avatar) {
  if (!loTiene(avatar)) return '';
  return partida.clasico.avatar === avatar.id
    ? '<span class="etiq">En uso</span>'
    : `<a class="btn chico azul" href="${direccionPara(avatar.id)}">Usar</a>`;
}

function cabeceraDeAvatares() {
  const elegido = avatarElegido();
  const { length: total } = todosLosAvatares();
  const tengo = todosLosAvatares().filter(loTiene).length;
  return `<section class="av-mio" aria-label="Tu avatar"><span class="av-aro">${conMarco(miRetrato(132), partida.clasico.marco)}</span><div><h2>${elegido ? escapa(elegido.nombre) : 'El retrato de tu Mitpet'}</h2><p>Tienes <b>${tengo}</b> de ${total} avatares.</p>${barraDeAvance(tengo, total)}${elegido ? `<p><a class="btn gris chico" href="${direccionPara('')}">Usar el retrato de mi Mitpet</a></p>` : ''}</div></section>`;
}

function cuadroDeLaGaleria(obra) {
  const { dice, lleva, pagina } = METAS[obra.cuenta];
  const mio = loTiene(obra);
  const van = Math.min(lleva(partida.clasico), obra.meta);
  const pide = dice(obra.meta);
  return `<li class="av-obra${mio ? '' : ' por-ganar'}"><button type="button" class="av-marco" data-obra="${obra.id}" aria-label="Ver «${escapa(obra.nombre)}» en grande"><img src="img/avatares/${obra.id}-m.webp" width="220" height="220" alt="" loading="lazy" decoding="async"></button><div class="av-placa"><b>${escapa(obra.nombre)}</b><i>${escapa(obra.tecnica)}</i></div>${mio ? `<p>${botonDeUso(obra)}</p>` : `<p><a class="av-meta" href="${pagina}">${pide}</a></p>${barraDeAvance(van, obra.meta)}<small>${van} de ${obra.meta}</small>`}</li>`;
}

function retratoDeBolsillo(avatar) {
  const mio = loTiene(avatar);
  const van = (partida.clasico.visTie || {})[avatar.tierra] | 0;
  const faltan = esDeBienvenida(avatar) ? 0 : visitasQuePide(avatar.lugar) - van;
  const pista = mio ? '' : faltan === 1 ? 'Falta 1 visita' : faltan > 1 ? `Faltan ${faltan} visitas` : 'Con tu cuenta';
  const usado = mio && partida.clasico.avatar === avatar.id;
  const dentro = `${medallonDeAvatar(avatar.id, 76)}<b>${escapa(avatar.nombre)}</b><small>${usado ? 'En uso' : mio ? 'Usar' : pista}</small>`;
  return `<li class="${mio ? (usado ? 'usado' : '') : 'por-ganar'}">${mio && !usado ? `<a href="${direccionPara(avatar.id)}">${dentro}</a>` : `<span>${dentro}</span>`}</li>`;
}

function retratosDe(tierra) {
  const lista = `<ul>${todosLosAvatares()
    .filter(avatar => avatar.tierra === tierra)
    .map(retratoDeBolsillo)
    .join('')}</ul>`;
  return tierra === 'bienvenida'
    ? `<section class="av-racimo av-bienvenida"><h3>Para empezar</h3>${lista}</section>`
    : `<section class="av-racimo t-${tierra}"><h3>${escudo(tierra, 36)}<a href="${paginaDeTierra(tierra)}">${escapa(TIERRAS[tierra])}</a></h3>${lista}</section>`;
}

function avatarDeLogro(avatar) {
  const mio = loTiene(avatar);
  return `<li class="${mio ? '' : 'por-ganar'}">${medallonDeAvatar(avatar.id, 76)}<b>${escapa(avatar.nombre)}</b>${mio ? `<small>Desde el ${MITOPIA_VOZ.dia(partida.clasico.logros[avatar.id])}</small>${botonDeUso(avatar)}` : '<small>Por ganar</small>'}</li>`;
}

function ensenaLaObra(id) {
  const obra = avatarPorId(id);
  const mio = loTiene(obra);
  const botones = [{ txt: 'Cerrar', cls: 'gris' }];
  if (mio && partida.clasico.avatar !== id) {
    botones.push({ txt: 'Usar este avatar', cls: 'azul', href: direccionPara(id) });
  } else if (!mio) {
    botones.push({ txt: 'Ir a lograrlo', cls: 'azul', href: METAS[obra.cuenta].pagina });
  }
  ventana({
    titulo: obra.nombre,
    html: `<img class="av-grande" src="img/avatares/${id}.webp" width="1000" height="1000" alt="${escapa(`${obra.nombre}. ${obra.tecnica}`)}" decoding="async">`,
    texto: mio
      ? `${obra.tecnica}. Ya es tuyo.`
      : `${obra.tecnica}. Se gana así: ${METAS[obra.cuenta].dice(obra.meta).toLowerCase()}.`,
    botones,
  }).classList.add('av-ventana');
}

export function pintaAvatares() {
  const zona = busca('#avatares-dyn');
  if (!zona) return;
  zona.innerHTML = `${cabeceraDeAvatares()}${laSeccionDeMarcos(miRetrato(76))}<section class="av-galeria"><h2>Galería de autor</h2><p>Doce obras originales, cada una hecha con otra técnica. Toca un cuadro para verlo de cerca.</p><ul>${todosLosAvatares()
    .filter(avatar => avatar.clase === 'obra')
    .map(cuadroDeLaGaleria)
    .join(
      '',
    )}</ul></section><section class="av-bolsillo"><h2>Retratos de bolsillo</h2><p class="centro">Cada tierra regala cuatro. El primero llega con tu primera visita y los demás, al volver otros días: a la 2.ª, la 4.ª y la 7.ª visita.</p><div>${Object.keys(
    AVATARES.retratos,
  )
    .filter(tierra => tierra === 'bienvenida' || (DATOS.tierras || {})[tierra])
    .map(retratosDe)
    .join(
      '',
    )}</div></section>${laSeccionDePersonajes()}<section class="av-logros"><h2>Por tus logros</h2><ul>${todosLosAvatares()
    .filter(avatar => avatar.clase === 'logro')
    .map(avatarDeLogro)
    .join('')}</ul></section>`;
  todos('.av-marco', zona).forEach(marco => {
    marco.addEventListener('click', () => ensenaLaObra(marco.dataset.obra));
  });
  atiendeElAlbumDePersonajes(zona);
}
