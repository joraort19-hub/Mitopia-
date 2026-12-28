/* El jardín: un claro al pie del Gran Árbol donde siembras, cosechas y ponen a trabajar sus piezas. */
import { escribeEnElDiario } from '../cuenta/diario.js';
import { cuentaId } from '../cuenta/sesion.js';
import { busca } from '../nucleo/dom.js';
import { azarDe, miles } from '../nucleo/numeros.js';
import { DATOS } from '../nucleo/pagina.js';
import { DIA, HORA } from '../nucleo/tiempo.js';
import { comidaAlAzar, guardaEnLaMochila } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { cuaderno, loGuardado } from '../pociones/estado.js';
import {
  comidasPorPlanta,
  cuantasMacetas,
  faltaPara,
  gastaLaSemillaGratis,
  hayCamino,
  loQueTarda,
  loQueYaLleva,
  PIEZAS,
  precioDeLaSemilla,
  tengoLaPieza,
} from './jardin-piezas.js';

/* Dónde va cada maceta en el claro: [centro x, pie y], en % de la escena. Aquí y en jardin.json ninguna cosa tapa a otra. */
const LUGAR_DE_MACETA = [
  [46.4, 86.9],
  [56.7, 96.1],
  [52.6, 77.8],
  [40.1, 97.2],
  [60.6, 75.5],
  [34.6, 89.1],
];
const FRUTALES = ['n282_manzano_en_maceta', 'n282_ciruelo_en_maceta', 'n282_naranjo_en_maceta'];
const ETAPAS = [
  { nombre: 'Maceta vacía', dibujo: () => 'img/jardin/maceta.webp', alto: 12 },
  { nombre: 'Brote', dibujo: () => 'img/jardin/brote.webp', alto: 14 },
  { nombre: 'En flor', dibujo: () => 'img/jardin/flor.webp', alto: 18 },
  { nombre: 'Con fruto', dibujo: planta => `img/objetos/arte/${FRUTALES[planta.s % 3]}.webp`, alto: 22 },
];

const enLista = cosas => cosas.join(', ').replace(/, ([^,]*)$/, ' y $1');

/* ---------- sembrar y cosechar ---------- */
function etapaDe(planta) {
  if (!planta) return 0;
  const lleva = Date.now() - planta.t;
  if (lleva >= loQueTarda()) return 3;
  return lleva < DIA ? 1 : 2;
}

/* Las macetas de una acción: la que dice el enlace o, con el camino de roca, todas las que estén en esa etapa. */
function macetasDe(datos, etapa) {
  const jardin = (partida.clasico.jardin ||= [null, null, null]);
  const todas = Array.from({ length: cuantasMacetas() }, (_, lugar) => lugar);
  if (datos.get('n') === 'todas') return hayCamino() ? todas.filter(lugar => etapaDe(jardin[lugar]) === etapa) : [];
  return todas.filter(lugar => `${lugar}` === datos.get('n'));
}

export function siembra(datos) {
  const lugares = macetasDe(datos, 0);
  const { jardin } = partida.clasico;
  if (!lugares.length) return ['Esa maceta no existe.', 1];
  if (jardin[lugares[0]]) return ['Esa maceta ya tiene una planta.', 1];
  let sembradas = 0;
  for (const lugar of lugares) {
    const precio = precioDeLaSemilla();
    if (partida.coins < precio) break;
    if (!precio) gastaLaSemillaGratis();
    partida.coins -= precio;
    jardin[lugar] = { t: Date.now() - loQueYaLleva(), s: Math.floor(Math.random() * 1000000) };
    sembradas++;
  }
  if (!sembradas) return [`La semilla cuesta ${miles(precioDeLaSemilla())} Mitopuntos.`, 1];
  escribeEnElDiario(sembradas > 1 ? `Sembramos ${sembradas} semillas.` : 'Sembramos una semilla.');
  const horas = (loQueTarda() - loQueYaLleva()) / HORA;
  return [
    sembradas > 1
      ? `Sembraste ${sembradas} semillas. En ${horas} horas darán fruto.`
      : `Sembraste una semilla. En ${horas} horas dará fruto.`,
  ];
}

export function cosecha(datos) {
  const lugares = macetasDe(datos, 3);
  const avance = partida.clasico;
  if (!lugares.length || !avance.jardin[lugares[0]]) return ['Ahí no hay nada sembrado.', 1];
  if (etapaDe(avance.jardin[lugares[0]]) < 3) return ['Todavía no madura. Vuelve cuando tenga fruto.', 1];
  const comidas = lugares.flatMap(lugar => {
    const azar = azarDe(`fruto${avance.jardin[lugar].s}`);
    avance.jardin[lugar] = null;
    return Array.from({ length: comidasPorPlanta() }, () => comidaAlAzar(azar));
  });
  comidas.forEach(comida => guardaEnLaMochila(comida));
  avance.cosechas = (avance.cosechas | 0) + lugares.length;
  escribeEnElDiario('Cosechamos en el jardín.');
  const loQueDieron = enLista(comidas.map(comida => DATOS.com[comida][0]));
  return [`¡Cosecha! ${lugares.length > 1 ? 'Tus plantas dieron' : 'Tu planta dio'} ${loQueDieron}.`];
}

/* ---------- lo que hacen las pociones y los posos del caldero ---------- */
const creciendo = () => (partida.clasico.jardin || []).filter(planta => planta && etapaDe(planta) < 3);

export const hayAlgoCreciendo = () => creciendo().length > 0;

/* Les suma tiempo a las plantas que todavía no maduran. Sin decir cuánto, maduran todas en este momento. */
export function adelantaElJardin(tiempo = loQueTarda()) {
  creciendo().forEach(planta => {
    planta.t -= tiempo;
  });
}

/* Lo que queda en el caldero cuando una poción no sale: es buen abono. */
const POR_CADA_POSO = 2 * HORA;

export function abonaConPosos() {
  if (!loGuardado().posos) return ['No tienes posos del caldero.', 1];
  if (!hayAlgoCreciendo()) return ['No hay nada creciendo en tu Jardín. Guarda los posos para cuando siembres.', 1];
  cuaderno().posos--;
  adelantaElJardin(POR_CADA_POSO);
  return ['Echaste posos del caldero en la tierra: tus plantas se adelantaron 2 horas.'];
}

function fichaDePosos() {
  const { posos } = loGuardado();
  return posos
    ? `<p class="fila centro">${boton('jardin_posos', `Abonar con posos del caldero (tienes ${posos})`, 'verde-b')}</p>`
    : '';
}

/* ---------- la página ---------- */
const enElClaro = (x, y, alto) => `style="--x:${x};--y:${y};--alto:${alto};z-index:${Math.round(y)}"`;

function piezaEnElClaro({ id, x, y, alto }) {
  return `<img class="pj282" src="img/objetos/arte/${id}.webp" alt="" loading="lazy" decoding="async" ${enElClaro(x, y, alto)}>`;
}

function macetaEnElClaro(planta, lugar) {
  const etapa = etapaDe(planta);
  const [x, y] = LUGAR_DE_MACETA[lugar];
  return `<img class="pj282 maceta282 e${etapa}" src="${ETAPAS[etapa].dibujo(planta)}" alt="Maceta ${lugar + 1}: ${ETAPAS[etapa].nombre.toLowerCase()}" decoding="async" ${enElClaro(x, y, ETAPAS[etapa].alto)}>`;
}

const boton = (accion, texto, color) =>
  `<a class="btn chico ${color}" href="jardin.html?accion=${accion}">${texto}</a>`;
const precioDicho = () => (precioDeLaSemilla() ? `${miles(precioDeLaSemilla())} MP` : 'gratis');

function fichaDeMaceta(planta, lugar) {
  const etapa = etapaDe(planta);
  const horas = planta ? Math.ceil((planta.t + loQueTarda() - Date.now()) / HORA) : 0;
  const abajo = [
    () => boton(`sembrar&n=${lugar}`, `Sembrar (${precioDicho()})`, 'verde-b'),
    () => `<small>Faltan unas ${horas} h</small>`,
    () => `<small>Faltan unas ${horas} h</small>`,
    () => boton(`cosechar&n=${lugar}`, 'Cosechar', 'azul'),
  ][etapa]();
  return `<li><img src="${ETAPAS[etapa].dibujo(planta)}" alt="" decoding="async"><div><b>Maceta ${lugar + 1}</b><span>${ETAPAS[etapa].nombre}</span>${abajo}</div></li>`;
}

function deUnTiron(plantas) {
  if (!hayCamino()) return '';
  const cuantas = etapa => plantas.filter(planta => etapaDe(planta) === etapa).length;
  const botones = [
    cuantas(3) > 1 ? boton('cosechar&n=todas', 'Cosechar todas', 'azul') : '',
    cuantas(0) > 1 ? boton('sembrar&n=todas', 'Sembrar todas', 'verde-b') : '',
  ].join('');
  return botones && `<p class="fila centro">${botones}</p>`;
}

function fichaDePieza(pieza) {
  const falta = pieza.boton ? faltaPara(pieza) : 0;
  const abajo = !pieza.boton
    ? ''
    : !falta
      ? boton(`jardin_usa&id=${pieza.id}`, pieza.boton, 'verde-b')
      : `<small>${falta === Infinity ? 'Hecho por hoy' : `Con fruta en ${Math.ceil(falta / HORA)} h`}</small>`;
  return `<li><img src="img/objetos/arte/${pieza.id}.webp" alt="" loading="lazy" decoding="async"><div><b>${pieza.nombre}</b><span>${pieza.hace}</span>${abajo}</div></li>`;
}

export function pintaJardin() {
  const lugar = busca('#jardin-dyn');
  if (!lugar) return;
  if (!cuentaId) {
    MITOPIA_ESTADO.faltaCuenta(lugar, 'cuidar tu jardín');
    return;
  }
  const plantas = Array.from({ length: cuantasMacetas() }, (_, cual) => (partida.clasico.jardin || [])[cual] || null);
  const mias = PIEZAS.filter(tengoLaPieza);
  const faltan = PIEZAS.length - mias.length;
  lugar.innerHTML = `<div class="caja azul jardin282"><h2><i class="ic ic-hoja" aria-hidden="true"></i> Tu jardín</h2><div class="in">
<div class="claro282" role="group" aria-label="Tu jardín, al pie del Gran Árbol">${mias.map(piezaEnElClaro).join('')}${plantas.map(macetaEnElClaro).join('')}</div>
<ul class="fichas282">${plantas.map(fichaDeMaceta).join('')}</ul>${deUnTiron(plantas)}${hayAlgoCreciendo() ? fichaDePosos() : ''}
<p class="nota centro">Cada semilla da fruto en ${(loQueTarda() - loQueYaLleva()) / HORA} horas y regala ${comidasPorPlanta()} comidas. Cosechas hasta hoy: ${miles(partida.clasico.cosechas | 0)}.</p>
${mias.length ? `<h3>Las piezas que ya trabajan aquí</h3><ul class="fichas282 piezas282">${mias.map(fichaDePieza).join('')}</ul>` : ''}
${faltan ? `<p class="nota centro">${mias.length ? `Te faltan ${faltan} de ${PIEZAS.length} piezas.` : `Hay ${PIEZAS.length} piezas para tu jardín y cada una hace algo distinto.`} Las vende Pétalo, aquí en la Floristería.</p>` : ''}
</div></div>`;
}
