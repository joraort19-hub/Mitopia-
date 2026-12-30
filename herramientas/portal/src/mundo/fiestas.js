/* Las doce fiestas del año, una por mes: cuándo son, qué tierra las celebra y qué regalan. Están en datos/fiestas.json, con su cuento.
   La misma lista, con sus fechas y su comida, vive en el servidor: mitopia_fiesta(), en supabase/v32.0-fiestas.sql. */
import { daExperiencia } from '../cuenta/progreso.js';
import LAS_DOCE from '../datos/fiestas.json' with { type: 'json' };
import { escapa } from '../nucleo/dom.js';
import { claveDelDia, mesYDia, mesYDiaEnFrase } from '../nucleo/tiempo.js';
import { da, nombreDeComida } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { mundoVivo } from './vivo.js';

export const FIESTAS = LAS_DOCE;
const COMIDAS_DE_REGALO = 2;
const MP_DE_REGALO = 5000;

/** Si un día («MM-DD») cae en la fiesta. La de Año Nuevo empieza en un año y acaba en el otro. */
export function estaDentro(dia, { desde, hasta }) {
  return desde <= hasta ? dia >= desde && dia <= hasta : dia >= desde || dia <= hasta;
}

export function fiestaDelDia(dia) {
  return FIESTAS.find(fiesta => estaDentro(dia, fiesta)) || null;
}

export function fiestaDeHoy() {
  return fiestaDelDia(mesYDia());
}

export function hayFiestaEn(tierra) {
  const fiesta = fiestaDeHoy();
  return !!fiesta && fiesta.tierra === tierra;
}

/** La que sigue: la fiesta, qué día empieza y cuántos días faltan. */
export function proximaFiesta() {
  const fecha = new Date();
  fecha.setHours(12);
  for (let dias = 1; dias < 370; dias++) {
    fecha.setDate(fecha.getDate() + 1);
    const dia = mesYDia(fecha);
    const fiesta = FIESTAS.find(({ desde }) => desde === dia);
    if (fiesta) return { fiesta, dias, cuando: new Date(fecha) };
  }
  return null;
}

/** «del 15 al 16 de mayo», «del 31 de octubre al 2 de noviembre» */
export function fechasDeFiesta({ desde, hasta }) {
  const mismoMes = desde.slice(0, 2) === hasta.slice(0, 2);
  return `del ${mismoMes ? +desde.slice(3) : mesYDiaEnFrase(desde)} al ${mesYDiaEnFrase(hasta)}`;
}

/** El emblema de una fiesta con su nombre debajo. */
export function letreroDeFiesta({ id, nombre, emblema = `img/fiestas/${id}.webp` }) {
  return `<p class="letrero-fiesta"><img src="${emblema}" width="480" height="480" alt="" loading="lazy" decoding="async"><b>${escapa(nombre)}</b></p>`;
}

/* ---------- el regalo ---------- */
/** Con qué nombre se anota que ya se recibió: la fiesta y el año en que empezó. */
export function claveDeFiesta({ id, desde, hasta }) {
  const anio = new Date().getFullYear();
  return id + (desde > hasta && mesYDia() <= hasta ? anio - 1 : anio);
}

export function yaTieneElRegalo(fiesta) {
  return !!mundoVivo().fi[claveDeFiesta(fiesta)];
}

/** El objeto de la fiesta pasa a la colección, si todavía no estaba. Dice lo que se recibió, para el aviso. */
export function daElObjetoDeLaFiesta(fiesta) {
  const comida = `${COMIDAS_DE_REGALO} × ${nombreDeComida(fiesta.comida)} y 5,000 MP`;
  return da(partida, `acc:${fiesta.objeto.id}`)
    ? `¡Feliz ${fiesta.nombre}! Recibiste ${fiesta.objeto.nombre}, ${comida}.`
    : `¡Feliz ${fiesta.nombre}! Recibiste ${comida}. ${fiesta.objeto.nombre} ya estaba en tu colección.`;
}

export function celebraLaFiesta(datos, mensajes) {
  const fiesta = fiestaDeHoy();
  if (!fiesta) {
    return ['Hoy no hay fiesta. Mira cuál sigue en el Calendario.', 1];
  }
  if (yaTieneElRegalo(fiesta)) {
    return [`Ya recibiste el regalo de ${fiesta.nombre}. ¡Que lo disfrutes!`, 1];
  }
  mundoVivo().fi[claveDeFiesta(fiesta)] = claveDelDia();
  for (let cual = 0; cual < COMIDAS_DE_REGALO; cual++) da(partida, `com:${fiesta.comida}`);
  partida.coins += MP_DE_REGALO;
  daExperiencia(3, mensajes);
  return [daElObjetoDeLaFiesta(fiesta)];
}
