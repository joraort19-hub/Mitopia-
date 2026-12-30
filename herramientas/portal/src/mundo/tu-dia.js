/* Tu día en cinco: un cuidado, una partida, un hallazgo, un encargo y una sorpresa. Son unos diez minutos y es lo único que
   Mitopía cuenta como pendiente: la campana, la portada y la app leen de aquí. Todo lo demás de cada día sigue en su página y se
   hace por gusto (paginas/diarias.js). */
import { cuentaId } from '../cuenta/sesion.js';
import { quedanVueltas } from '../economia/rueda.js';
import { ajustesDelSitio } from '../economia/surtido.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { misionesDeHoy, progreso } from '../paginas/misiones.js';
import { partida } from '../partida/partida.js';
import { cabosDeHoy } from './trenza.js';

const ULTIMA_PUERTA = 24;

export const esAdviento = (fecha = new Date()) => fecha.getMonth() === 11 && fecha.getDate() <= ULTIMA_PUERTA;

export const yaRompisteLaPinata = () => !!((partida.clasico.premios || {})[claveDelDia()] || {}).pinata;

/* Las sorpresas que se turnan: cada día toca una. */
const SORPRESAS = [
  {
    texto: 'Abre el regalo que te dejó Monedita',
    icono: 'regalo',
    pagina: 'diarias.html?hoja=regalo',
    hecha: () => partida.clasico.regalo === claveDelDia(),
    hay: () => !!ajustesDelSitio().regalo,
  },
  {
    texto: 'Gira la Rueda del Gran Árbol',
    icono: 'rueda',
    pagina: 'rueda.html',
    hecha: () => quedanVueltas() < 1,
  },
  {
    texto: 'Rompe la piñata del día',
    icono: 'estrella',
    pagina: 'diarias.html?hoja=pinata',
    hecha: yaRompisteLaPinata,
  },
];

const PUERTA_DE_ADVIENTO = {
  texto: 'Abre la puertita de hoy en el calendario de Adviento',
  icono: 'regalo',
  pagina: 'diarias.html?hoja=adviento',
  hecha: () => !!partida.clasico.adviento[new Date().getDate()],
};

/** La sorpresa que toca en una fecha: del 1 al 24 de diciembre, la puerta de Adviento; los demás días se turnan. */
export function sorpresaDe(fecha = new Date()) {
  if (esAdviento(fecha)) return PUERTA_DE_ADVIENTO;
  const hay = SORPRESAS.filter(sorpresa => !sorpresa.hay || sorpresa.hay());
  const dia = Math.floor(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / 864e5);
  return hay[dia % hay.length];
}

/* Las misiones que piden lo mismo que otra de las cinco: el encargo del día es una distinta. */
const REPITEN = ['comer', 'cuidar', 'jugar', 'cabos', 'rueda'];

function encargoDeHoy() {
  const misiones = misionesDeHoy();
  return misiones.find(({ id }) => !REPITEN.includes(id)) || misiones[0];
}

/** Las cinco de hoy: [{ que, texto, detalle, icono, pagina, hecha }]. */
export function lasCincoDeHoy() {
  const { b: alEmpezar } = progreso().mis;
  const partidas = (partida.stats.games | 0) - alEmpezar.games;
  const cuidados = (partida.clasico.totalCuid | 0) - alEmpezar.cuid + ((partida.stats.comidas | 0) - alEmpezar.comidas);
  const encargo = encargoDeHoy();
  const sorpresa = sorpresaDe();
  return [
    {
      que: 'Un cuidado',
      texto: 'Atiende a uno de tus Mitpets',
      detalle: 'Dale de comer, báñalo, juega con él o déjalo descansar.',
      icono: 'corazon',
      pagina: partida.pets.length ? 'criatura.html' : 'adoptar.html',
      hecha: cuidados > 0,
    },
    {
      que: 'Una partida',
      texto: 'Juega una partida del juego que quieras',
      detalle: 'La que más te guste del Salón de juegos o de una Aventura.',
      icono: 'control',
      pagina: 'juegos.html',
      hecha: partidas > 0,
    },
    {
      que: 'Un hallazgo',
      texto: 'Recoge un cabo suelto de la Trenza',
      detalle: 'Cada día hay tres; con uno basta.',
      icono: 'trenza',
      pagina: 'cuaderno.html?hoja=trenza#hoy',
      hecha: cabosDeHoy() > 0,
    },
    {
      que: 'Un encargo',
      texto: encargo.texto,
      detalle: `Llevas ${encargo.va} de ${encargo.meta}.`,
      icono: encargo.icono,
      pagina: encargo.pagina,
      hecha: encargo.hecha,
    },
    {
      que: 'Una sorpresa',
      texto: sorpresa.texto,
      detalle: 'Mañana toca otra.',
      icono: sorpresa.icono,
      pagina: sorpresa.pagina,
      hecha: sorpresa.hecha(),
    },
  ];
}

/** Cuántas de las cinco faltan hoy. */
export const cuantoFaltaHoy = () => (cuentaId ? lasCincoDeHoy().filter(({ hecha }) => !hecha).length : 0);
