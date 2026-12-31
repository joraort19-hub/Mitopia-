/* Los sucesos sorpresa: en qué páginas salen y la puerta de la carpeta sucesos/ del sitio, que los reparte y los pinta. */
import { preferencias } from '../cuenta/preferencias.js';
import { tieneCuenta } from '../cuenta/sesion.js';
import { ponLaBarraAlDia } from '../marco/barra.js';
import { imagenDe } from '../mitpet/retrato.js';
import { enUnRato } from '../nucleo/arranque.js';
import { rincon, tiempoDeLectura } from '../nucleo/avisos.js';
import { escapa } from '../nucleo/dom.js';
import { miles } from '../nucleo/numeros.js';
import { DATOS, lugarDeHoy, PAGINA, TIERRA, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { esElPrimerDia } from '../nucleo/turnos.js';
import { da, icono } from '../partida/objetos.js';
import { guardaLaPartida, mitpetActivo, partida } from '../partida/partida.js';

const REGALOS_AL_DIA = 8;

/* Donde una sorpresa estorba: a media partida, al entrar, al trabajar en el Centro de mando y al leer lo legal. */
const SIN_SORPRESAS = [
  '',
  '404',
  'aventura',
  'duelo',
  'entrar',
  'familias',
  'foto',
  'juego',
  'mando',
  'privacidad',
  'reglamento',
  'sinconexion',
  'terminos',
];

export const salenSucesosEn = (pagina, gustos) => gustos.sucesos !== false && !SIN_SORPRESAS.includes(pagina);

/** La tierra de esta página: la del mapa o la del lugar que se está viendo («draco-ryokan» es de Draco). */
function tierraDeAqui() {
  const [delLugar] = lugarDeHoy().split('-');
  return TIERRA || (TIERRAS[delLugar] ? delLugar : '');
}

export function regalosDeHoy() {
  const { d: dia, n: cuantos } = partida?.clasico?.sucesos || {};
  return dia === claveDelDia() ? cuantos : 0;
}

const quedanRegalos = () => regalosDeHoy() < REGALOS_AL_DIA;

/* 'mp:500' son Mitopuntos; 'com:mango', una comida. Devuelve si se pudo dar. */
function entrega(regalo) {
  const [tipo, cual] = regalo.split(':');
  if (tipo === 'mp') partida.coins += Number(cual);
  return tipo === 'mp' || (Boolean(DATOS.com[cual]) && da(partida, regalo));
}

function recoge(regalo) {
  if (!quedanRegalos() || !entrega(regalo)) return false;
  partida.clasico.sucesos = { d: claveDelDia(), n: regalosDeHoy() + 1 };
  ponLaBarraAlDia();
  return guardaLaPartida();
}

/** La puerta: lo único del portal que ven los módulos de sucesos/. */
export function puertaDeLosSucesos() {
  const mitpet = mitpetActivo();
  return {
    direccion: MITOPIA_HOJA.archivo + location.search,
    tierra: tierraDeAqui(),
    conCuenta: tieneCuenta(),
    mitpet: mitpet ? mitpet.name : '',
    retrato: lado => imagenDe('activa', lado, '', ' data-expr="happy"'),
    icono,
    nombreDeComida: id => (DATOS.com[id] || [''])[0],
    quedanRegalos,
    recoge,
    escapa,
    numero: miles,
    tiempoDeLectura,
    rincon: rincon(),
  };
}

export function esperaLosSucesos() {
  if (esElPrimerDia() || !salenSucesosEn(PAGINA, preferencias())) return;
  enUnRato()
    .then(() => import('./sucesos/sorpresa.js'))
    .then(({ empieza }) => empieza(puertaDeLosSucesos()))
    .catch(error => console.error(error));
}
