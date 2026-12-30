/* La Botica de Doña Ruda en el resto de Mitopía: la consulta en las diarias, el caldero en la portada, los frascos en la
   mochila y los títulos que da su rango. */
import { cuentaId } from '../cuenta/sesion.js';
import { claveDelDia, DIA } from '../nucleo/tiempo.js';
import { piezaCon } from '../partida/objetos.js';
import { cuantasDosis, laPocion, loGuardado, todasLasPociones } from './estado.js';

/* Lo mismo que dicen las reglas de la Botica (herramientas/pociones/recursos/pociones/recetario.js); una prueba lo vigila. */
export const PARA_CONSULTAR = 3;
export const PACIENTES_AL_DIA = 3;
export const TITULOS_DE_LA_BOTICA = [
  [30, 'Alquimista de la Botica'],
  [90, 'Gran alquimista de la Botica'],
  [200, 'Leyenda del caldero'],
];

/* Son funciones con nombre, y no flechas, porque la tabla de logros las usa mientras los módulos todavía se cargan. */
export function pocionesDescubiertas() {
  return Object.keys(loGuardado().recetas || {}).length;
}
export function pocionesPreparadas() {
  return Object.values(loGuardado().hechas || {}).reduce((suma, veces) => suma + veces, 0);
}
export function vecinosCurados() {
  return loGuardado().curados | 0;
}

/** Se atiende con lo que ya se sabía ayer, para que la fila no cambie a media jornada. */
export function hayConsulta() {
  const hoy = claveDelDia();
  return Object.values(loGuardado().recetas || {}).filter(dia => dia !== hoy).length >= PARA_CONSULTAR;
}

function vecinosAtendidos() {
  const { d, l = [] } = loGuardado().consulta || {};
  return d === claveDelDia() ? l.filter(({ ok }) => ok !== undefined).length : 0;
}

export const faltaLaConsulta = () => hayConsulta() && vecinosAtendidos() < PACIENTES_AL_DIA;

/** Su renglón en las Diarias: la consulta o, mientras no se pueda atender, descubrir una poción. */
export function diariaDeLaBotica() {
  if (hayConsulta()) {
    const cuantos = vecinosAtendidos();
    const detalle = `${cuantos}/${PACIENTES_AL_DIA} vecinos atendidos`;
    return ['pociones.html?hoja=consulta', 'Consulta de Doña Ruda', 'corazon', cuantos >= PACIENTES_AL_DIA, detalle];
  }
  const descubrioHoy = Object.values(loGuardado().recetas || {}).includes(claveDelDia());
  const faltan = `sabes hacer ${pocionesDescubiertas()}; con ${PARA_CONSULTAR} te deja atender a los vecinos`;
  return ['pociones.html', 'Descubrir una poción', 'estrella', descubrioHoy, faltan];
}

/** ¿Hay un caldero que se enfrió hace poco? Pasado un día ya no es noticia. */
export function yaSeEnfrioElCaldero(ahora = Date.now()) {
  return (loGuardado().ollas || []).some(hasta => hasta <= ahora && hasta > ahora - DIA);
}

export function titulosDeLaBotica() {
  if (!cuentaId) return [];
  const { rep = 0 } = loGuardado();
  return TITULOS_DE_LA_BOTICA.filter(([desde]) => rep >= desde).map(([, titulo]) => titulo);
}

/** Los frascos que se llevan encima, para la mochila. */
export function frascosEnLaMochila() {
  const llenos = todasLasPociones().filter(cuantasDosis);
  if (!llenos.length) {
    return `<p>${
      pocionesDescubiertas()
        ? 'Se te acabaron. Vuelve al <a href="pociones.html">caldero</a> a preparar más.'
        : 'Todavía no llevas pociones. Se preparan con tu comida y tus accesorios en la <a href="pociones.html">Botica de Doña Ruda</a>.'
    }</p>`;
  }
  const frasco = id => `<img class="de-pocion" src="img/pociones/${id}.webp" alt="" loading="lazy" decoding="async">`;
  const tarjeta = id =>
    `<a class="tarjeta de-objeto" href="pociones.html?hoja=botiquin&ver=${id}">${piezaCon(frasco(id))}<b>${laPocion(id).nombre}</b><small>× ${cuantasDosis(id)}</small></a>`;
  return `<div class="tarjetas">${llenos.map(tarjeta).join('')}</div><p class="fila"><a class="btn verde-b" href="pociones.html?hoja=botiquin">Abrir el Botiquín</a><a class="btn" href="pociones.html">Preparar otra</a></p>`;
}
