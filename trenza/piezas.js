// Mitopía · La Trenza: los dibujos y piezas que comparten sus páginas.
import { HILOS as LOS_HILOS, LUGARES } from './indice.js';
import { HILOS, yaSeOyo } from './reglas.js';

/** Un icono de la interfaz del portal (los de la clase «ic»). */
export const ic = (nombre) => `<i class="ic ic-${nombre}" aria-hidden="true"></i>`;

/** El icono de un hilo: una hoja, una estrella o un engrane. */
export const elIcono = (hilo) => ic(LOS_HILOS[hilo].icono);

/** «la Raíz», «la Chispa», «el Engrane»; con `de`, «de la Raíz», «del Engrane». */
export function conArticulo(hilo, de = false) {
  const { nombre } = LOS_HILOS[hilo], esEl = hilo === 'engrane';
  if (de) return esEl ? `del ${nombre}` : `de la ${nombre}`;
  return `${esEl ? 'el' : 'la'} ${nombre}`;
}

/** Los tres hilos de un nudo, encendidos los que ya se oyeron. */
export function losTresHilos(mio, nudo) {
  const oidos = HILOS.filter((hilo) => yaSeOyo(mio, nudo, hilo)), dice = oidos.length ? `Oíste ${oidos.map((hilo) => conArticulo(hilo)).join(' y ')}` : 'Sin oír';
  return `<span class="tz-tres" role="img" aria-label="${dice}">${HILOS.map((hilo) => `<span class="${oidos.includes(hilo) ? 'tz-si' : ''}">${elIcono(hilo)}</span>`).join('')}</span>`;
}

/** La cara de quien habla. Si no tiene retrato, el icono de su hilo. */
export const laCara = (cara, hilo, lado = 64) => (cara
  ? `<img class="tz-cara" src="img/${cara}" width="${lado}" height="${lado}" alt="" decoding="async">`
  : `<span class="tz-cara tz-de-${hilo}">${elIcono(hilo)}</span>`);

/** La ilustración completa de un lugar. `medida` dice qué tan ancha se ve (el «sizes» de siempre). */
export function laVista(lugar, medida) {
  const { escena } = LUGARES[lugar], tamanos = (tipo) => [640, 1280].map((ancho) => `img/interiores/${escena}-${ancho}.${tipo} ${ancho}w`).join(', ');
  return `<picture><source type="image/avif" srcset="${tamanos('avif')}" sizes="${medida}"><img src="img/interiores/${escena}-640.webp" srcset="${tamanos('webp')}" sizes="${medida}" width="640" height="360" alt="" loading="lazy" decoding="async"></picture>`;
}

/** El renglón de lo que se ganó. `demas` va después de los Mitopuntos. */
export function loGanado(portal, { mitopuntos, avisos }, demas = '') {
  if (!mitopuntos) return '';
  return `<p class="tz-ganado" role="status"><i class="tz-moneda" aria-hidden="true"></i><span><b>+${portal.numero(mitopuntos)} MP</b>${[demas, ...avisos].filter(Boolean).map((aviso) => ` · ${aviso}`).join('')}</span></p>`;
}

/** Cuatro notas que suben: algo se abrió. Con `final`, el acorde entero. */
export function suena(portal, final = false) {
  const notas = final ? [262, 330, 392, 523, 659, 784] : [330, 392, 523];
  notas.forEach((nota, lugar) => setTimeout(() => portal.nota(nota, final ? 0.9 : 0.4), lugar * 110));
}

/** Para guardar algo hace falta una cuenta. Sin ella se explica, y contesta falso. */
export function hayDondeGuardar(portal) {
  if (portal.partida()) return true;
  portal.ventana({
    titulo: 'Para seguir trenzando',
    html: '<p>El primer nudo se puede leer sin cuenta. Los demás se abren con los objetos que tengas, y para tenerlos hace falta una mochila.</p><p>Tu cuenta la guarda, junto con tus nudos y tus Mitopuntos.</p>',
    botones: [{ txt: 'Crear mi cuenta', cls: 'verde-b', href: 'entrar.html#form-crear' }, { txt: 'Seguir leyendo', cls: 'gris' }],
  });
  return false;
}

/** Lo que cuesta un objeto, o que es un premio. */
export const loQueCuesta = (portal, id) => (portal.precio(id) ? `${portal.numero(portal.precio(id))} MP` : 'Premio');

/** Del más barato al más caro; los premios, al final. */
export const porPrecio = (portal) => (uno, otro) => (portal.precio(uno) || Infinity) - (portal.precio(otro) || Infinity);
