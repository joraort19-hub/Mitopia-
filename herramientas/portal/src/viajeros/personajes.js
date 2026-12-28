/* Los personajes del mapa: los 41 retratos viven en algún lugar de Mitopía y salen a pasear, uno al día en cada mapa.
   Al tocarlo se abre su historia, con el dibujo de su lugar. El primer encuentro se anota en clasico.personajes
   ({ id: día }), deja un regalo y da su calcomanía. */
import AVATARES from '../datos/avatares.json' with { type: 'json' };
import FIGURAS from '../datos/figuras.json' with { type: 'json' };
import PERSONAJES from '../datos/personajes.json' with { type: 'json' };
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { pintaLaBarra } from '../marco/barra.js';
import { mapaDeAqui, paginaDelMapa } from '../mundo/hallazgos.js';
import { barraDeAvance, busca, escapa, todos } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { conLugar } from '../nucleo/pagina.js';
import { claveDelDia, DIA } from '../nucleo/tiempo.js';
import { ventana } from '../nucleo/ventanas.js';
import { guardaLaPartida, partida } from '../partida/partida.js';

const LADO_DEL_RETRATO = 256; /* las figuras salen de un cuadro de este lado: así todas conservan su tamaño entre sí */
const REGALO = 2000;
const POR_LOS_DE_UN_MAPA = 10000;
const MAPAS = Object.keys(PERSONAJES);
const CERCA = { x: 13, y: 24 }; /* en puntos del mapa: más cerca, dos figuras se enciman */

/** Todos los personajes, cada uno con su nombre y el mapa donde vive. */
export const LOS_PERSONAJES = MAPAS.flatMap(mapa =>
  PERSONAJES[mapa].map((personaje, turno) => ({
    ...personaje,
    mapa,
    turno,
    nombre: AVATARES.retratos[mapa === 'central' ? 'bienvenida' : mapa][turno][1],
  })),
);

export const personajePorId = id => LOS_PERSONAJES.find(personaje => personaje.id === id);

/* ------------------------------------------------------------ a quién le toca salir */

/* Los días se cuentan en la fecha de quien juega, para que el turno cambie a su medianoche. */
const diaDeHoy = (fecha = new Date()) =>
  Math.floor(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / DIA);

/* Cada mapa empieza su ronda en otro lugar: así no salen el mismo día todos los primeros. */
const turnoDe = (mapa, dia) => (dia + MAPAS.indexOf(mapa)) % PERSONAJES[mapa].length;

/** El personaje que hoy anda por un mapa («central» es el del mundo). */
export function personajeDeHoy(mapa, fecha) {
  const turno = PERSONAJES[mapa] ? turnoDe(mapa, diaDeHoy(fecha)) : -1;
  return LOS_PERSONAJES.find(personaje => personaje.mapa === mapa && personaje.turno === turno);
}

/** Los que hoy se pueden encontrar, uno por mapa. */
export const personajesDeHoy = fecha => MAPAS.map(mapa => personajeDeHoy(mapa, fecha));

/* Días que faltan para que vuelva a salir: 0 si anda hoy. */
function faltanDias({ mapa, turno }) {
  const cuantos = PERSONAJES[mapa].length;
  return (turno - turnoDe(mapa, diaDeHoy()) + cuantos) % cuantos;
}

/** Corre un punto del mapa hacia el lado libre cuando caería encima del personaje de hoy. */
export function sinTaparAlPersonaje(mapa, { x, y }) {
  const suyo = personajeDeHoy(mapa);
  if (!suyo || Math.abs(suyo.x - x) >= CERCA.x || Math.abs(suyo.y - y) >= CERCA.y) return { x, y };
  return { x: suyo.x > 50 ? suyo.x - CERCA.x : suyo.x + CERCA.x, y };
}

/* ------------------------------------------------------------ a quién ya conoces */

const conocidos = () => (cuentaId && partida.clasico.personajes) || {};

export const loConoces = id => !!conocidos()[id];

/** Las calcomanías que ya tienes: las de quienes conociste. */
export const personajesConocidos = () => LOS_PERSONAJES.filter(({ id }) => loConoces(id));

/* El primer encuentro. Devuelve lo que se dice de él, o nada si ya se conocían o no hay cuenta. */
function seConocen(personaje) {
  if (!cuentaId || loConoces(personaje.id)) return '';
  partida.clasico.personajes = { ...conocidos(), [personaje.id]: claveDelDia() };
  const vecinos = LOS_PERSONAJES.filter(({ mapa }) => mapa === personaje.mapa);
  const conoceATodos = vecinos.every(({ id }) => loConoces(id));
  const regalo = REGALO + (conoceATodos ? POR_LOS_DE_UN_MAPA : 0);
  const avisos = [];
  partida.coins += regalo;
  daExperiencia(2, avisos);
  guardaLaPartida();
  pintaLaBarra();
  const donde = personaje.mapa === 'central' ? 'del mapa del mundo' : conLugar('de', personaje.mapa);
  return [
    `Te dio su calcomanía y ${miles(regalo)} MP.`,
    conoceATodos ? `¡Ya conoces a todos los personajes ${donde}!` : '',
    ...avisos,
  ]
    .filter(Boolean)
    .join(' ');
}

/* ------------------------------------------------------------ su historia */

const alLugar = lugar => (lugar.startsWith('el ') ? `al ${lugar.slice(3)}` : `a ${lugar}`);

function laFigura({ id }, lado, mas = '') {
  const [ancho, alto] = FIGURAS[id].map(medida => Math.round((medida * lado) / LADO_DEL_RETRATO));
  return `<img src="img/personajes/${id}.webp" width="${ancho}" height="${alto}" alt="" decoding="async"${mas}>`;
}

function suEscena({ escena }) {
  const tamanos = tipo => [640, 1280].map(ancho => `img/interiores/${escena}-${ancho}.${tipo} ${ancho}w`).join(',');
  const sizes = '(max-width:700px) 92vw, 640px';
  return `<picture><source type="image/avif" srcset="${tamanos('avif')}" sizes="${sizes}"><img src="img/interiores/${escena}-640.webp" srcset="${tamanos('webp')}" sizes="${sizes}" width="640" height="360" alt="" decoding="async"></picture>`;
}

/** Abre la historia de un personaje. Si es la primera vez, lo conoces. */
export function cuentaSuHistoria(personaje) {
  const regalo = seConocen(personaje);
  const recuadro = ventana({
    titulo: personaje.nombre,
    asoma: false,
    html: `<div class="pj"><div class="pj-escena">${suEscena(personaje)}</div><div class="pj-saludo">${laFigura(personaje, 256)}<p class="pj-dice">${escapa(personaje.dice)}</p></div><p class="pj-donde">${escapa(`Vive en ${personaje.lugar}`)}</p><p class="pj-historia">${escapa(personaje.historia)}</p>${regalo ? `<p class="pj-regalo"><img src="img/personajes/${personaje.id}-c.webp" width="64" height="64" alt="">${escapa(regalo)}</p>` : ''}${cuentaId ? '' : '<p class="pj-regalo">Con una cuenta, su calcomanía se queda contigo.</p>'}</div>`,
    botones: [
      { txt: `Ir ${alLugar(personaje.lugar)}`, cls: 'azul', href: personaje.pagina },
      cuentaId
        ? { txt: 'Cerrar', cls: 'gris' }
        : { txt: 'Crear cuenta', cls: 'verde-b', href: 'entrar.html#form-crear' },
    ],
  });
  recuadro.classList.add('personaje');
  if (regalo) todos('.pj-mapa').forEach(marca => marca.classList.add('ya'));
}

/* ------------------------------------------------------------ en el mapa */

/** Pone en el mapa de aquí al personaje de hoy. */
export function pintaAlPersonaje() {
  const mapa = busca('.mapa');
  const personaje = mapa && !busca('.pj-mapa', mapa) && personajeDeHoy(mapaDeAqui());
  if (!personaje) return;
  const marca = document.createElement('button');
  marca.type = 'button';
  marca.className = `pj-mapa${loConoces(personaje.id) ? ' ya' : ''}`;
  marca.style.left = `${personaje.x}%`;
  marca.style.top = `${personaje.y}%`;
  marca.style.setProperty('--ancho', FIGURAS[personaje.id][0] / LADO_DEL_RETRATO);
  marca.setAttribute('aria-label', `${personaje.nombre} anda por aquí. Toca para oír su historia.`);
  marca.innerHTML = `${laFigura(personaje, 96)}<span aria-hidden="true"><b>${escapa(personaje.nombre)}</b></span>`;
  marca.addEventListener('click', () => cuentaSuHistoria(personaje));
  mapa.appendChild(marca);
}

/* ------------------------------------------------------------ en la página Avatares */

function cuandoSale(personaje) {
  const faltan = faltanDias(personaje);
  if (faltan) return `<small>${faltan === 1 ? 'Sale mañana' : `Sale en ${faltan} días`}</small>`;
  return `<small><a href="${paginaDelMapa(personaje.mapa)}">Sale hoy</a></small>`;
}

function fichaDelPersonaje(personaje) {
  const donde = personaje.mapa === 'central' ? 'En el mapa del mundo' : conLugar('En', personaje.mapa);
  return loConoces(personaje.id)
    ? `<li><button type="button" data-personaje="${personaje.id}">${laFigura(personaje, 96, ' loading="lazy"')}<b>${escapa(personaje.nombre)}</b><small>Leer su historia</small></button></li>`
    : `<li class="falta"><span>${laFigura(personaje, 96, ' loading="lazy"')}<b>${escapa(donde)}</b>${cuandoSale(personaje)}</span></li>`;
}

export function laSeccionDePersonajes() {
  const van = personajesConocidos().length;
  const total = LOS_PERSONAJES.length;
  return `<section class="pj-album" id="personajes"><h2>Los personajes de los retratos</h2><p>Cada retrato vive en algún lugar de Mitopía. Todos los días sale uno a pasear por cada mapa. Si lo encuentras y lo tocas, te cuenta su historia, te da ${miles(REGALO)} MP y te regala su calcomanía.</p><p class="centro">Conoces a <b>${van}</b> de ${total}. ${barraDeAvance(van, total)}</p><ul>${LOS_PERSONAJES.map(fichaDelPersonaje).join('')}</ul></section>`;
}

export function atiendeElAlbumDePersonajes(zona) {
  todos('[data-personaje]', zona).forEach(boton => {
    boton.addEventListener('click', () => cuentaSuHistoria(personajePorId(boton.dataset.personaje)));
  });
}
