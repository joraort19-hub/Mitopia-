/* El Baúl de las mareas, la tienda del Capitán Ancla: cofres del tesoro, que se abren cuando ya visitaste su tierra, y
   recuerdos, una postal por cada tierra visitada que se coloca en la repisa del pasaporte. */
import { clasico, escribeEnElDiario } from '../cuenta/diario.js';
import { cuentaId } from '../cuenta/sesion.js';
import { busca, escapa } from '../nucleo/dom.js';
import { enteroAlAzar, miles } from '../nucleo/numeros.js';
import { conLugar, consulta, DATOS, dibujoDeTierra, PAGINA, TIERRAS } from '../nucleo/pagina.js';
import { tieneLaClave } from '../nucleo/tablas.js';
import { vacioDibujado } from '../nucleo/vacios.js';
import { ganaUnaComida, piezaCon } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';

const FAMILIAS = {
  cof: { nombre: 'Cofres del tesoro', explica: 'Cada cofre se abre cuando ya visitaste su tierra.' },
  rec: { nombre: 'Recuerdos', explica: 'Una postal por cada tierra que ya visitaste.' },
};

const COFRES = [
  cofre('cof-bosque', 'isla', 'del Centro de Mitopía', '#3ecf8e'),
  cofre('cof-nieve', 'aurora', 'de Aurora', '#4dabf7'),
  cofre('cof-desierto', 'oasis', 'del Oasis', '#ff9f1c'),
  cofre('cof-arrecife', 'coralina', 'de Coralina', '#22b8cf'),
];

function cofre(id, tierra, deSuTierra, color) {
  return {
    id,
    familia: 'cof',
    nombre: `Cofre ${deSuTierra}`,
    precio: 18000,
    tierra,
    dibujo: `<svg viewBox="0 0 48 48" aria-hidden="true"><image href="img/premios/cofre-cerrado.webp" x="1" y="3" width="46" height="42.5"/><circle cx="40" cy="39" r="5.5" fill="${color}" stroke="#fff" stroke-width="2"/></svg>`,
  };
}

function recuerdo(tierra) {
  return {
    id: `rec-${tierra}`,
    familia: 'rec',
    nombre: `Recuerdo ${conLugar('de', tierra)}`,
    precio: 8000,
    tierra,
    dibujo: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="3" y="9" width="42" height="31" rx="3" fill="#fffaf0" stroke="#3b2416" stroke-width="2.4" transform="rotate(-4 24 24)"/><image href="${dibujoDeTierra(tierra)}" x="6.5" y="12" width="35" height="22" preserveAspectRatio="xMidYMid slice" transform="rotate(-4 24 24)"/></svg>`,
  };
}

function curiosidad(id) {
  const tierra = id?.startsWith('rec-') && id.slice(4);
  return tierra && tieneLaClave(TIERRAS, tierra) ? recuerdo(tierra) : COFRES.find(uno => uno.id === id);
}

/* Lo de colores planos se retiró en la versión 24.4; lo que se queda en la partida es esto. */
export function sigueEnElBaul(id) {
  return /^(cof|rec)-/.test(id);
}

function misCuriosidades() {
  const avance = clasico();
  avance.cosas = avance.cosas || {};
  return avance.cosas;
}

function yaVisite(tierra) {
  return !!(clasico().visTie || {})[tierra];
}

export function compraUnaCuriosidad(datos) {
  const cual = curiosidad(datos.get('k'));
  if (PAGINA !== 'curiosidades' || !cual) return ['Ese objeto no existe.', 1];
  const mias = misCuriosidades();
  if (cual.familia === 'rec' && !yaVisite(cual.tierra)) return [`Primero visita ${conLugar('', cual.tierra)}.`, 1];
  if (cual.familia === 'rec' && mias[cual.id]) return [`Ya tienes «${cual.nombre}».`, 1];
  if (partida.coins < cual.precio) return [`Te faltan ${miles(cual.precio - partida.coins)} Mitopuntos.`, 1];
  partida.coins -= cual.precio;
  mias[cual.id] = (mias[cual.id] | 0) + 1;
  return [`Compraste «${cual.nombre}» por ${miles(cual.precio)} Mitopuntos.`];
}

export function abreUnCofre(datos) {
  const cual = curiosidad(datos.get('k'));
  const mias = misCuriosidades();
  if (!cual || !(mias[cual.id] > 0)) return ['No tienes ese objeto.', 1];
  if (cual.familia === 'rec') return ['Ese objeto no se usa: se colecciona.', 1];
  if (!yaVisite(cual.tierra)) return [`Este cofre se abre cuando ya visitaste ${conLugar('', cual.tierra)}.`, 1];
  mias[cual.id]--;
  const premio = enteroAlAzar(12000, 22099);
  const comidas = [ganaUnaComida(), ganaUnaComida()].map(comida => DATOS.com[comida][0]);
  partida.coins += premio;
  escribeEnElDiario('Abrimos un cofre.');
  return [
    `¡El cofre se abrió! Dentro había ${miles(premio)} Mitopuntos, ${comidas.join(' y ')}.`,
    0,
    null,
    { cofre: 1 },
  ];
}

function enLaTienda(cual, familia) {
  const tengo = misCuriosidades()[cual.id] | 0;
  const seColecciona = familia === 'rec';
  const enlace = accion => `curiosidades.html?ver=${familia}&accion=${accion}&k=${cual.id}`;
  const botones = [];
  if (tengo && !seColecciona) botones.push(`<a class="btn chico verde-b" href="${enlace('cosa_usa')}">Abrir</a>`);
  if (!tengo || !seColecciona) {
    botones.push(`<a class="btn chico" href="${enlace('cosa_compra')}">Comprar</a>`);
  }
  const precio = `${miles(cual.precio)} MP`;
  const dato = !tengo ? precio : seColecciona ? 'Ya está en tu repisa' : `${precio} · Tienes ${tengo}`;
  return `<div class="tarjeta de-objeto cosa">${piezaCon(cual.dibujo)}<b>${escapa(cual.nombre)}</b><small>${dato}</small><div class="cosa-haz">${botones.join('')}</div></div>`;
}

function botonDeFamilia(familia, activa) {
  const aqui = familia === activa;
  return `<a class="btn chico${aqui ? ' activo' : ' gris'}" href="curiosidades.html?ver=${familia}"${aqui ? ' aria-current="true"' : ''}>${FAMILIAS[familia].nombre}</a>`;
}

const COFRE_ABIERTO =
  '<figure class="premio22 cofre-cur"><img class="abre22" src="img/premios/cofre-abierto.webp" srcset="img/premios/cofre-abierto-2x.webp 2x" width="220" height="227" alt="El cofre del tesoro, abierto y lleno de monedas"></figure>';

const SIN_VIAJES = vacioDibujado(
  'nada',
  'Todavía no visitas ninguna tierra. Cuando conozcas la primera, su postal te espera aquí.',
  '<p><a class="btn verde-b" href="mapa.html">Elegir a dónde ir</a></p>',
);

export function pintaCuriosidades() {
  const lugar = busca('#curiosidades-dyn');
  if (!lugar) return;
  if (!cuentaId) {
    MITOPIA_ESTADO.faltaCuenta(lugar, 'ver las curiosidades');
    return;
  }
  const familia = tieneLaClave(FAMILIAS, consulta.get('ver')) ? consulta.get('ver') : 'rec';
  const { nombre, explica } = FAMILIAS[familia];
  const enVenta = familia === 'cof' ? COFRES : Object.keys(TIERRAS).filter(yaVisite).map(recuerdo);
  const pedazos = clasico().mapa | 0;
  lugar.innerHTML = `${consulta.has('cofre') ? COFRE_ABIERTO : ''}<nav class="cur-fam" aria-label="Familias de objetos">${Object.keys(
    FAMILIAS,
  )
    .map(una => botonDeFamilia(una, familia))
    .join(
      '',
    )}</nav><p class="centro"><b>${nombre}.</b> ${explica}${pedazos ? ` · Mapa del tesoro: ${pedazos} de 4 pedazos.` : ''}</p>${enVenta.length ? `<div class="tarjetas">${enVenta.map(cual => enLaTienda(cual, familia)).join('')}</div>` : SIN_VIAJES}<p class="centro mini">Las curiosidades se pagan con los Mitopuntos de tu bolsa. Tienes ${miles(partida.coins)}.</p>`;
}

export function ponRecuerdosEnElPasaporte() {
  const lugar = busca('#pasaporte-dyn');
  if (!lugar || !cuentaId || busca('.repisa', lugar)) return;
  const mias = misCuriosidades();
  const tierras = Object.keys(TIERRAS);
  const postales = tierras
    .map(recuerdo)
    .filter(postal => mias[postal.id])
    .map(postal => `<i title="${escapa(postal.nombre)}">${postal.dibujo}</i>`);
  const vacia =
    '<span class="mini">Aquí van las postales de las tierras que visitas. Se consiguen con el Capitán Ancla, en el <a href="curiosidades.html?en=coralina-baul-de-las-mareas&ver=rec">Baúl de las mareas</a>.</span>';
  lugar.insertAdjacentHTML(
    'beforeend',
    `<div class="caja"><h2>Repisa de viajes</h2><div class="in"><p class="repisa">${postales.join('') || vacia}</p><p class="mini">${postales.length} de ${tierras.length} recuerdos.</p></div></div>`,
  );
}
