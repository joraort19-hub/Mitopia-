/* Con quién puedes vivir. En cada tierra hay un Mitpet que se va con quien llegue: son los nueve para empezar. Los demás se
   hacen tus amigos cuando exploras su tierra (mundo/huellas.js), y una vez que lo son, lo son para siempre. El día de su
   especie cualquiera los puede adoptar. */
import POR_TIERRA from '../datos/amistades.json' with { type: 'json' };
import { apuntaElAviso } from '../nucleo/avisos.js';
import { conLugar, DATOS, paginaDeTierra } from '../nucleo/pagina.js';
import { huellasEn } from '../mundo/huellas.js';
import { partida } from '../partida/partida.js';

/* Las huellas que pide cada uno, por su lugar en la lista de su tierra. */
const HUELLAS = [0, 6, 15, 30];

export const LOS_QUE_ESPERAN = Object.values(POR_TIERRA).map(([primero]) => primero);

const tierraDeLaEspecie = especie => Object.keys(POR_TIERRA).find(tierra => POR_TIERRA[tierra].includes(especie));

const esSuDia = especie => DATOS.dias[especie] === `${new Date().getMonth() + 1}-${new Date().getDate()}`;

/* Cómo va tu amistad con una especie: su tierra, las huellas que pide, las que llevas y si ya se puede ir contigo. */
export function amistadCon(especie) {
  const tierra = tierraDeLaEspecie(especie);
  const pide = HUELLAS[POR_TIERRA[tierra].indexOf(especie)];
  const lleva = Math.min(pide, huellasEn(tierra));
  const { amigos = [] } = partida.clasico;
  return {
    especie,
    nombre: DATOS.esp[especie][0],
    tierra,
    pide,
    lleva,
    yaEs: lleva >= pide || amigos.includes(especie) || esSuDia(especie),
  };
}

/* El siguiente amigo por hacer en una tierra, si queda alguno. */
export function elSiguienteAmigo(tierra) {
  return POR_TIERRA[tierra].map(amistadCon).find(({ yaEs }) => !yaEs);
}

export const cuantasFaltan = ({ pide, lleva }) => `${pide - lleva} ${pide - lleva === 1 ? 'huella' : 'huellas'}`;

export const barraDeAmistad = ({ pide, lleva }) =>
  `<span class="am-barra" role="img" aria-label="${lleva} de ${pide} huellas"><i style="width:${Math.round((lleva / pide) * 100)}%"></i></span>`;

export const caritaDe = (especie, lado) =>
  `<img src="img/especies/chicos/${especie}.webp" width="${lado}" height="${lado}" alt="" loading="lazy" decoding="async">`;

/* Anota a los amigos nuevos y lo cuenta. Quien ya vivía contigo cuenta como amigo desde antes, sin aviso. */
export function anotaALosAmigos() {
  const { clasico, pets } = partida;
  const desdeAntes = !clasico.amigos;
  const amigos = (clasico.amigos ||= []);
  pets.forEach(({ species }) => {
    if (DATOS.esp[species] && !amigos.includes(species)) amigos.push(species);
  });
  Object.keys(POR_TIERRA).forEach(tierra => {
    POR_TIERRA[tierra].slice(1).forEach(especie => {
      const { pide, lleva, nombre } = amistadCon(especie);
      if (lleva < pide || amigos.includes(especie)) return;
      amigos.push(especie);
      if (desdeAntes) return;
      apuntaElAviso(
        caritaDe(especie, 56),
        `${nombre} ya es tu amigo`,
        `Exploraste tanto ${conLugar('en', tierra)} que quiere irse contigo. Te espera en el Refugio.`,
        '',
        1,
        1,
      );
    });
  });
}

/* La tarjeta de «Hoy por aquí»: quién vive en esta tierra y cuánto falta para que sea tu amigo. */
export function tarjetaDeLaAmistad(tierra) {
  if (!POR_TIERRA[tierra]) return null;
  const amistad = elSiguienteAmigo(tierra);
  if (!amistad) return null;
  return {
    cual: 'amistad',
    dibujo: caritaDe(amistad.especie, 64),
    titulo: `${amistad.nombre} vive aquí`,
    dice: `Llevas ${amistad.lleva} de ${amistad.pide} huellas para que sea tu amigo. Dejas una en cada lugar nuevo que conoces, cada día que vienes y en cada nivel de la Aventura.`,
    botones: [{ txt: 'Ver a los demás', href: 'adoptar.html#por-conocer' }],
  };
}

/* El botón de su ficha: adoptarlo si ya es tu amigo; si no, su tierra. */
export function botonDeAmistad(especie) {
  const amistad = amistadCon(especie);
  if (amistad.yaEs) {
    return `<a class="btn verde-b" href="adoptar.html?especie=${especie}#adoptar-form"><i class="ic ic-huella" aria-hidden="true"></i> Adoptar a ${amistad.nombre}</a>`;
  }
  return `<span class="mpv-amistad">Vive ${conLugar('en', amistad.tierra)}. ${barraDeAmistad(amistad)} ${amistad.lleva} de ${amistad.pide} huellas</span><a class="btn verde-b" href="${paginaDeTierra(amistad.tierra)}">Explorar su tierra</a>`;
}

/* Lo que se le contesta a quien pide a uno que todavía no es su amigo. */
export function todaviaNo(especie) {
  const amistad = amistadCon(especie);
  return `${amistad.nombre} todavía no te conoce. Vive ${conLugar('en', amistad.tierra)}: te ${amistad.pide - amistad.lleva === 1 ? 'falta' : 'faltan'} ${cuantasFaltan(amistad)} para que sea tu amigo.`;
}
