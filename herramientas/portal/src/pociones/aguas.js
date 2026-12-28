/* Las aguas de las nueve tierras: cada día brota un frasco en cada mapa y sirve para el caldero de la Botica. */
import AGUAS from '../datos/aguas.json' with { type: 'json' };
import { cuentaId } from '../cuenta/sesion.js';
import { busca } from '../nucleo/dom.js';
import { archivoDeLaPagina, conLugar, TIERRA } from '../nucleo/pagina.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { sinTaparAlPersonaje } from '../viajeros/personajes.js';
import { cuaderno, loGuardado } from './estado.js';

export const FRASCOS_POR_TIERRA = 5;

export const lasAguas = () => AGUAS;

/* { n: los frascos que quedan, d: el último día que se llenó uno } */
export function frascosDe(tierra) {
  const { n = 0, d = '' } = (loGuardado().aguas || {})[tierra] || {};
  return { n, d };
}

/* Por qué hoy no se puede llenar un frasco en esa tierra; '' si se puede. */
function porQueNoSeLlena(tierra) {
  const { n, d } = frascosDe(tierra);
  if (n >= FRASCOS_POR_TIERRA)
    return `Ya llevas ${FRASCOS_POR_TIERRA} frascos de ${AGUAS[tierra].nombre}, que es lo que cabe en tu cinturón.`;
  return d === claveDelDia() ? `Hoy ya llenaste tu frasco ${conLugar('en', tierra)}. Mañana vuelve a brotar.` : '';
}

/* La acción «agua»: llena un frasco en la tierra donde estás. */
export function llenaUnFrasco() {
  if (!AGUAS[TIERRA]) return ['El agua para las pociones brota en los mapas de las nueve tierras.', 1];
  const porQueNo = porQueNoSeLlena(TIERRA);
  if (porQueNo) return [porQueNo, 1];
  const n = frascosDe(TIERRA).n + 1;
  cuaderno().aguas[TIERRA] = { n, d: claveDelDia() };
  return [
    `Llenaste un frasco de ${AGUAS[TIERRA].nombre}. Llevas ${n} de ${FRASCOS_POR_TIERRA}. Sirve para el caldero de la Botica de Pociones.`,
  ];
}

const FRASQUITO = `<svg viewBox="0 0 48 66" aria-hidden="true"><ellipse class="agua-sombra" cx="24" cy="61" rx="15" ry="3.5"/><path class="agua-vidrio" d="M18 15v9C10 28 5 35 5 43c0 10 8 17 19 17s19-7 19-17c0-8-5-15-13-19v-9z"/><path class="agua-liquido" d="M8 40c5-4 10 3 16 0s11-3 16 0c1 9-6 17-16 17S7 49 8 40z"/><path class="agua-brillo" d="M12 36c1-4 4-7 7-9"/><circle class="agua-burbuja" cx="19" cy="49" r="2"/><circle class="agua-burbuja" cx="29" cy="46" r="1.6"/><path class="agua-corcho" d="M17 6h14l-1 11H18z"/><path class="agua-hilo" d="M17 17h14"/></svg>`;

/* El frasco del mapa: solo está mientras hoy se pueda llenar. */
export function ponElAguaEnElMapa() {
  const mapa = busca('.mapa');
  if (!mapa || !cuentaId || !AGUAS[TIERRA] || porQueNoSeLlena(TIERRA)) return;
  const { nombre, color, ...lugar } = AGUAS[TIERRA];
  const { x, y } = sinTaparAlPersonaje(TIERRA, lugar);
  mapa.insertAdjacentHTML(
    'beforeend',
    `<a class="agua-mapa" href="${archivoDeLaPagina()}?accion=agua" style="left:${x}%;top:${y}%;--agua:${color}" aria-label="Llenar un frasco de ${nombre}" title="${nombre}">${FRASQUITO}</a>`,
  );
}
