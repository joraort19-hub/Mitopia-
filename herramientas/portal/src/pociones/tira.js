/* La tira de pociones de cada página: las que ahora mismo sirven aquí y las que siguen haciendo efecto. */
import { cuentaId } from '../cuenta/sesion.js';
import { surtido } from '../economia/surtido.js';
import { cualMitpet } from '../mitpet/fichas.js';
import { busca, escapa } from '../nucleo/dom.js';
import { conLugar, consulta, DATOS, PAGINA, sinMovimiento, TIERRA } from '../nucleo/pagina.js';
import { cuantoFalta } from '../nucleo/tiempo.js';
import { partida } from '../partida/partida.js';
import { activaDe, cuantasDosis, existeLaPocion, laPocion, todasLasPociones } from './estado.js';
import { direccionDeLaPocion, eleccionDeAqui, impideLaPocion, laQueSePierde, porQueGuardarla } from './usa.js';

const CUANTAS = 3; // las que caben en la tira sin empujar la página
const CLASES = ['remedio', 'filtro', 'tonico', 'brebaje', 'esencia', 'elixir'];

/* El `aqui` de cada poción es, casi siempre, el nombre de su página. Estos son los que no. */
const DONDE = {
  tienda: () => PAGINA !== 'bazar' && !!surtido.aqui(),
  ciudad: () => !!TIERRA,
  'mi-tienda': () => PAGINA === 'tienda' || PAGINA === 'tienda-existencias',
};
const sirveAqui = id => {
  const { aqui } = laPocion(id);
  return DONDE[aqui] ? DONDE[aqui]() : PAGINA === aqui;
};

const frasco = (id, lado) =>
  `<img src="img/pociones/${id}.webp" width="${lado}" height="${lado}" alt="" decoding="async">`;

/* «para Nube», «sobre Aldea Aurora»… lo que ya queda elegido por estar aquí. */
function paraQuien({ i, t }) {
  if (partida.pets[i]) return `Dársela a ${partida.pets[i].name}`;
  if (TIERRA && t === TIERRA) return `Usarla ${conLugar('en', t)}`;
  if (t && DATOS.platos[t]) return 'Usarla con este platillo';
  return 'Usarla aquí';
}

function fichaDeUso(id) {
  const eleccion = eleccionDeAqui(id);
  const directa = eleccion && !impideLaPocion(id, eleccion) && !laQueSePierde(id, eleccion);
  const cuantas = cuantasDosis(id);
  return `<li><a class="poc-ficha" href="${escapa(directa ? direccionDeLaPocion(id, eleccion) : `pociones.html?hoja=botiquin&ver=${id}`)}">${frasco(id, 44)}<span><b>${laPocion(id).nombre}</b><small>${escapa(directa ? paraQuien(eleccion) : 'Elegir en el Botiquín')}</small></span>${cuantas > 1 ? `<i>${cuantas}</i>` : ''}</a></li>`;
}

const fichaActiva = ({ p, hasta }) =>
  `<li><a class="poc-ficha activa" href="pociones.html?hoja=botiquin&ver=${p}">${frasco(p, 44)}<span><b>${laPocion(p).nombre}</b><small>Hace efecto: quedan ${cuantoFalta(hasta - Date.now())}</small></span></a></li>`;

/* Las pociones que en esta página están haciendo efecto. */
export function activasDeAqui() {
  const mitpet = PAGINA === 'criatura' ? partida.pets[cualMitpet()] : null;
  return CLASES.map(clave => activaDe(clave, mitpet)).filter(una => una && sirveAqui(una.p));
}

export function ponLaTiraDePociones() {
  const titulo = busca('#contenido .titulo-pag');
  if (!cuentaId || !partida || !titulo) return;
  const activas = activasDeAqui();
  const sirven = todasLasPociones().filter(id => cuantasDosis(id) && sirveAqui(id) && !porQueGuardarla(id));
  if (!activas.length && !sirven.length) return;
  const sobran = sirven.length - CUANTAS;
  titulo.insertAdjacentHTML(
    'afterend',
    `<section class="poc-tira" aria-label="Tus pociones"><ul>${activas.map(fichaActiva).join('')}${sirven.slice(0, CUANTAS).map(fichaDeUso).join('')}${sobran > 0 ? `<li><a class="poc-ficha mas" href="pociones.html?hoja=botiquin"><span><b>${sobran} más</b><small>En tu Botiquín</small></span></a></li>` : ''}</ul></section>`,
  );
}

/* Recién tomada: el frasco se inclina y deja caer sus gotas. */
export function animaElSorbo() {
  const id = consulta.get('sorbo') || '';
  if (!existeLaPocion(id) || sinMovimiento()) return;
  const { colores } = laPocion(id);
  const capa = document.createElement('div');
  capa.className = 'poc-sorbo';
  capa.setAttribute('aria-hidden', 'true');
  capa.innerHTML = `${frasco(id, 180)}${Array.from({ length: 14 }, (_, turno) => `<i style="--n:${turno};--c:${colores[turno % colores.length]};--x:${((turno * 37) % 100) - 50}px"></i>`).join('')}`;
  capa.addEventListener('animationend', ({ target }) => target === capa && capa.remove());
  document.body.appendChild(capa);
}
