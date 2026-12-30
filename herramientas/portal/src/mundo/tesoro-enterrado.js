/* El mapa del tesoro del Centro de Mitopía: lo que se explora en el mapa suelta de vez en cuando un pedazo, y con los
   cuatro aparece una equis donde excavar. También lo que cada paseo da de más. */
import { clasico, escribeEnElDiario } from '../cuenta/diario.js';
import { cuentaId } from '../cuenta/sesion.js';
import { estampa } from '../nucleo/dibujos.js';
import { busca } from '../nucleo/dom.js';
import { azarDe } from '../nucleo/numeros.js';
import { DATOS, PAGINA } from '../nucleo/pagina.js';
import { ganaUnaComida } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { enElLienzo, leeLosDatosDeLaIsla } from './mapas.js';

const PEDAZOS = 4;
const POSIBILIDAD_DE_PEDAZO = 0.25;
const DONDE_SE_EXCAVA = [
  [236, 372],
  [610, 520],
  [330, 596],
  [690, 392],
];

const LO_QUE_DA_DE_MAS = {
  manantial() {
    partida.coins += 2000;
    return ' Además pescaste 2,000 Mitopuntos más.';
  },
  playa() {
    clasico().conchas = (clasico().conchas | 0) + 1;
    return ' Encontraste una concha más.';
  },
  cosechar() {
    return ` La cosecha dio de más: ${DATOS.com[ganaUnaComida()][0]}.`;
  },
};

function pedazoDeMapa() {
  const avance = clasico();
  if ((avance.mapa | 0) >= PEDAZOS || Math.random() > POSIBILIDAD_DE_PEDAZO) return '';
  avance.mapa = (avance.mapa | 0) + 1;
  return ` Además encontraste un pedazo de mapa del tesoro (${avance.mapa} de ${PEDAZOS}).`;
}

const LADO_DEL_MAPA = 320;

/** El mapa del tesoro con los pedazos que ya tienes, cada uno en su sitio. Sin ninguno no hay nada que enseñar. */
export function elMapaDelTesoro() {
  const tiene = clasico().mapa | 0;
  if (!tiene) return '';
  const hojas = tiene < PEDAZOS ? Array.from({ length: tiene }, (_, indice) => indice + 1) : ['completo'];
  const dice =
    tiene < PEDAZOS
      ? `<b>Mapa del tesoro: ${tiene} de ${PEDAZOS} pedazos.</b> Los demás aparecen al explorar el Centro de Mitopía.`
      : '<b>¡El mapa está completo!</b> La equis marca dónde excavar en el <a href="isla.html">Centro de Mitopía</a>.';
  return `<figure class="mapa-tesoro"><div>${hojas.map(hoja => estampa(`mapa-del-tesoro/${hoja}`, LADO_DEL_MAPA)).join('')}</div><figcaption>${dice}</figcaption></figure>`;
}

export function daAlgoDeMas(respuesta, datos, mensajes, accion) {
  respuesta[0] += LO_QUE_DA_DE_MAS[accion]?.() ?? '';
  if (accion !== 'cosechar') respuesta[0] += pedazoDeMapa();
}

export function excava() {
  const avance = clasico();
  if (PAGINA !== 'isla' || (avance.mapa | 0) < PEDAZOS) return ['Necesitas los cuatro pedazos del mapa.', 1];
  avance.mapa = 0;
  avance.tesoros = (avance.tesoros | 0) + 1;
  partida.coins += 20000;
  escribeEnElDiario('¡Desenterramos un tesoro!');
  return ['¡Tesoro! Bajo la equis había un cofrecito con 20,000 Mitopuntos.'];
}

export function ponLaMarcaDelTesoro() {
  const lienzo = busca('.isla-m .lienzo');
  const avance = clasico() || {};
  if (!cuentaId || !lienzo || !leeLosDatosDeLaIsla()) return;
  if (!busca('.mapa-tesoro')) busca('.isla-m').insertAdjacentHTML('afterend', elMapaDelTesoro());
  if ((avance.mapa | 0) < PEDAZOS || busca('.equis', lienzo)) return;
  const azar = azarDe(`tesoro${avance.tesoros | 0}`);
  const [x, y] = DONDE_SE_EXCAVA[Math.floor(azar() * DONDE_SE_EXCAVA.length)];
  lienzo.insertAdjacentHTML(
    'beforeend',
    `<a class="equis" href="isla.html?accion=excavar" style="${enElLienzo(x, y)}" aria-label="La equis del mapa del tesoro: excavar aquí" title="Aquí marca el mapa"></a>`,
  );
}
