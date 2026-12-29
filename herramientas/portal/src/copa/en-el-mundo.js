/* La campaña de la Copa del Gran Árbol: lo que se ve de ella fuera de sus páginas, desde que se publica hasta un día
   después de que cierra.

   - En la portada (también de visita), un anuncio con la cuenta regresiva, Los Diez y la invitación de Don Sabio. En un
     celular va debajo de «Hoy en Mitopía», que ocupa la primera pantalla y lleva arriba la señal de la Copa.
   - En las demás páginas, un listón delgado que dice qué está pasando; se puede quitar por el resto del día. En un
     celular no sale en los mapas, que tienen que caber enteros en la primera pantalla.
   - En los mapas sale a pasear quien compite por esa tierra (viajeros/personajes.js) y, en el del Centro, está el Estadio.
   - Quienes atienden las tiendas también hablan de la Copa. */
import { cuentaId } from '../cuenta/sesion.js';
import { almacen } from '../nucleo/almacen.js';
import { busca, escapa, todos } from '../nucleo/dom.js';
import { PAGINA } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { COPA, enQueVa, losDuelos, seAnuncia } from './calendario.js';
import { miCopa } from './estado.js';

const CADA = 1000;
const QUITADO = 'copa_liston'; /* el día en que quitaste el listón */
const CELULAR = '(max-width:700px)'; /* la misma medida de copa/en-todas.css */
export const EVENTO = 'mitopia-copa'; /* se avisa en el documento cuando abre o cierra algo de la Copa */

/* Las páginas de la Copa ya lo dicen todo; en los juegos, el Centro de mando y la entrada no se interrumpe. */
const SIN_LISTON = [
  ...['portada', 'estadio', 'copa', 'estelar', 'los-diez', 'campeones', 'duelo'],
  ...['juego', 'aventura', 'mando', 'entrar', 'reglamento', 'privacidad', 'terminos', 'familias'],
];

const porClave = Object.fromEntries(COPA.diez.map(uno => [uno.clave, uno]));

/* ------------------------------------------------------------ la cuenta regresiva */

const dosCifras = numero => String(numero).padStart(2, '0');

/* Lo que falta, por partes: [['1', 'día'], ['05', 'h'], …]. Los días solo salen si hay. */
export function partesDelReloj(milisegundos) {
  const segundos = Math.max(0, Math.ceil(milisegundos / 1000));
  const dias = Math.floor(segundos / 86400);
  const partes = [
    [dosCifras(Math.floor(segundos / 3600) % 24), 'h'],
    [dosCifras(Math.floor(segundos / 60) % 60), 'min'],
    [dosCifras(segundos % 60), 's'],
  ];
  return dias ? [[String(dias), dias === 1 ? 'día' : 'días'], ...partes] : partes;
}

const caraDelReloj = hasta =>
  partesDelReloj(hasta - Date.now())
    .map(([cuanto, que]) => `<span><b>${cuanto}</b><small>${que}</small></span>`)
    .join('');

/* Un reloj que cuenta hacia atrás. Lo mueve `daCuerda`, esté en la página que esté. */
export function relojDeLaCopa(hasta) {
  return `<span class="copa-reloj" role="timer" data-copa-hasta="${hasta}">${caraDelReloj(hasta)}</span>`;
}

/* Lo que está pasando, para saber si algo cambió: la fase, el torneo de hoy y el duelo que se juega. */
function loDeAhora() {
  const { fase, torneo } = enQueVa();
  const { vivo } = losDuelos();
  return [fase, torneo ? torneo.clave : '', vivo ? vivo.numero : ''].join();
}

function daCuerda() {
  let antes = loDeAhora();
  setInterval(() => {
    todos('[data-copa-hasta]').forEach(reloj => {
      reloj.innerHTML = caraDelReloj(+reloj.dataset.copaHasta);
    });
    const ahora = loDeAhora();
    if (ahora === antes) return;
    antes = ahora;
    document.dispatchEvent(new CustomEvent(EVENTO));
  }, CADA);
}

/* ------------------------------------------------------------ el anuncio */

const nombre = clave => escapa(porClave[clave].nombre);
const losQueJuegan = ({ yo, el, final }) => (final ? 'la Gran Final' : `${nombre(yo)} contra ${nombre(el)}`);

/* Qué se dice según cómo va: { titulo, corto, dice, hasta, pagina, boton }. `corto` es para el listón. */
function loQueSeAnuncia() {
  const { fase, torneo, cambia } = enQueVa();
  const { vivo } = losDuelos();
  const ganada = torneo && (miCopa().torneos[torneo.clave] || {}).ganada;
  if (fase === 'antes') {
    const dice = 'Tres días. Diez rivales. Una Copa. Los premios de la primera edición no se vuelven a entregar.';
    return {
      titulo: 'La Copa empieza en',
      corto: 'Empieza en',
      dice,
      hasta: cambia,
      pagina: 'estadio.html',
      boton: 'Entrar al Estadio',
    };
  }
  if (fase === 'despues') {
    const dice = 'Los nombres de quienes ganaron ya están en la raíz.';
    return {
      titulo: 'La primera Copa ya es historia',
      corto: 'Mira quién ganó',
      dice,
      pagina: 'campeones.html',
      boton: 'Ver el Muro de Campeones',
    };
  }
  if (vivo) {
    const dice = `Se juega ${losQueJuegan(vivo)} en la Mesa Raíz.`;
    const titulo = 'Duelo en vivo';
    return { titulo, corto: titulo, dice, pagina: 'estelar.html', boton: 'Entrar a verlo', vivo: true };
  }
  const ultima = torneo === COPA.torneos[COPA.torneos.length - 1];
  const titulo = ultima ? 'La Copa cierra en' : 'La siguiente copa abre en';
  const corto = ultima ? 'Cierra en' : 'La siguiente, en';
  const dice = ganada
    ? `La ${torneo.nombre} ya es tuya. ${ultima ? '¿Te falta otra? Las tres siguen abiertas.' : 'Mañana se abre otra.'}`
    : `Hoy está en juego la ${torneo.nombre}. Entrar es gratis y puedes intentarlo cuantas veces quieras.`;
  return { titulo, corto, dice, hasta: cambia, pagina: 'copa.html', boton: 'Jugar la Copa' };
}

const boton = ({ pagina, boton: texto, vivo }, clase) =>
  `<a class="btn ${vivo ? 'azul' : 'verde-b'} ${clase}" href="${pagina}">${texto}</a>`;

const INVITACION = `<details class="copa-invitacion"><summary>Leer la invitación de Don Sabio</summary><div><p>Hola:</p><p>Llevo el libro de los duelos desde que tengo memoria, y nunca habíamos hecho una Copa. Este año la raíz amaneció llena de hojas doradas y entendí que ya tocaba.</p><p>Trae lo que tengas en la mochila. Una escoba de paja le ha ganado a una corona; lo vi yo. En esta mesa cada tesoro cuenta.</p><p>Hay once asientos y diez rivales. No preguntes por el otro: ven a jugar.</p><p class="copa-firma">Don Sabio, juez de la Copa</p></div></details>`;

const losDiez = () =>
  `<ul class="copa-diez">${COPA.diez.map(({ clave }) => `<li><a href="los-diez.html#${clave}"><img src="img/personajes/r-${clave}-c.webp" width="52" height="52" alt="${nombre(clave)}" decoding="async"></a></li>`).join('')}</ul>`;

const TAMANOS_DEL_CARTEL = '(max-width:700px) 124px, 236px'; /* los de copa/en-todas.css */
const enAnchos = tipo => [480, 960].map(ancho => `img/duelo/cartel-${ancho}.${tipo} ${ancho}w`).join(', ');

/* El cartel no trae letras: el listón de abajo viene liso y aquí se escribe lo que dice. */
const elCartel = () =>
  `<a class="copa-cartel" href="estadio.html" aria-label="Cartel de la Copa: entrar al Estadio"><picture><source type="image/avif" srcset="${enAnchos('avif')}" sizes="${TAMANOS_DEL_CARTEL}"><img src="img/duelo/cartel-480.webp" srcset="${enAnchos('webp')}" sizes="${TAMANOS_DEL_CARTEL}" width="480" height="640" alt="" decoding="async"></picture><span aria-hidden="true"><b>Copa del Gran Árbol</b><i>Cada tesoro cuenta</i></span></a>`;

/* El anuncio grande: en la portada y en la sala del Duelo (`donde`). */
export function anuncioDeLaCopa(donde) {
  if (!seAnuncia()) return '';
  const dicho = loQueSeAnuncia();
  /* La sala del Duelo ya trae el emblema en su cabecera: ahí va la copa que se juega. */
  const dibujo = donde === 'portada' ? 'img/duelo/emblema.webp' : (enQueVa().torneo || COPA.torneos[0]).trofeo.dibujo;
  return `<section class="copa-anuncio" data-donde="${donde}" aria-label="Copa del Gran Árbol"><img class="copa-emblema" src="${dibujo}" width="120" height="120" alt=""><div><p class="copa-rotulo">Copa del Gran Árbol · 29, 30 y 31 de diciembre</p><h2>${dicho.vivo ? '<i class="copa-punto" aria-hidden="true"></i>' : ''}${dicho.titulo}</h2>${dicho.hasta ? relojDeLaCopa(dicho.hasta) : ''}<p>${dicho.dice}</p><p class="copa-botones">${boton(dicho, '')}${dicho.pagina === 'estadio.html' ? '' : ' <a class="btn gris" href="estadio.html">El Estadio</a>'}</p></div>${donde === 'portada' ? `${elCartel()}${losDiez()}${INVITACION}` : ''}</section>`;
}

function ponEnLaPortada() {
  const antes = busca('.copa-anuncio');
  const contenido = busca('#contenido');
  const hoy = busca('#hoy', contenido);
  const nuevo = document.createElement('div');
  nuevo.innerHTML = anuncioDeLaCopa('portada');
  if (antes) antes.replaceWith(...nuevo.childNodes);
  else if (hoy && cuentaId && matchMedia(CELULAR).matches) (busca('#destacados-hoy') || hoy).after(nuevo.firstChild);
  else contenido.insertBefore(nuevo.firstChild, hoy || contenido.firstChild);
  const senal = busca('.copa-senal');
  if (senal) senal.outerHTML = senalDeLaCopa();
}

/* La señal de la Copa para el encabezado de «Hoy en Mitopía» (portada/hoy.js): se ve desde la primera pantalla. */
export function senalDeLaCopa() {
  if (!seAnuncia()) return '';
  const { vivo, pagina } = loQueSeAnuncia();
  return `<a class="copa-senal${vivo ? ' en-vivo' : ''}" href="${pagina}">${vivo ? 'Copa en vivo' : 'La Copa'}</a>`;
}

/* El listón de las demás páginas. */
function ponElListon() {
  const antes = busca('.copa-liston');
  const dicho = loQueSeAnuncia();
  const liston = document.createElement('aside');
  liston.className = `copa-liston${dicho.vivo ? ' en-vivo' : ''}`;
  liston.setAttribute('aria-label', 'Copa del Gran Árbol');
  liston.innerHTML = `<a class="copa-ir" href="${dicho.pagina}"><img src="img/duelo/emblema.webp" width="32" height="32" alt=""><span class="copa-dicho"><b>Copa del Gran Árbol</b> <span>${dicho.corto}</span></span>${dicho.hasta ? relojDeLaCopa(dicho.hasta) : ''}</a><button type="button" aria-label="Quitar este aviso por hoy">×</button>`;
  busca('button', liston).addEventListener('click', () => {
    almacen.set(QUITADO, claveDelDia());
    liston.remove();
  });
  if (antes) antes.replaceWith(liston);
  else busca('#contenido').insertBefore(liston, busca('#contenido').firstChild);
}

/* ------------------------------------------------------------ en los mapas y en las tiendas */

/* Dónde se levanta el Estadio en el mapa del Centro: entre la Farmacia y el puente, sin tapar edificios, letreros ni a
   quien pasea. La medida es el pie de su letrero. */
const EN_EL_CENTRO = 'left:57%;top:99%';

function ponElEstadio() {
  const mapa = busca('.mapa');
  if (!mapa || PAGINA !== 'isla' || busca('.copa-en-el-mapa', mapa)) return;
  mapa.insertAdjacentHTML(
    'beforeend',
    `<a class="copa-en-el-mapa" href="estadio.html" style="${EN_EL_CENTRO}"><img src="img/duelo/estadio-por-fuera.webp" width="400" height="361" alt=""><b>Estadio<span> de la Raíz</span></b></a>`,
  );
}

const FRASES_DE_TIENDA = [
  '¿Ya viste quién juega hoy en el Estadio? Yo cierro cinco minutos antes.',
  'Mi mejor carta es una que nadie quería comprar. Cada tesoro cuenta.',
  '¡A la raíz! Perdón, es la costumbre de estos días.',
  'Dicen que en la grada hay once asientos. Yo conté diez rivales. Tú cuéntalos.',
  'Si le ganas a Avellana, no le regales un empate. Es consejo de la casa.',
];

/* Dos frases de la Copa entre las de quien atiende; cuáles, según el día y la tienda. */
function daDeQueHablar() {
  const { fase } = enQueVa();
  if (fase === 'despues') return;
  todos('.tendero[data-frases]').forEach(tendero => {
    const suyas = JSON.parse(tendero.dataset.frases);
    const cual = (new Date().getDate() + PAGINA.length) % FRASES_DE_TIENDA.length;
    const nuevas = [FRASES_DE_TIENDA[cual], FRASES_DE_TIENDA[(cual + 2) % FRASES_DE_TIENDA.length]];
    tendero.dataset.frases = JSON.stringify([nuevas[0], ...suyas, nuevas[1]]);
  });
}

/* Lo que toca poner en esta página: el anuncio, el listón o nada. */
function cualAnuncio() {
  if (PAGINA === 'portada') return ponEnLaPortada;
  const enUnMapa = busca('.mapa') && matchMedia(CELULAR).matches;
  if (SIN_LISTON.includes(PAGINA) || enUnMapa || almacen.get(QUITADO) === claveDelDia()) return null;
  return ponElListon;
}

/* Todo lo de la campaña que toca en esta página. Se llama antes de que la página se muestre: así nada brinca. */
export function laCampana() {
  daCuerda();
  if (!seAnuncia()) return;
  ponElEstadio();
  daDeQueHablar();
  const pon = cualAnuncio();
  if (!pon) return;
  pon();
  document.addEventListener(EVENTO, () => {
    if (pon === ponEnLaPortada || busca('.copa-liston')) pon();
  });
}
