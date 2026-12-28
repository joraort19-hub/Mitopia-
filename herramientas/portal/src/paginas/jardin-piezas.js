/* Las piezas del jardín: cuáles tienes, para qué sirve cada una y lo que se hace con ellas una vez al día. */
import { escribeEnElDiario } from '../cuenta/diario.js';
import PIEZAS from '../datos/jardin.json' with { type: 'json' };
import { estaDeViaje } from '../mitpet/expediciones.js';
import { acota } from '../nucleo/numeros.js';
import { DATOS } from '../nucleo/pagina.js';
import { claveDelDia, DIA, HORA } from '../nucleo/tiempo.js';
import { ganaUnaComida, guardaEnLaMochila } from '../partida/objetos.js';
import { mitpetActivo, partida } from '../partida/partida.js';
import { vigente } from '../pociones/estado.js';

const MACETAS = 3; // con las que empieza todo jardín
const ADELANTO = 6 * HORA; // lo que adelanta un riego, y lo que ahorra cada luz
const TARDA_UN_ARBOL = 4 * DIA;

export { PIEZAS };

/* Una pieza se compra en la Floristería; aquí basta con tenerla. */
export function tengoLaPieza({ id }) {
  return (partida.owned || []).includes(id);
}

const cuantasPara = uso => PIEZAS.filter(pieza => pieza.sirve === uso && tengoLaPieza(pieza)).length;

/* Una maceta sembrada no se pierde aunque ya no tengas la pieza que le hizo lugar. */
export function cuantasMacetas() {
  const sembradas = (partida.clasico.jardin || []).reduce((ultima, planta, lugar) => (planta ? lugar : ultima), -1);
  return Math.max(MACETAS + cuantasPara('maceta'), sembradas + 1);
}

export function loQueTarda() {
  return 2 * DIA - ADELANTO * cuantasPara('luz');
}

/* Con el Elixir de la Semilla Dorada, lo que se siembra ya lleva un día y cada planta da una comida más. */
export const loQueYaLleva = () => (vigente('semilla') ? DIA : 0);

export function comidasPorPlanta() {
  return 2 + cuantasPara('cuidado') + (vigente('semilla') ? 1 : 0);
}

export function hayCamino() {
  return cuantasPara('camino') > 0;
}

/* ---------- lo que pasa una vez al día ---------- */
const deHoy = () => (partida.clasico.jardinHoy ||= {});
const yaHoy = que => deHoy()[que] === claveDelDia();
const apuntaHoy = que => {
  deHoy()[que] = claveDelDia();
};

export function precioDeLaSemilla() {
  if (cuantasPara('semilla') && !yaHoy('semilla')) return 0;
  return cuantasPara('ahorro') ? 2000 : 2500;
}

export function gastaLaSemillaGratis() {
  apuntaHoy('semilla');
}

function riega() {
  const creciendo = (partida.clasico.jardin || []).filter(planta => planta && Date.now() - planta.t < loQueTarda());
  if (!creciendo.length) return ['No hay ninguna planta creciendo. Siembra una y vuelve con la regadera.', 1];
  const adelanto = ADELANTO * (cuantasPara('agua') ? 2 : 1);
  creciendo.forEach(planta => {
    planta.t -= adelanto;
  });
  apuntaHoy('riego');
  escribeEnElDiario('Regamos el jardín.');
  return [`Regaste el jardín. Tus plantas adelantaron ${adelanto / HORA} horas.`];
}

function animaAlMitpet(uso, necesidad, dice) {
  const mitpet = mitpetActivo();
  if (!mitpet) return ['Primero adopta un Mitpet.', 1];
  if (estaDeViaje(mitpet)) return [`${mitpet.name} está de expedición. Vuelve cuando regrese.`, 1];
  mitpet.needs[necesidad] = acota((mitpet.needs[necesidad] | 0) + 20, 0, 100);
  apuntaHoy(uso);
  return [`${mitpet.name} ${dice}`];
}

const USOS = {
  riego: riega,
  banca: () => animaAlMitpet('banca', 'e', 'descansó un rato en la banca y recuperó energía.'),
  columpio: () => animaAlMitpet('columpio', 'f', 'se columpió hasta tocar las hojas. ¡Qué contento quedó!'),
  pajaros: () => {
    apuntaHoy('pajaros');
    return [`El pajarito te trajo ${DATOS.com[ganaUnaComida()][0]}. Ya está en tu mochila.`];
  },
  arbol: pieza => {
    (partida.clasico.arboles ||= {})[pieza.id] = Date.now();
    guardaEnLaMochila(pieza.fruto, 3);
    escribeEnElDiario('Recogimos fruta del jardín.');
    return [`Recogiste tres de ${DATOS.com[pieza.fruto][0]}. Ya están en tu mochila.`];
  },
};

/* Cuánto falta para volver a usar una pieza: 0 si ya se puede; Infinity si hoy ya se usó. */
export function faltaPara(pieza) {
  if (pieza.sirve === 'arbol') {
    const ultima = (partida.clasico.arboles || {})[pieza.id] || 0;
    return Math.max(0, ultima + TARDA_UN_ARBOL - Date.now());
  }
  return yaHoy(pieza.sirve) ? Infinity : 0;
}

export function usaLaPieza(datos) {
  const pieza = PIEZAS.find(una => una.id === datos.get('id'));
  if (!pieza || !USOS[pieza.sirve] || !tengoLaPieza(pieza)) return ['Esa pieza no está en tu jardín.', 1];
  const falta = faltaPara(pieza);
  if (falta === Infinity) return ['Eso ya lo hiciste hoy. Vuelve mañana.', 1];
  if (falta) return ['Todavía no tiene fruta. Vuelve cuando madure.', 1];
  return USOS[pieza.sirve](pieza);
}
