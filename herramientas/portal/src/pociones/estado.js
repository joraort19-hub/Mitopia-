/* El cuaderno de las pociones: lo que la partida guarda de ellas y qué poción está haciendo efecto ahora. */
import POCIONES from '../datos/pociones.json' with { type: 'json' };
import { claveDelDia, DIA, HORA } from '../nucleo/tiempo.js';
import { partida } from '../partida/partida.js';

/* Los remedios y los filtros los toma un Mitpet, y cada uno puede llevar los suyos. Las demás clases son de quien juega. */
const DEL_MITPET = { remedio: 1, filtro: 1 };

/* Una poción que espera su momento («la próxima expedición…») no espera para siempre. */
const ESPERA = 7 * DIA;

export const existeLaPocion = id => Object.prototype.hasOwnProperty.call(POCIONES, id);
export const laPocion = id => POCIONES[id];
export const todasLasPociones = () => Object.keys(POCIONES);

/* Lo guardado, para leer: si todavía no hay nada, un cuaderno en blanco que no se escribe. */
export function loGuardado() {
  return (partida && partida.clasico && partida.clasico.pociones) || {};
}

/* Lo guardado, para escribir: crea lo que falte. Solo lo llama quien va a guardar algo.
   { dosis: { poción: [por ciento que dura de más cada una] }, aguas: { tierra: { n, d } }, recetas: { poción: día },
     hechas: { poción: veces }, usos: { d, l: [pociones de hoy] }, activas: { clase: { p, desde, hasta, … } },
     pistas: { d, n, de: { poción: [ingredientes] } }, cuentos: { tierra: día }, consulta: { d, … },
     ollas: [hasta cuándo se enfría cada una], posos, rep: reputación } */
export function cuaderno() {
  const avance = partida.clasico;
  if (!avance.pociones || typeof avance.pociones !== 'object') avance.pociones = {};
  const suyo = avance.pociones;
  ['dosis', 'aguas', 'recetas', 'hechas', 'usos', 'activas', 'pistas', 'cuentos', 'consulta'].forEach(parte => {
    if (!suyo[parte] || typeof suyo[parte] !== 'object') suyo[parte] = {};
  });
  if (!Array.isArray(suyo.ollas)) suyo.ollas = [];
  suyo.posos = Math.max(0, suyo.posos | 0);
  suyo.rep = Math.max(0, suyo.rep | 0);
  return suyo;
}

export function cuantasDosis(id) {
  return ((loGuardado().dosis || {})[id] || []).length;
}

/* Las pociones que hoy ya se usaron: una dosis de cada una al día. */
export function yaSeUsoHoy(id) {
  const { d, l } = loGuardado().usos || {};
  return d === claveDelDia() && l.includes(id);
}

function finDelDia() {
  return new Date().setHours(24, 0, 0, 0);
}

/* Lo que está activo de la clase de esa poción: en ese Mitpet, si es de las que él toma, o en quien juega. */
export function activaDe(clase, mitpet, ahora = Date.now()) {
  const donde = DEL_MITPET[clase] ? (mitpet && mitpet.pocion) || {} : loGuardado().activas || {};
  const una = donde[clase];
  return una && una.hasta > ahora ? una : null;
}

/* Si esa poción está haciendo efecto (en ese Mitpet, si es de las que él toma), lo que se anotó de ella; si no, null. */
export function vigente(id, mitpet) {
  const una = activaDe(POCIONES[id].clase, mitpet);
  return una && una.p === id ? una : null;
}

/* Empieza a contar una poción que dura. `mas` es el por ciento que dura de más, por haberla medido bien. */
export function enciende(id, mitpet, mas = 0, dato = {}) {
  const { clase, dura } = POCIONES[id];
  const ahora = Date.now();
  const hasta =
    dura === 'dia' ? finDelDia() : dura === 'uso' ? ahora + ESPERA : Math.round(ahora + dura * HORA * (1 + mas / 100));
  const donde = DEL_MITPET[clase] ? (mitpet.pocion = mitpet.pocion || {}) : cuaderno().activas;
  donde[clase] = { p: id, desde: ahora, hasta, ...dato };
  return donde[clase];
}

/* La poción ya hizo lo suyo: deja de estar activa. */
export function gasta(id) {
  const { activas } = cuaderno();
  const { clase } = POCIONES[id];
  if (activas[clase] && activas[clase].p === id) delete activas[clase];
}

/* Si esa receta ya está en su recetario. */
export const sabeHacer = id => !!(loGuardado().recetas || {})[id];
