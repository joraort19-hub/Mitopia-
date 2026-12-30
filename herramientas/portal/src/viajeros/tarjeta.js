/* La tarjeta de viajero: al tocar el nombre de alguien se ve su avatar, su Mitpet, sus medallas y su tierra favorita.
   Quien juega en línea la comparte en su perfil (columna `tarjeta`); la de los vecinos del dispositivo sale de su partida.

   La abren los enlaces a un perfil («plaza.html?hoja=jugadores&j=…») y los nombres de `nombreQueSeToca`. */
import { cuentas } from '../cuenta/cuentas.js';
import { medallonDeAvatar } from '../cuenta/avatares.js';
import { conMarco } from '../cuenta/marcos.js';
import { tituloDeNivel } from '../cuenta/progreso.js';
import { cuentaId, nombreDeCuenta } from '../cuenta/sesion.js';
import { conectaConLaNube, laNube, tieneSesion } from '../enlinea/nube.js';
import { imagenDe, pintaLosRetratos } from '../mitpet/retrato.js';
import { nivelDeFama, NIVELES_DE_FAMA } from '../mundo/fama.js';
import { busca, escapa } from '../nucleo/dom.js';
import { TIERRAS, vistaDeTierra } from '../nucleo/pagina.js';
import { ventana } from '../nucleo/ventanas.js';
import { medallaDeLogro } from '../paginas/insignias.js';
import { LOGROS_POR_NIVEL, NIVELES } from '../paginas/misiones.js';
import { escudo } from '../mundo/tierras.js';
import { leePartidaDe } from '../partida/almacen.js';
import { partida } from '../partida/partida.js';
import { especieDeHoy } from '../partida/retirados.js';

const LADO = 84;
const MEDALLAS_A_LA_VISTA = 6;
const DE_PERFIL = /(?:^|\/)plaza\.html\?hoja=jugadores&j=([0-9a-f-]{36})(?:$|[&#])/i;
const COLUMNAS = 'id,nick,nivel,criatura,criaturas,lema,tarjeta';

/* ------------------------------------------------------------ lo que se comparte */

/* La tierra donde más te conocen; si en ninguna, la que más has visitado. */
function tierraFavorita(clasico) {
  const fama = (clasico.m240 || {}).fama || {};
  const visitas = clasico.visTie || {};
  const [primera] = Object.keys(TIERRAS)
    .filter(tierra => fama[tierra] > 0 || visitas[tierra] > 0)
    .sort((una, otra) => (fama[otra] | 0) - (fama[una] | 0) || (visitas[otra] | 0) - (visitas[una] | 0));
  return primera || '';
}

/* Una cifra por logro, en el orden de la página Logros: 0 sin medalla, 1 bronce, 2 plata y 3 oro. */
function cifrasDeLosLogros(clasico) {
  const ganadas = (clasico.m236 || {}).log || {};
  return LOGROS_POR_NIVEL.map(([id]) => [2, 1, 0].find(nivel => ganadas[id + nivel]) + 1 || 0).join('');
}

/** Lo que la tarjeta cuenta de una partida. en-linea.js lo sube con el perfil. */
export function loQueSeComparte({ clasico = {} } = {}) {
  const tierra = tierraFavorita(clasico);
  return {
    avatar: clasico.avatar || '',
    marco: clasico.marco || '',
    medallas: cifrasDeLosLogros(clasico),
    tierra,
    fama: nivelDeFama(((clasico.m240 || {}).fama || {})[tierra] | 0),
  };
}

/* ------------------------------------------------------------ de quién es */

function deUnaPartida(suPartida, nick) {
  const { pets = [], active = 0, level = 1 } = suPartida;
  return { nick, nivel: level, mitpet: pets[active] || pets[0], cuantos: pets.length, ...loQueSeComparte(suPartida) };
}

function deUnVecino(clave) {
  const propia = clave === cuentaId;
  const nick = propia ? nombreDeCuenta : (cuentas()[clave] || {}).nick;
  const suPartida = propia ? partida : leePartidaDe(clave);
  if (!nick || !suPartida) return null;
  return {
    ...deUnaPartida(suPartida, nick),
    propia,
    caminos: propia
      ? [{ txt: 'Cambiar mi avatar', cls: 'azul', href: 'album.html?hoja=avatares' }]
      : suPartida.tienda
        ? [{ txt: 'Ver su tienda', cls: 'verde-b', href: `tienda.html?u=${encodeURIComponent(clave)}` }]
        : [],
  };
}

/* Un perfil del servidor. Quien no ha vuelto desde la v28.4 todavía no comparte su tarjeta: se ve lo demás. */
function deUnPerfil(perfil, nube) {
  const enLinea = nube.gente()[perfil.id];
  const propia = perfil.id === nube.yo().id;
  const caminos = [{ txt: 'Ver su perfil', cls: 'azul', href: `plaza.html?hoja=jugadores&j=${perfil.id}` }];
  if (enLinea && !propia) caminos.unshift({ txt: 'Ir a donde está', cls: 'verde-b', href: enLinea.u });
  if (propia) caminos[0].txt = 'Ver mi perfil';
  return {
    ...(perfil.tarjeta || {}),
    nick: perfil.nick,
    nivel: perfil.nivel,
    mitpet: nube.limpiaPet(perfil.criatura),
    cuantos: perfil.criaturas | 0,
    lema: nube.amable(perfil.lema, 80),
    lugar: enLinea && !propia ? enLinea.t || enLinea.p : '',
    propia,
    caminos,
  };
}

function pideElPerfil({ id, nick }) {
  return conectaConLaNube().then(conexion => {
    if (!conexion) throw new Error('Failed to fetch');
    const perfiles = conexion.cl.from('perfiles').select(COLUMNAS);
    return (id ? perfiles.eq('id', id) : perfiles.eq('nick', nick)).maybeSingle().then(({ data, error }) => {
      if (error) throw error;
      return data && deUnPerfil(data, conexion.n);
    });
  });
}

/* ------------------------------------------------------------ cómo se ve */

function elRetrato({ avatar, marco, mitpet }) {
  const deAvatar = medallonDeAvatar(avatar, LADO, marco);
  if (deAvatar) return deAvatar;
  const dibujo = mitpet ? imagenDe(mitpet, LADO, '') : '<img src="img/especies/pompon.svg" alt="">';
  return conMarco(`<span class="avatar" style="width:${LADO}px;height:${LADO}px">${dibujo}</span>`, marco);
}

function lasMedallas(cifras) {
  const ganadas = [...String(cifras || '')]
    .map((cifra, indice) => ({ nivel: cifra - 1, indice }))
    .filter(({ nivel, indice }) => NIVELES[nivel] && LOGROS_POR_NIVEL[indice])
    .sort((una, otra) => otra.nivel - una.nivel);
  if (!ganadas.length) return '<p class="tv-nada">Todavía no gana medallas.</p>';
  const demas = ganadas.length - MEDALLAS_A_LA_VISTA;
  const cada = ({ nivel, indice }) => {
    const dice = escapa(`${LOGROS_POR_NIVEL[indice][1]}, medalla de ${NIVELES[nivel].toLowerCase()}`);
    return `<li><span role="img" aria-label="${dice}" title="${dice}">${medallaDeLogro(indice, nivel)}</span></li>`;
  };
  return `<ul>${ganadas.slice(0, MEDALLAS_A_LA_VISTA).map(cada).join('')}${demas > 0 ? `<li class="tv-mas">y ${demas} más</li>` : ''}</ul>`;
}

function suMitpet({ mitpet, cuantos }) {
  if (!mitpet) return '<p class="tv-nada">Todavía no tiene Mitpet.</p>';
  const deHoy = { ...mitpet, species: especieDeHoy(mitpet.species) };
  return `${imagenDe(deHoy, 132, `Retrato de ${mitpet.name}`, ' data-expr="happy"')}<p><b>${escapa(mitpet.name)}</b>${cuantos > 1 ? `<small>y ${cuantos - 1} Mitpet${cuantos > 2 ? 's' : ''} más</small>` : ''}</p>`;
}

function laTarjeta(quien) {
  const tierra = TIERRAS[quien.tierra] ? quien.tierra : '';
  const vista = tierra ? vistaDeTierra(tierra) : 'img/mapa-central-480.webp';
  const conocen = tierra && quien.fama > 0 ? `<small>${NIVELES_DE_FAMA[Math.min(quien.fama, 4)][1]}</small>` : '';
  return `<article class="tv"><div class="tv-postal"><img src="${vista}" width="480" height="${tierra ? 320 : 270}" alt="">${tierra ? `<span class="tv-sello">${escudo(tierra, 54)}</span>` : ''}</div><header class="tv-quien">${elRetrato(quien)}<div><h3>${escapa(quien.nick)}</h3><p>${tituloDeNivel(quien.nivel)} · nivel ${quien.nivel | 0}</p>${quien.lugar ? `<p class="tv-ahora">En línea: ${escapa(quien.lugar)}</p>` : ''}</div></header>${quien.lema ? `<p class="tv-lema">«${escapa(quien.lema)}»</p>` : ''}<div class="tv-datos"><section class="tv-mitpet"><h4>${quien.propia ? 'Tu Mitpet' : 'Su Mitpet'}</h4>${suMitpet(quien)}</section><section class="tv-medallas"><h4>Medallas</h4>${lasMedallas(quien.medallas)}<h4>Tierra favorita</h4>${tierra ? `<p class="tv-tierra"><b>${escapa(TIERRAS[tierra])}</b>${conocen}</p>` : '<p class="tv-nada">Todavía no sale de viaje.</p>'}</section></div></article>`;
}

/** Abre la tarjeta de `quien`: { vecino } de este dispositivo, o { id } o { nick } del Mundo en línea. */
export function abreLaTarjeta(quien) {
  const deAqui = quien.vecino && deUnVecino(quien.vecino);
  if (quien.vecino && !deAqui) return;
  const recuadro = ventana({
    titulo: 'Tarjeta de viajero',
    html: '<div class="tv-hueco"></div>',
    botones: [{ txt: 'Cerrar', cls: 'gris' }],
  });
  recuadro.classList.add('viajero');
  const hueco = busca('.tv-hueco', recuadro);
  const pon = datos => {
    hueco.innerHTML = laTarjeta(datos);
    const caminos = datos.caminos.map(({ txt, cls, href }) => `<a class="btn ${cls}" href="${href}">${txt}</a>`);
    busca('.dlg-pie button', recuadro).insertAdjacentHTML('beforebegin', caminos.join(''));
    pintaLosRetratos();
  };
  if (deAqui) {
    pon(deAqui);
    return;
  }
  (function trae() {
    MITOPIA_ESTADO.pon(hueco, 'espera', { chica: true, texto: 'Buscando su tarjeta.', alReintentar: trae });
    pideElPerfil(quien).then(
      datos => {
        if (datos) pon(datos);
        else hueco.innerHTML = '<p class="tv-nada">Ya no está en Mitopía. Puede que haya cerrado su cuenta.</p>';
      },
      error => MITOPIA_ESTADO.fallo(hueco, error, { chica: true, alReintentar: trae }),
    );
  })();
}

/* ------------------------------------------------------------ los nombres que se tocan */

/** Un nombre que abre su tarjeta: el de un vecino del dispositivo (con su clave) o el de alguien en línea. */
export function nombreQueSeToca(nick, vecino) {
  const de = vecino ? `data-vecino="${escapa(vecino)}"` : `data-viajero="${escapa(nick)}"`;
  return `<button type="button" class="nombre-v" ${de} aria-label="Tarjeta de viajero de ${escapa(nick)}">${escapa(nick)}</button>`;
}

export function atiendeLosNombres() {
  document.addEventListener('click', evento => {
    if (evento.defaultPrevented || evento.button || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    const tocado =
      evento.target.closest &&
      evento.target.closest('[data-vecino],[data-viajero],a[href*="plaza.html?hoja=jugadores&j="]');
    if (!tocado || tocado.closest('.viajero')) return; /* desde la tarjeta sí se va al perfil */
    const { vecino, viajero } = tocado.dataset;
    const [, id] = (tocado.matches('a') && DE_PERFIL.exec(tocado.getAttribute('href'))) || [];
    if (!vecino && !viajero && !(id && tieneSesion() && laNube())) return;
    evento.preventDefault();
    if (viajero && viajero === nombreDeCuenta) abreLaTarjeta({ vecino: cuentaId });
    else abreLaTarjeta(vecino ? { vecino } : { id, nick: viajero });
  });
}
