/* Las ruedas de la suerte giran sin salir de la página y el premio sale en una ventana. */
import { conSuLugar, premiosDeLaRueda, quedanVueltas, RUEDAS, ruedaDe, VUELTAS_AL_DIA } from './rueda.js';
import { enPalabras, tieneSesion } from '../enlinea/nube.js';
import { pideUnaVuelta, yaNoQuedan } from '../enlinea/rueda.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { miles, unoDe } from '../nucleo/numeros.js';
import { consulta, DATOS } from '../nucleo/pagina.js';
import { hazAccion } from '../nucleo/registro.js';
import { ventana } from '../nucleo/ventanas.js';
import { guardaLaPartida, partida } from '../partida/partida.js';

/* Las doce rebanadas del dibujo: qué lugar de la rueda es cada una. */
export const CASILLAS = [0, 1, 2, 3, 4, 5, 0, 1, 2, 6, 4, 7];
const NADA = 4;
const TITULOS = [
  '¡Ganaste Mitopuntos!',
  '¡Ganaste Mitopuntos!',
  '¡Te tocó algo de comer!',
  '¡Ganaste Mitopuntos!',
  '¡Uy, nada esta vez!',
  '¡Te tocó un pincel!',
  '¡¡Muchos Mitopuntos!!',
  '¡¡PREMIO MAYOR!!',
];
const DE_QUE_BOLSA = { 2: 'com', 5: 'pin' };

/** La dirección de una rueda, con lo que se le pida. Si no es la del Gran Árbol lleva su lugar. */
const direccionDe = (rueda, pide = {}) => {
  const consultaDeEsa = new URLSearchParams({ ...pide, ...conSuLugar(rueda) }).toString();
  return `rueda.html${consultaDeEsa && '?'}${consultaDeEsa}`;
};

/* La de la página donde se está, y el enlace de su botón. */
const laDeAqui = () => ruedaDe(consulta);
const girar = () => direccionDe(laDeAqui(), { accion: 'rueda' });

/** La rueda dibujada; null mientras no se arma. */
export let laRueda = null;

export function ponLaRueda(valor) {
  laRueda = valor;
}

let girando = false;

function pintaLasMonedas() {
  todos('a.pildora[href="banco.html"]').forEach(elemento => {
    elemento.innerHTML = `<span class="moneda"></span>${miles(partida.coins)}`;
  });
}

/* Las otras dos, mientras les queden vueltas. */
function lasOtras() {
  const otras = Object.keys(RUEDAS).filter(rueda => rueda !== laDeAqui() && quedanVueltas(rueda) > 0);
  if (!otras.length) return '';
  const botones = otras.map(
    rueda =>
      `<a class="btn chico" href="${escapa(direccionDe(rueda))}">${escapa(RUEDAS[rueda].nombre)} (${quedanVueltas(rueda)})</a>`,
  );
  return `<p class="mini">Cada rueda tiene sus propias vueltas. También puedes girar:</p><p class="fila centro">${botones.join('')}</p>`;
}

export function pintaElBoton() {
  const ruedaDyn = busca('#rueda-dyn');
  if (!ruedaDyn) return;
  const quedan = quedanVueltas(laDeAqui());
  const boton =
    quedan > 0
      ? `<p><a class="btn grande verde-b" data-girar href="${escapa(girar())}">¡Girar la rueda!</a></p><p class="mini">Te quedan <b>${quedan} de ${VUELTAS_AL_DIA}</b> vueltas hoy en esta rueda.</p>`
      : `<p>Ya diste tus ${VUELTAS_AL_DIA} vueltas de hoy en esta rueda. ¡Vuelve mañana!</p>`;
  const vendedor =
    laDeAqui() === 'aurora'
      ? '<p class="mini">El vendedor del carrito también está aquí: <a href="tiendas.html?hoja=ambulante">mira lo que trae hoy</a>.</p>'
      : '';
  ruedaDyn.innerHTML = boton + lasOtras() + vendedor;
}

/* Lo que hay en la mochila, para saber qué trajo la vuelta que sorteó este dispositivo. */
const loQueHay = bolsa => ({ ...(bolsa === 'com' ? partida.inv : partida.brushes) });

function giraAqui() {
  const antes = { com: loQueHay('com'), pin: loQueHay('pin') };
  const mensajes = [];
  const [dicho, fallo] = hazAccion(
    'rueda',
    new URLSearchParams({ accion: 'rueda', ...conSuLugar(laDeAqui()) }),
    mensajes,
  );
  if (fallo) throw new Error(dicho);
  guardaLaPartida();
  const lugar = partida.clasico.ruedaRes | 0;
  const bolsa = DE_QUE_BOLSA[lugar];
  const ahora = bolsa && loQueHay(bolsa);
  const objeto = bolsa && Object.keys(ahora).find(id => (ahora[id] | 0) > (antes[bolsa][id] | 0));
  return { lugar, objeto, mp: premiosDeLaRueda()[lugar], texto: [dicho, ...mensajes].join(' ') };
}

function dibujoDelPremio(lugar, mp) {
  if (lugar === NADA) return `<span class="nada245" aria-hidden="true">${signo('nube')}</span>`;
  const monton = mp >= 50000 ? ' bolsa' : mp >= 25000 ? ' pila' : '';
  return `<span class="mpm245${monton}" aria-hidden="true"><span class="moneda"></span></span>`;
}

function ensenaElPremio({ lugar, objeto, mp, texto }) {
  const bolsa = DE_QUE_BOLSA[lugar];
  const pieza = bolsa && objeto && DATOS[bolsa][objeto] ? [bolsa, objeto] : null;
  const botones = [{ txt: 'Seguir', cls: '' }];
  if (pieza) {
    botones.push(
      bolsa === 'com'
        ? { txt: 'Ir a la mochila', cls: 'verde-b', href: 'mochila.html' }
        : { txt: 'Ir a la Poza de los Tintes', cls: 'verde-b', href: 'fuente.html' },
    );
  }
  if (quedanVueltas(laDeAqui()) > 0) {
    botones.push({ txt: 'Girar otra vez', cls: 'azul', fn: () => setTimeout(giraSinSalir, 60) });
  }
  ventana({
    titulo: TITULOS[lugar] || '¡Premio!',
    icono: pieza ? undefined : dibujoDelPremio(lugar, mp),
    pieza: pieza || undefined,
    nombre: pieza ? DATOS[bolsa][objeto][0] : lugar === NADA ? 'Mañana tendrás más suerte' : `${miles(mp)} Mitopuntos`,
    texto,
    botones,
  });
}

function giraHasta(lugar) {
  const casillas = CASILLAS.flatMap((uno, indice) => (uno === lugar ? [indice] : []));
  return laRueda && casillas.length ? laRueda.gira(unoDe(casillas), 4200) : Promise.resolve();
}

function laRuedaFallo(error) {
  const texto = enPalabras(error);
  const sinVueltas = /3 vueltas/.test(texto);
  if (sinVueltas && tieneSesion()) yaNoQuedan(laDeAqui());
  pintaElBoton();
  const entendido = { txt: 'Entendido', cls: '' };
  ventana({
    titulo: 'La rueda no pudo girar',
    icono: `<span class="nada245" aria-hidden="true">${signo('nube')}</span>`,
    texto,
    botones: sinVueltas ? [entendido] : [{ txt: 'Reintentar', cls: 'verde-b', fn: giraSinSalir }, entendido],
  });
}

/** Da una vuelta: la sortea el servidor si hay cuenta en línea y, si no, este dispositivo. */
export async function giraSinSalir() {
  if (girando) return;
  girando = true;
  const boton = busca('#rueda-dyn [data-girar]');
  if (boton) {
    boton.classList.add('girando245');
    boton.setAttribute('aria-disabled', 'true');
    boton.textContent = 'Girando…';
  }
  try {
    const premio = tieneSesion() ? await pideUnaVuelta(laDeAqui()) : giraAqui();
    pintaLasMonedas();
    await giraHasta(premio.lugar);
    pintaElBoton();
    ensenaElPremio(premio);
  } catch (error) {
    laRuedaFallo(error);
  } finally {
    girando = false;
  }
}

/** Quien llega con «?girar=1» pidió la vuelta desde otra página: se da aquí, una sola vez. */
export function giraSiLoPidio() {
  if (!consulta.has('girar')) return false;
  history.replaceState(null, '', direccionDe(laDeAqui()));
  giraSinSalir();
  return true;
}

export function escuchaElBoton() {
  const ruedaDyn = busca('#rueda-dyn');
  if (!ruedaDyn) return;
  ruedaDyn.addEventListener('click', evento => {
    if (!evento.target.closest('[data-girar]')) return;
    evento.preventDefault();
    giraSinSalir();
  });
}
