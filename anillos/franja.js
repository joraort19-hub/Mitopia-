// Mitopía · Los Anillos del Gran Árbol: «Ahora mismo en Mitopía», el renglón de la portada y de los mapas.
//
// Dice lo último que pasó y se renueva solo cuando pasa algo más, aunque nadie toque la página.
import { NUEVO } from './agenda.js';
import { LUGARES } from './lugares.js';
import { ic } from './piezas.js';
import { enMitopia } from './reglas.js';
import SUCESOS from './sucesos.js';
import { faltaParaLoQueSigue, haceCuanto, loUltimo } from './vida.js';

const MINUTO = 60000;
const DE_UN_DIA = 60;                        // más sucesos de los que caben en un día: para buscar los de una tierra

/** Un suceso, con su lugar enlazado: «Fonda de las algas · hace 12 min». */
export function elSuceso({ lugar, texto, hace }, escapa) {
  const { nombre, pagina } = LUGARES[lugar];
  return `${escapa(texto)} <small><a href="${escapa(pagina)}">${escapa(nombre)}</a> · ${haceCuanto(hace)}</small>`;
}

/**
 * Llama a `repinta` cada que en Mitopía pasa algo nuevo, y cada tanto para que «hace 5 min» no se quede viejo.
 * Se detiene solo cuando `elemento`, lo que se repinta, ya no está en la página.
 */
export function alPasarAlgo(elemento, repinta) {
  let espera = 0;
  const programa = () => {
    clearTimeout(espera);
    if (!elemento.isConnected) document.removeEventListener('visibilitychange', alVolver);
    if (document.hidden || !elemento.isConnected) return;
    const falta = faltaParaLoQueSigue(enMitopia(), SUCESOS, NUEVO);
    espera = setTimeout(() => { repinta(); programa(); }, Math.min(Math.max(falta, 1), 5) * MINUTO);
  };
  const alVolver = () => {
    if (!document.hidden && elemento.isConnected) repinta();
    programa();
  };
  document.addEventListener('visibilitychange', alVolver);
  programa();
}

/** `sitio` es { elemento, tierra }: en un mapa se cuenta lo último de esa tierra; en la portada, lo último de todas. */
export function pintaLaFranja(portal, { elemento, tierra }) {
  const pinta = () => {
    const sucesos = loUltimo(enMitopia(), SUCESOS, NUEVO, DE_UN_DIA);
    const suceso = tierra ? sucesos.find(({ lugar }) => LUGARES[lugar].tierra === tierra) : sucesos[0];
    if (suceso) elemento.innerHTML = `${ic('hoja')} <span>${elSuceso(suceso, portal.escapa)}</span> <a class="mas" href="anillos.html">Los Anillos »</a>`;
  };
  pinta();
  alPasarAlgo(elemento, pinta);
}
