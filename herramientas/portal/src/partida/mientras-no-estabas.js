/* Lo que pasa mientras nadie mira: las necesidades de los Mitpets bajan, el amuleto de la semana y las pociones cuidan las
   suyas y el ayudante de cuerda trabaja. Se calcula al leer la partida, desde lo último guardado: si la página no llega a guardar, la
   próxima vez sale lo mismo. */
import { acota } from '../nucleo/numeros.js';
import { MINUTO } from '../nucleo/tiempo.js';
import { loQueLoCuida } from '../pociones/proteccion.js';

const BAJA_POR_MINUTO = 0.5;
const BAJA_A_LO_MAS = 40; // por ausencia
const NUNCA_BAJA_DE = 10;

/* El ayudante que riega: por cada minuto suyo, la planta avanza medio minuto más. */
const ADELANTA = 0.5;
/* El que da de comer atiende a quien tenga menos de esto en hambre, y para en cuanto pasa de lo otro. */
const TIENE_HAMBRE = 60;
const YA_COMIO = 80;
const PLATOS_POR_AUSENCIA = 3; // a cada Mitpet

/* Los minutos que se enciman dos ratos: [desde, hasta] y [ini, fin]. */
function minutosJuntos(desde, hasta, ini, fin) {
  return Math.max(0, Math.min(hasta, fin) - Math.max(desde, ini)) / MINUTO;
}

/* Los minutos de una ausencia que cubren varios cuidados. Los que se enciman cuentan una sola vez. */
function minutosCubiertos(desde, hasta, cuidados) {
  let visto = desde;
  let cuenta = 0;
  cuidados
    .sort((uno, otro) => uno.desde - otro.desde)
    .forEach(cuidado => {
      cuenta += minutosJuntos(visto, hasta, cuidado.desde, cuidado.hasta);
      visto = Math.max(visto, cuidado.hasta);
    });
  return cuenta;
}

const loQueBaja = minutos => Math.min(BAJA_A_LO_MAS, Math.max(0, minutos) * BAJA_POR_MINUTO);

/* Baja las necesidades de cada Mitpet. Mientras tuvo un amuleto o un remedio, las que cuidan no bajaron; y con una poción
   que pone piso, ninguna pasó de ahí mientras duró. */
export function pasaElTiempo(suPartida, ahora) {
  const desde = suPartida.last || ahora;
  const minutos = (ahora - desde) / MINUTO;
  if (minutos <= 0) return;
  suPartida.pets.forEach(mitpet => {
    const { quietas, pisos } = loQueLoCuida(mitpet, suPartida);
    const amuleto = mitpet.amuleto && suPartida.owned.includes(mitpet.amuleto.id) ? mitpet.amuleto : null;
    for (const clave in mitpet.needs) {
      const cuidados = [amuleto, quietas].filter(uno => uno && uno.cuida.includes(clave));
      const baja = loQueBaja(minutos - minutosCubiertos(desde, ahora, cuidados));
      const piso = Math.max(
        NUNCA_BAJA_DE,
        ...pisos.filter(uno => uno.hasta > desde).map(uno => uno.piso - loQueBaja((ahora - uno.hasta) / MINUTO)),
      );
      if (baja > 0) mitpet.needs[clave] = acota(mitpet.needs[clave] - baja, piso, 100);
    }
  });
}

/* La comida que toma el ayudante de la mochila: la más barata. Las especiales y los pedazos de los platillos gigantes no
   los toca: esos los da quien juega. */
function loQueSirve(suPartida, comidas, especiales) {
  const [id] = Object.keys(suPartida.inv)
    .filter(clave => suPartida.inv[clave] > 0 && comidas[clave] && !especiales[clave] && !clave.startsWith('pz_'))
    .sort((una, otra) => comidas[una][5] - comidas[otra][5]);
  return id;
}

function daDeComerATodos(suPartida, comidas, especiales) {
  const comieron = {};
  suPartida.pets.forEach(mitpet => {
    if (mitpet.exp || !mitpet.needs || mitpet.needs.h >= TIENE_HAMBRE) return;
    for (let platos = 0; platos < PLATOS_POR_AUSENCIA && mitpet.needs.h < YA_COMIO; platos++) {
      const id = loQueSirve(suPartida, comidas, especiales);
      if (!id) return;
      suPartida.inv[id]--;
      if (!suPartida.inv[id]) delete suPartida.inv[id];
      ['h', 'e', 'f', 'l'].forEach((necesidad, lugar) => {
        mitpet.needs[necesidad] = acota((+mitpet.needs[necesidad] || 0) + comidas[id][lugar + 1], 0, 100);
      });
      comieron[mitpet.name] = (comieron[mitpet.name] || 0) + 1;
    }
  });
  return comieron;
}

/* Pone a trabajar al ayudante por el rato que tuvo cuerda desde la última vez, y anota en `hizo` lo que hay que contar. */
export function trabajaElAyudante(suPartida, ahora, comidas, especiales) {
  const ayudante = suPartida.clasico.tesoros && suPartida.clasico.tesoros.ayudante;
  if (!ayudante || !ayudante.id || !suPartida.owned.includes(ayudante.id)) return;
  const visto = ayudante.visto || ayudante.desde;
  const minutosDesde = cuando => minutosJuntos(Math.max(visto, cuando), ahora, ayudante.desde, ayudante.hasta);
  if (minutosDesde(visto) <= 0) return;
  ayudante.visto = ahora;
  const hizo = (ayudante.hizo = ayudante.hizo || { riego: 0, comieron: {} });
  if (ayudante.tarea === 'riego') {
    /* a una planta recién sembrada solo le tocan los minutos que lleva sembrada */
    const ganados = (suPartida.clasico.jardin || []).filter(Boolean).map(planta => {
      const minutos = minutosDesde(planta.t) * ADELANTA;
      planta.t -= Math.round(minutos * MINUTO);
      return minutos;
    });
    hizo.riego += Math.max(0, ...ganados);
  } else {
    const comieron = daDeComerATodos(suPartida, comidas, especiales);
    for (const nombre in comieron) hizo.comieron[nombre] = (hizo.comieron[nombre] | 0) + comieron[nombre];
  }
}
