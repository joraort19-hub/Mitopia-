/* La Rueda del Gran Árbol gira sin salir de la página y el premio sale en una ventana. */
import { cuentaId } from '../cuenta/sesion.js';
import { premiosDeLaRueda, quedanVueltas, VUELTAS_AL_DIA } from './rueda.js';
import { enPalabras, tieneSesion } from '../enlinea/nube.js';
import { pideUnaVuelta, yaNoQuedan } from '../enlinea/rueda.js';
import { busca, signo, todos } from '../nucleo/dom.js';
import { miles, unoDe } from '../nucleo/numeros.js';
import { DATOS } from '../nucleo/pagina.js';
import { hazAccion } from '../nucleo/registro.js';
import { ventana } from '../nucleo/ventanas.js';
import { guardaLaPartida, partida } from '../partida/partida.js';

/* Las doce rebanadas del dibujo: qué lugar de la rueda es cada una. */
export const CASILLAS = [0, 1, 2, 3, 4, 5, 0, 1, 2, 6, 4, 7];
const NADA = 4;
const GIRAR = 'rueda.html?accion=rueda';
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
  todos('.barra-piel a[href="banco.html"] b').forEach(elemento => {
    elemento.textContent = `${miles(partida.coins)} MP`;
  });
}

export function pintaElBoton() {
  const ruedaDyn = busca('#rueda-dyn');
  if (!ruedaDyn) return;
  const quedan = quedanVueltas();
  ruedaDyn.innerHTML =
    quedan > 0
      ? `<p><a class="btn grande verde-b" href="${GIRAR}">¡Girar la rueda!</a></p><p class="mini">Te quedan <b>${quedan} de ${VUELTAS_AL_DIA}</b> vueltas hoy.</p>`
      : `<p>Ya diste tus ${VUELTAS_AL_DIA} vueltas de hoy. ¡Vuelve mañana!</p>`;
}

/* Lo que hay en la mochila, para saber qué trajo la vuelta que sorteó este dispositivo. */
const loQueHay = bolsa => ({ ...(bolsa === 'com' ? partida.inv : partida.brushes) });

function giraAqui() {
  const antes = { com: loQueHay('com'), pin: loQueHay('pin') };
  const mensajes = [];
  const [dicho, fallo] = hazAccion('rueda', new URLSearchParams('accion=rueda'), mensajes);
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
        : { txt: 'Ir a la Piscina Arcoíris', cls: 'verde-b', href: 'fuente.html' },
    );
  }
  if (quedanVueltas() > 0) {
    botones.push({ txt: 'Girar otra vez', cls: 'azul', fn: () => setTimeout(giraSinSalir, 60) });
  }
  ventana({
    titulo: TITULOS[lugar] || '¡Premio!',
    icono: pieza ? undefined : dibujoDelPremio(lugar, mp),
    pieza: pieza || undefined,
    nombre: pieza
      ? DATOS[bolsa][objeto][0]
      : lugar === NADA
        ? 'Mañana tendrás más suerte'
        : `${miles(mp)} Mitopuntos`,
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
  if (sinVueltas && tieneSesion()) yaNoQuedan();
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
  const boton = busca(`#rueda-dyn a[href="${GIRAR}"]`);
  if (boton) {
    boton.classList.add('girando245');
    boton.setAttribute('aria-disabled', 'true');
    boton.textContent = 'Girando…';
  }
  try {
    const premio = tieneSesion() ? await pideUnaVuelta() : giraAqui();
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
export function giraSiLoPidio(consulta) {
  if (!consulta.has('girar')) return false;
  history.replaceState(null, '', location.pathname);
  giraSinSalir();
  return true;
}

export function escuchaElBoton() {
  const ruedaDyn = busca('#rueda-dyn');
  if (!ruedaDyn || !cuentaId) return;
  ruedaDyn.addEventListener('click', evento => {
    if (!evento.target.closest(`a[href="${GIRAR}"]`)) return;
    evento.preventDefault();
    giraSinSalir();
  });
}
