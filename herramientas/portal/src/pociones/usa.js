/* Tomar una poción: lo que hace falta elegir, por qué a veces no se puede y la acción que la usa. */
import { surtido } from '../economia/surtido.js';
import { cualMitpet } from '../mitpet/fichas.js';
import { estaDeViaje } from '../mitpet/expediciones.js';
import { SE_CONSERVAN } from '../nucleo/direccion.js';
import { archivoDeLaPagina, consulta, CUAL, PAGINA, TIERRA } from '../nucleo/pagina.js';
import { claveDelDia, cuantoFalta } from '../nucleo/tiempo.js';
import { partida } from '../partida/partida.js';
import { EFECTOS, empiezaElEfecto, OPCIONES } from './efectos.js';
import { activaDe, cuaderno, cuantasDosis, existeLaPocion, laPocion, yaSeUsoHoy } from './estado.js';

/* Las que toma un Mitpet, y cuáles de ellos la pueden tomar. A los de viaje solo los alcanza la que los trae de vuelta. */
const QUIENES = {
  mitpet: mitpet => !estaDeViaje(mitpet),
  pareja: mitpet => !estaDeViaje(mitpet),
  talento: mitpet => !estaDeViaje(mitpet),
  viajero: estaDeViaje,
};

const lugaresDe = sirve => partida.pets.map((_, lugar) => lugar).filter(lugar => sirve(partida.pets[lugar]));

/* Todo lo que se puede elegir para una poción: [{ i, j: los Mitpets, por su lugar, t: lo demás }]. Si no pide nada, una
   sola opción vacía. */
export function eleccionesDe(id) {
  const { pide } = laPocion(id);
  const quienes = QUIENES[pide] ? lugaresDe(QUIENES[pide]).map(i => ({ i })) : [{}];
  if (pide === 'pareja')
    return quienes.flatMap(({ i }) => quienes.filter(otro => otro.i > i).map(otro => ({ i, j: otro.i })));
  if (!OPCIONES[pide]) return quienes;
  return quienes.flatMap(quien => OPCIONES[pide]().map(([t]) => ({ ...quien, t })));
}

const conQuien = ({ i, j, t = '' }) => ({ mitpet: partida.pets[i] || null, otro: partida.pets[j] || null, t: `${t}` });

/* Por qué no se puede tomar, sea lo que sea lo que se elija; '' si sí. */
function niEligiendo(id) {
  const { nombre, pide } = laPocion(id);
  if (!cuantasDosis(id)) return `No te queda ninguna dosis de ${nombre}. Se prepara en el caldero de la Botica.`;
  if (yaSeUsoHoy(id)) return `Hoy ya usaste una dosis de ${nombre}. Mañana puedes usar otra.`;
  if (!partida.pets.length) return 'Las pociones se comparten con un Mitpet. Adopta uno en el Refugio.';
  if (eleccionesDe(id).length) return '';
  return (
    {
      viajero: 'Nadie anda de viaje en este momento.',
      pareja: 'Esta poción se comparte entre dos Mitpets que estén en casa.',
      mision: 'Ya cumpliste todas tus misiones de hoy.',
      platillo: 'Todavía no tomas ningún pedazo de los platillos gigantes de hoy. El primero de cada uno es gratis.',
    }[pide] || 'Tus Mitpets andan de viaje. Espera a que alguien vuelva a casa.'
  );
}

const esLaMismaEleccion = (una, otra) =>
  ['i', 'j', 't'].every(parte => `${una[parte] ?? ''}` === `${otra[parte] ?? ''}`);

/* Por qué no se puede tomar ahora con lo que se eligió; '' si se puede. No mira si ya hay otra de su clase haciendo efecto. */
export function impideLaPocion(id, eleccion) {
  const porQueNo = niEligiendo(id);
  if (porQueNo) return porQueNo;
  if (!eleccionesDe(id).some(una => esLaMismaEleccion(una, eleccion))) return 'Falta elegir para qué la quieres.';
  const { impide } = EFECTOS[id];
  return impide ? impide(conQuien(eleccion)) : '';
}

/* Si hoy le sirve de algo a alguien, elija lo que elija: '' o la razón para guardarla. */
export function porQueGuardarla(id) {
  const porQueNo = niEligiendo(id);
  if (porQueNo) return porQueNo;
  const razones = eleccionesDe(id).map(eleccion => impideLaPocion(id, eleccion));
  return razones.includes('') ? '' : razones[0];
}

/* La poción de su misma clase que sigue haciendo efecto y que se perdería al tomar esta, con lo que le queda. */
export function laQueSePierde(id, { i }) {
  const { clase, dura } = laPocion(id);
  const otra = dura ? activaDe(clase, partida.pets[i]) : null;
  return otra && { id: otra.p, nombre: laPocion(otra.p).nombre, falta: cuantoFalta(otra.hasta - Date.now()) };
}

/* Lo que se elige solo por la página donde estás: el Mitpet que estás viendo, la tierra, la tienda o el platillo. */
export function eleccionDeAqui(id) {
  const { pide } = laPocion(id);
  const elecciones = eleccionesDe(id);
  const aqui = {
    mitpet: PAGINA === 'criatura' ? { i: cualMitpet() } : null,
    tierra: { t: TIERRA },
    tienda: { t: surtido.aqui() },
    platillo: { t: CUAL },
  }[pide];
  const [unica] = elecciones.length === 1 ? elecciones : [];
  return (aqui && elecciones.find(una => esLaMismaEleccion(una, aqui))) || unica || null;
}

/* La dirección que la usa, desde esta página o desde otra. */
export function direccionDeLaPocion(id, eleccion, cambia = false) {
  const datos = new URLSearchParams();
  consulta.forEach((valor, clave) => {
    if (SE_CONSERVAN.includes(clave)) datos.set(clave, valor);
  });
  datos.set('accion', 'pocion');
  datos.set('poc', id);
  Object.keys(eleccion).forEach(parte => datos.set(parte, eleccion[parte]));
  if (cambia) datos.set('cambia', '1');
  return `${archivoDeLaPagina()}?${datos}`;
}

/* La acción «pocion»: poc (cuál), i y j (los Mitpets), t (lo demás que se eligió) y cambia=1 si acepta perder la que tenía. */
export function usaLaPocion(datos) {
  const id = String(datos.get('poc') || '');
  if (!existeLaPocion(id)) return ['Esa poción no existe.', 1];
  const { nombre, dura, pide } = laPocion(id);
  const eleccion = {};
  if (QUIENES[pide]) eleccion.i = +datos.get('i');
  if (pide === 'pareja') eleccion.j = +datos.get('j');
  if (OPCIONES[pide]) eleccion.t = String(datos.get('t') || '');
  const porQueNo = impideLaPocion(id, eleccion);
  if (porQueNo) return [porQueNo, 1];
  const otra = laQueSePierde(id, eleccion);
  if (otra && datos.get('cambia') !== '1')
    return [
      otra.id === id
        ? `${otra.nombre} todavía hace efecto: le quedan ${otra.falta}.`
        : `${otra.nombre} todavía hace efecto: le quedan ${otra.falta}. Dos de la misma clase no se mezclan; si quieres cambiarla, hazlo desde tu Botiquín.`,
      1,
    ];
  const suyo = cuaderno();
  const mas = Math.max(...suyo.dosis[id]); // de las dosis que hay, la mejor medida
  const cuenta = empiezaElEfecto(id, conQuien(eleccion), dura ? mas : null);
  suyo.dosis[id].splice(suyo.dosis[id].indexOf(mas), 1);
  if (!suyo.dosis[id].length) delete suyo.dosis[id];
  if (suyo.usos.d !== claveDelDia()) suyo.usos = { d: claveDelDia(), l: [] };
  suyo.usos.l.push(id);
  suyo.usadas = (suyo.usadas | 0) + 1;
  return [`${nombre}. ${cuenta}`, 0, null, { sorbo: id }];
}
