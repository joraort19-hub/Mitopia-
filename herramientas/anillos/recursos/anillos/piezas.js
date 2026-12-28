// Mitopía · Los Anillos del Gran Árbol: los dibujos y piezas que comparten la página, las huellas y los corrillos.
import { laRunica } from './escritura.js';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** La hoja dorada: la que sube por el río y la que marca cada huella. */
export const HOJA_DORADA = '<svg class="an-hojita" viewBox="0 0 48 48" aria-hidden="true"><path class="an-limbo" d="M7 41C5 20 17 6 42 5c1 24-12 37-32 34z"/><path class="an-nervio" d="M5 44C14 32 23 22 36 11M16 31l-2-10M16 31l11 0M25 22l-1-9M25 22l10 0"/></svg>';

/** Un icono de la interfaz del portal (los de la clase «ic»). */
export const ic = (nombre) => `<i class="ic ic-${nombre}" aria-hidden="true"></i>`;

// Quienes no tienen retrato de bolsillo: su dibujo sale de donde esté.
const OTROS_RETRATOS = { rulito: 'especies/rulito', 'don-sabio': 'tenderos22/centro-retrato' };

/** La cara de un personaje, en su medallón. */
export function laCara(retrato, lado) {
  const archivo = OTROS_RETRATOS[retrato] || `personajes/${retrato}-c`;
  return `<img class="an-cara${retrato === 'rulito' ? ' an-rulito' : ''}" src="img/${archivo}.webp" width="${lado}" height="${lado}" alt="" loading="lazy" decoding="async">`;
}

/** Lo que dice alguien, con su cara al lado. */
export function dice(retrato, html, lado = 64) {
  return `<div class="an-dice">${laCara(retrato, lado)}<div class="an-globo">${html}</div></div>`;
}

export const parrafos = (textos, escapa) => textos.map((texto) => `<p>${escapa(texto)}</p>`).join('');

export const conMayuscula = (texto) => texto.replace(/^./, (letra) => letra.toUpperCase());

/** «5 de enero». */
export function fechaDicha(fecha) {
  const [, mes, dia] = fecha.split('-').map(Number);
  return `${dia} de ${MESES[mes - 1]}`;
}

/** «hoy», «mañana» o «el 5 de enero». */
export function cuando(fecha, hoy) {
  const faltan = Math.round((Date.parse(fecha) - Date.parse(hoy)) / 86400000);
  return faltan <= 0 ? 'hoy' : faltan === 1 ? 'mañana' : `el ${fechaDicha(fecha)}`;
}

/** Un texto en escritura de ramas. Debajo de cada letra va lo que ya se sabe de ella. Con `alTocar`, se tocan para leerlas. */
export function enRamas(texto, alfabeto, { conocidas = new Set(), puestas = {}, seTocan = false } = {}) {
  const palabras = texto.split(' ').map((palabra) => {
    const letras = [...palabra].map((letra) => {
      const sabida = conocidas.has(letra), valor = sabida ? letra : puestas[letra] || '', numero = alfabeto[letra];
      const dibujo = `${laRunica(numero)}<b>${valor || '?'}</b>`;
      return seTocan && !sabida
        ? `<button type="button" class="an-runa" data-runa="${numero}" aria-label="Letra ${numero + 1} de la escritura de ramas${valor ? `: pusiste ${valor}` : ', sin leer'}">${dibujo}</button>`
        : `<span class="an-runa${sabida ? ' an-sabida' : ''}">${dibujo}</span>`;
    });
    return `<span class="an-palabra-de-ramas">${letras.join('')}</span>`;
  });
  return `<div class="an-ramas">${palabras.join('')}</div>`;
}

/** El renglón de lo que se ganó. */
export function loGanado(portal, { mitopuntos, avisos }, demas = '') {
  if (!mitopuntos) return '';
  return `<p class="an-ganado" role="status"><i class="an-moneda" aria-hidden="true"></i><span><b>+${portal.numero(mitopuntos)} MP</b>${demas}${avisos.map((aviso) => ` · ${aviso}`).join('')}</span></p>`;
}

/** Le pasa a `pon` el elemento de ese selector: ahora y cada vez que su página lo vuelva a pintar. */
export function cadaQuePinten(selector, pon) {
  let ultimo = null;
  const mira = () => {
    const puesto = document.querySelector(selector);
    if (!puesto || puesto === ultimo) return;
    ultimo = puesto;
    pon(puesto);
  };
  new MutationObserver(mira).observe(document.querySelector('main'), { childList: true, subtree: true });
  mira();
}

/** Una ventana sobre la página. Se cierra con su botón, con Escape o tocando afuera; al cerrarse, el foco vuelve a donde estaba. */
export function abreVentana({ titulo, html, clase = '', alCerrar }) {
  const ventana = document.createElement('dialog'), antes = document.activeElement;
  ventana.className = `an-ventana ${clase}`;
  ventana.setAttribute('aria-label', titulo);
  ventana.innerHTML = `<button type="button" class="an-cierra" aria-label="Cerrar">${ic('cerrar')}</button><div class="an-dentro">${html}</div>`;
  ventana.addEventListener('click', (toque) => {
    if (toque.target === ventana || toque.target.closest('.an-cierra, [data-cierra]')) ventana.close();
  });
  ventana.addEventListener('close', () => {
    ventana.remove();
    if (antes && antes.isConnected) antes.focus({ preventScroll: true });
    if (alCerrar) alCerrar();
  });
  document.body.append(ventana);
  ventana.showModal();
  return ventana;
}
