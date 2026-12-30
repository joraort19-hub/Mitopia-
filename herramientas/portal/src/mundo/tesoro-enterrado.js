/* El mapa del tesoro del Centro de Mitopía: lo que se explora en el mapa suelta de vez en cuando un pedazo, y con los
   cuatro se puede excavar donde marca la equis. También lo que cada paseo da de más. */
import { clasico, escribeEnElDiario } from '../cuenta/diario.js';
import { cuentaId } from '../cuenta/sesion.js';
import { estampa } from '../nucleo/dibujos.js';
import { DATOS, PAGINA } from '../nucleo/pagina.js';
import { ganaUnaComida } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { alPieDelMapa } from './al-pie.js';

const PEDAZOS = 4;
const POSIBILIDAD_DE_PEDAZO = 0.25;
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

const estaCompleto = () => (clasico().mapa | 0) >= PEDAZOS;

/** Con los cuatro pedazos se excava desde «Hoy por aquí», en el Centro. */
export function tarjetaDelTesoro(mapa) {
  if (mapa !== 'isla' || !cuentaId || !estaCompleto()) return null;
  return {
    cual: 'tesoro',
    dibujo: estampa('mapa-del-tesoro/completo', 96),
    titulo: 'El mapa del tesoro está completo',
    dice: 'La equis queda en este mapa. Trae la pala.',
    botones: [{ txt: 'Excavar en la equis', cls: 'verde-b', href: 'isla.html?accion=excavar' }],
  };
}

export function daAlgoDeMas(respuesta, datos, mensajes, accion) {
  respuesta[0] += LO_QUE_DA_DE_MAS[accion]?.() ?? '';
  if (accion !== 'cosechar') respuesta[0] += pedazoDeMapa();
}

export function excava() {
  const avance = clasico();
  if (PAGINA !== 'isla' || !estaCompleto()) return ['Necesitas los cuatro pedazos del mapa.', 1];
  avance.mapa = 0;
  avance.tesoros = (avance.tesoros | 0) + 1;
  partida.coins += 20000;
  escribeEnElDiario('¡Desenterramos un tesoro!');
  return ['¡Tesoro! Bajo la equis había un cofrecito con 20,000 Mitopuntos.'];
}

/** Los pedazos que llevas, en el Centro, hasta que el mapa se completa. */
export function ponElMapaDelTesoro() {
  if (cuentaId && !estaCompleto()) alPieDelMapa().insertAdjacentHTML('afterend', elMapaDelTesoro());
}
