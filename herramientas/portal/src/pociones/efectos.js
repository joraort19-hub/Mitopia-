/* Qué hace cada poción al tomarla. Lo que dura solo se enciende aquí (estado.js): lo demás lo hace, mientras está activa, el
   módulo al que le toca. */
import { escribeEnElDiario } from '../cuenta/diario.js';
import { daExperiencia, marcasDeHoy } from '../cuenta/progreso.js';
import { cobraOtraVezLosIntereses, segundosIntereses } from '../economia/banco.js';
import { loQueTraeraKiko, surteDeNuevo, surtido } from '../economia/surtido.js';
import { loQueCompraLaCaravana, pasaLaCaravana } from '../economia/tienda-propia.js';
import { cabeOtraExpedicion, estaDeViaje, expedicionesQueQuedan } from '../mitpet/expediciones.js';
import { escribeUnaCarta } from '../mitpet/cartas.js';
import {
  descubreUnGusto,
  faltaParaSubir,
  gustoPorDescubrir,
  nivelDelVinculo,
  sumaVinculo,
  vida,
} from '../mitpet/vinculo.js';
import { faltanSecretos } from '../mundo/hallazgos.js';
import { VIAJEROS, viajerosDeHoy } from '../mundo/vivo.js';
import { acota, miles, unoDe } from '../nucleo/numeros.js';
import { conLugar, DATOS, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia, DIA, diaDeLaSemanaEnFrase } from '../nucleo/tiempo.js';
import { ganaUnaComida, nombreDeComida } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';
import { apuntaLaReceta, recetaPorDescubrir } from '../paginas/cocina.js';
import { adelantaElJardin, hayAlgoCreciendo } from '../paginas/jardin.js';
import {
  abreOtraVezElCofre,
  cambiaUnaMision,
  elCofreYaSeAbrio,
  hayOtraMision,
  misionesPendientes,
} from '../paginas/misiones.js';
import TALENTOS from '../tablas/talentos.js';
import { cuaderno, enciende, loGuardado, vigente } from './estado.js';
import { pisoDe } from './proteccion.js';

const NECESIDADES = ['h', 'e', 'f', 'l'];
const POR_SER_AMIGOS = 10; // los puntos de vínculo de «Perla Compartida»
const DEL_VIAJERO = 1500;
const FICHAS = 3;

const sube = (mitpet, barras, hasta) =>
  [...barras].forEach(clave => {
    mitpet.needs[clave] = acota(Math.max(mitpet.needs[clave], hasta), 0, 100);
  });
const talentoPropio = mitpet => TALENTOS.especies[mitpet.species] || '';
const nombreDeTalento = clave => TALENTOS.talentos[clave].nombre;
const estampasPegadas = () =>
  Object.keys(TIERRAS).reduce((suma, tierra) => suma + ((partida.clasico.estampas || {})[tierra] || []).length, 0);
const losQueNoViajan = () => partida.pets.filter(mitpet => !estaDeViaje(mitpet));

/* Los objetos con que un Mitpet puede soñar con «Sueño de Luna»: los que ya tienes y todavía no son tesoro de nadie. */
function conQueSuena() {
  const tesoros = partida.pets.flatMap(mitpet => mitpet.tesoros || []);
  return partida.owned.filter(id => !tesoros.includes(id));
}

const descansando = () => {
  const { descanso = {} } = partida.clasico.tesoros || {};
  return Object.keys(descanso).filter(id => descanso[id] > Date.now());
};

const victoriasDeHoy = () => {
  const { duelo = {} } = partida.clasico.tesoros || {};
  return duelo.dia === claveDelDia() ? duelo.pagados | 0 : 0;
};
const VICTORIAS_CON_PREMIO = 3; // las mismas del Duelo de tesoros (tesoros/duelo.js)

/* Cada poción, con lo que recibe: { mitpet, otro: el segundo Mitpet, t: la tierra, la tienda, el talento… que se eligió }.
     impide   por qué ahora se desperdiciaría, en una frase; '' si sirve. Si la frase falta, siempre sirve.
     hace     lo que hace al momento; devuelve lo que se le cuenta a quien juega.
     dato     lo que se anota junto a una poción que dura. */
export const EFECTOS = {
  /* ---------- remedios ---------- */
  raiz: {
    impide: ({ mitpet }) =>
      NECESIDADES.every(clave => mitpet.needs[clave] >= 80)
        ? `${mitpet.name} ya tiene sus cuatro barras en 80 o más.`
        : '',
    hace: ({ mitpet }) => {
      sube(mitpet, NECESIDADES, 80);
      return `${mitpet.name} se levantó de un brinco: sus cuatro barras están en 80 o más.`;
    },
  },
  abrigo: {
    hace: ({ mitpet }) => {
      sube(mitpet, 'e', 100);
      return `A ${mitpet.name} se le pasó el sueño: su energía está al 100 y no va a bajar.`;
    },
  },
  cuerda: { hace: ({ mitpet }) => `${mitpet.name} quedó con cuerda nueva: cada cuidado le rinde el doble.` },
  bano: {
    hace: ({ mitpet }) => {
      sube(mitpet, 'l', 100);
      return `${mitpet.name} brilla de limpio, y así se va a quedar.`;
    },
  },
  ofrenda: {
    impide: () => (partida.pets.every(({ needs }) => needs.h >= 80) ? 'Nadie tiene hambre en este momento.' : ''),
    hace: () => {
      partida.pets.forEach(mitpet => sube(mitpet, 'h', 80));
      return partida.pets.length > 1
        ? 'Toda tu familia comió a la misma mesa.'
        : `${partida.pets[0].name} comió hasta quedar feliz.`;
    },
  },
  escama: {
    hace: ({ mitpet }) => {
      sube(mitpet, NECESIDADES, pisoDe('escama'));
      return `${mitpet.name} ya trae su escama: ninguna de sus barras va a bajar de ${pisoDe('escama')}.`;
    },
  },
  risa: {
    hace: ({ mitpet }) => {
      sube(mitpet, 'f', 100);
      return `A ${mitpet.name} le dio un ataque de risa: su felicidad está al 100 y no va a bajar.`;
    },
  },
  copa: {
    hace: ({ mitpet }) => {
      sube(mitpet, 'h', 100);
      return `${mitpet.name} quedó como después de un banquete. El hambre no le va a volver pronto.`;
    },
  },
  arena: { hace: ({ mitpet }) => `Para ${mitpet.name} se detuvo el tiempo: ninguna de sus barras va a bajar.` },

  /* ---------- filtros de amistad ---------- */
  carta: {
    impide: () => (losQueNoViajan().length ? '' : 'Tus Mitpets andan de viaje. Espera a que alguien vuelva a casa.'),
    hace: () => {
      escribeUnaCarta(vida(), 0, `pocion${Date.now()}`);
      return `${vida().cartas[0].de} te escribió una carta.`;
    },
  },
  norte: {
    impide: ({ mitpet }) => (gustoPorDescubrir(mitpet) ? '' : `Ya conoces todos los gustos de ${mitpet.name}.`),
    hace: ({ mitpet }) => `${mitpet.name} te contó un secreto. ${descubreUnGusto(mitpet)}`,
  },
  chispa: {
    impide: ({ mitpet }) =>
      !talentoPropio(mitpet)
        ? `${mitpet.name} todavía no tiene un talento que despertar.`
        : nivelDelVinculo(mitpet) >= TALENTOS.niveles.activa
          ? `El talento de ${mitpet.name} ya está despierto.`
          : '',
    hace: ({ mitpet }) => `El talento de ${mitpet.name} despertó: ${nombreDeTalento(talentoPropio(mitpet))}.`,
  },
  perla: {
    hace: ({ mitpet, otro }) => {
      [mitpet, otro].forEach(cada => sumaVinculo(cada, POR_SER_AMIGOS, []));
      return `${mitpet.name} y ${otro.name} compartieron la perla: tu vínculo creció con cada quien.`;
    },
  },
  serenata: {
    hace: ({ mitpet }) => `Suena una serenata para ${mitpet.name}: el vínculo que ganen ahora cuenta doble.`,
  },
  sueno: {
    impide: () =>
      conQueSuena().length
        ? ''
        : 'Para soñar con algo de la casa hace falta un objeto que todavía no sea tesoro de nadie.',
    hace: ({ mitpet }) => {
      const id = unoDe(conQueSuena());
      mitpet.sueno = { id, d: claveDelDia() };
      const pieza = (DATOS.acc || {})[id];
      return `${mitpet.name} durmió una siesta y soñó con ${pieza ? `«${pieza[0]}»` : 'algo que ya tienes'}. ¡Enséñaselo!`;
    },
  },
  sabor: { hace: ({ mitpet }) => `Hoy a ${mitpet.name} todo le va a saber a su comida favorita.` },
  brazo: {
    impide: ({ mitpet }) =>
      nivelDelVinculo(mitpet) < TALENTOS.niveles.activa
        ? `El talento de ${mitpet.name} todavía duerme. Primero hay que despertarlo.`
        : nivelDelVinculo(mitpet) >= TALENTOS.niveles.brilla
          ? `El talento de ${mitpet.name} ya está en su grado más alto.`
          : '',
    hace: ({ mitpet }) => `El talento de ${mitpet.name} subió un grado: ${nombreDeTalento(talentoPropio(mitpet))}.`,
  },
  genio: {
    impide: ({ mitpet, t }) => (t && t === talentoPropio(mitpet) ? `Ese ya es el talento de ${mitpet.name}.` : ''),
    dato: ({ t }) => ({ t }),
    hace: ({ mitpet, t }) => `El genio le prestó un talento a ${mitpet.name}: ${nombreDeTalento(t)}.`,
  },

  /* ---------- tónicos de viaje ---------- */
  bolsillo: { hace: () => 'Tu próxima expedición va a traer el doble de comida.' },
  vuelta: {
    impide: () =>
      expedicionesQueQuedan() ? 'Hoy todavía pueden salir expediciones. Guárdala para cuando ya no quede ninguna.' : '',
    hace: () => {
      cabeOtraExpedicion();
      return 'Hoy puede salir una expedición más.';
    },
  },
  vapor: {
    hace: ({ mitpet }) => {
      mitpet.exp.fin = Date.now();
      return `¡A todo vapor! ${mitpet.name} ya viene entrando por la puerta.`;
    },
  },
  caracola: {
    hace: ({ t }) => {
      const deVisita = viajerosDeHoy().map(({ v }) => v[0]);
      const [, nombre, oficio, dice] = unoDe(VIAJEROS.filter(([clave]) => !deVisita.includes(clave)));
      const comida = ganaUnaComida();
      partida.coins += DEL_VIAJERO;
      daExperiencia(2, []);
      return `${nombre}, ${oficio}, oyó la caracola y llegó ${conLugar('a', t)}: «${dice}» Te regaló ${nombreDeComida(comida)} y ${miles(DEL_VIAJERO)} MP.`;
    },
  },
  petalos: {
    impide: () =>
      estampasPegadas() >= Object.keys(TIERRAS).length * 4 ? 'Tu álbum de estampas ya está completo.' : '',
    hace: () =>
      'Los pétalos ya marcaron el camino: tu próxima expedición trae una estampa que te falte, si esa tierra todavía tiene.',
  },
  eclipse: {
    dato: ({ t }) => ({ t }),
    hace: ({ t }) => `El eclipse se detuvo ${conLugar('sobre', t)}: es su hora dorada.`,
  },
  siesta: {
    impide: () => (descansando().length ? '' : 'Ninguno de tus objetos está descansando.'),
    hace: () => {
      const cuantos = descansando().length;
      partida.clasico.tesoros.descanso = {};
      return cuantos > 1
        ? `Tus ${cuantos} objetos durmieron como en nube y ya están listos.`
        : 'Tu objeto durmió como en nube y ya está listo.';
    },
  },
  capa: { hace: () => 'Tu capa ondea hasta sin viento: la fama que ganes cuenta doble.' },
  rumbo: { hace: () => 'La próxima expedición sabe a dónde va: trae seguro un objeto de colección que no se vende.' },

  /* ---------- brebajes de oficio ---------- */
  pagina: {
    impide: () => (recetaPorDescubrir(Math.random) ? '' : 'Tu recetario de la Cocina ya está completo.'),
    hace: () => {
      const receta = recetaPorDescubrir(Math.random);
      const [[una, otra], [, plato]] = receta;
      apuntaLaReceta(receta);
      return `Apareció una página en tu recetario: ${nombreDeComida(una)} con ${nombreDeComida(otra)} da ${nombreDeComida(plato)}.`;
    },
  },
  reparto: {
    hace: ({ t }) => {
      surteDeNuevo(t);
      return `El reparto llegó de noche: ${surtido.reglas.tienda(t).nombre} se acaba de surtir.`;
    },
  },
  kiko: {
    impide: () => (loQueTraeraKiko() ? '' : 'Por ahora la caravana de Kiko no tiene días de visita.'),
    hace: () => {
      const [dia, tesoros] = loQueTraeraKiko();
      cuaderno().kiko = { d: claveDelDia(dia), l: tesoros };
      return `Kiko llega el ${diaDeLaSemanaEnFrase(dia)}. En el Botiquín puedes ver los ${tesoros.length} tesoros que trae.`;
    },
  },
  trueque: { hace: () => 'Hoy un tendero te acepta su encargo con cualquier comida que tengas.' },
  marchante: { hace: () => '«¡Pásele, marchante!» Tu siguiente compra de comida cuesta la mitad.' },
  nido: {
    impide: () =>
      partida.banco.interesClasico !== claveDelDia()
        ? 'Todavía no cobras los intereses de hoy. Cóbralos primero: esta poción los paga otra vez.'
        : segundosIntereses()
          ? ''
          : 'Hoy el banco no te paga intereses, así que no hay nada que repetir.',
    hace: () => `El nido empolló: el banco te pagó otros ${miles(cobraOtraVezLosIntereses())} Mitopuntos.`,
  },
  rebanada: {
    hace: ({ t }) => {
      delete marcasDeHoy('platosDia')[t];
      return `Hay lugar para otra rebanada: toma un pedazo más de ${DATOS.platos[t][0]}.`;
    },
  },
  huerto: {
    impide: () => (hayAlgoCreciendo() ? '' : 'No hay nada creciendo en tu Jardín.'),
    hace: () => {
      adelantaElJardin();
      return 'Tu Jardín dio el estirón: todo lo sembrado ya tiene fruto.';
    },
  },
  caravana: {
    impide: () =>
      !partida.tienda
        ? 'La caravana visita tu tienda, y todavía no abres una.'
        : loQueCompraLaCaravana().length
          ? ''
          : 'En tu tienda no hay nada con precio justo. La caravana paga hasta un 30 % más de lo que vale cada cosa.',
    hace: () => {
      const compra = pasaLaCaravana();
      const total = compra.reduce((suma, [, precio]) => suma + precio, 0);
      return `La caravana se llevó ${compra.length > 1 ? `${compra.length} cosas` : 'una cosa'} de tu tienda. En la caja hay ${miles(total)} Mitopuntos más.`;
    },
  },

  /* ---------- esencias de sorpresa ---------- */
  savia: {
    impide: () =>
      marcasDeHoy('explora')['isla:fruto'] ? '' : 'El Gran Árbol todavía tiene tu fruto de hoy. Recógelo primero.',
    hace: () => {
      delete marcasDeHoy('explora')['isla:fruto'];
      return 'La savia corrió hasta la rama más alta: hay otro fruto esperándote en el Gran Árbol.';
    },
  },
  mono: {
    impide: () => (partida.clasico.regalo === claveDelDia() ? '' : 'Tu regalo de hoy sigue cerrado. Ábrelo primero.'),
    hace: () => {
      partida.clasico.regalo = '';
      return '¡Apareció otro moño! Hoy puedes abrir un regalo más.';
    },
  },
  ficha: {
    dato: () => ({ quedan: FICHAS }),
    hace: () => `Tus ${FICHAS} próximas partidas de hoy pagan el doble, sin pasarte de tu tope diario.`,
  },
  anzuelo: { hace: () => 'Tu próxima pesca en el manantial trae seguro un objeto de colección que no se vende.' },
  antifaz: {
    impide: () => (faltanSecretos() ? '' : 'Ya encontraste todos los secretos escondidos de los mapas.'),
    hace: () => 'Con el antifaz puesto, debajo de cada mapa ves qué se esconde ahí y eliges qué buscar.',
  },
  vuelo: {
    impide: () => (hayOtraMision() ? '' : 'Hoy no queda otra misión por la que cambiarla.'),
    hace: ({ t }) => `La página voló y cayó otra. Tu nueva misión: ${cambiaUnaMision(+t)}.`,
  },
  palo: {
    impide: () => (marcasDeHoy('premios').pinata ? '' : 'La piñata de hoy sigue entera. Rómpela primero.'),
    hace: () => {
      delete marcasDeHoy('premios').pinata;
      return '¡Colgaron otra! Hoy puedes romper una piñata más.';
    },
  },
  fanfarria: {
    impide: () =>
      victoriasDeHoy() < VICTORIAS_CON_PREMIO
        ? 'Hoy todavía te quedan victorias con premio en el Duelo. Gánalas primero.'
        : '',
    hace: () => {
      partida.clasico.tesoros.duelo.pagados--;
      return '¡Que suenen las trompetas! Hoy cobras una victoria más en el Duelo de tesoros.';
    },
  },
  reflejo: {
    impide: () => (elCofreYaSeAbrio() ? '' : 'El cofre de hoy todavía no se abre. Cumple tus tres misiones primero.'),
    hace: () => `El cofre se abrió otra vez. Traía ${abreOtraVezElCofre()}.`,
  },

  /* ---------- grandes elixires ---------- */
  semilla: {
    hace: () => {
      adelantaElJardin(DIA);
      return 'La Semilla Dorada late en tu Jardín: cada planta madura un día antes y da una comida más.';
    },
  },
  estrella: { hace: () => 'La Estrella Guía va adelante: cada expedición trae seguro algo que te falte.' },
  corazon: {
    impide: ({ mitpet }) =>
      !faltaParaSubir(mitpet)
        ? `${mitpet.name} y tú ya tienen el vínculo más fuerte que existe.`
        : (loGuardado().corazones || []).includes(mitpet.born)
          ? `${mitpet.name} ya tomó un Corazón de Ámbar. Hace efecto una sola vez en la vida.`
          : '',
    hace: ({ mitpet }) => {
      const suyo = cuaderno();
      suyo.corazones = [...(suyo.corazones || []), mitpet.born];
      /* un solo nivel, aunque suene una serenata */
      sumaVinculo(mitpet, Math.ceil(faltaParaSubir(mitpet) / (vigente('serenata', mitpet) ? 2 : 1)), []);
      return `Algo tibio despertó entre ${mitpet.name} y tú: su vínculo subió de nivel.`;
    },
  },
  estandarte: {
    hace: () => 'El estandarte volvió a ser uno: todos tus Mitpets tienen su talento en el grado más alto.',
  },
  reloj: {
    hace: () => {
      partida.pets.forEach(mitpet => sube(mitpet, NECESIDADES, pisoDe('reloj')));
      return `Vete sin prisa: ninguna barra de tus Mitpets va a bajar de ${pisoDe('reloj')}.`;
    },
  },
};

/* Lo que pide cada poción antes de usarse, con sus opciones: [[valor, cómo se lee]]. El Mitpet se elige aparte. */
export const OPCIONES = {
  tierra: () => Object.keys(TIERRAS).map(clave => [clave, TIERRAS[clave]]),
  tienda: () =>
    surtido.reglas
      .claves()
      .filter(clave => !surtido.reglas.tienda(clave).caravana)
      .map(clave => [clave, surtido.reglas.conTierra(clave)]),
  talento: () => Object.keys(TALENTOS.talentos).map(clave => [clave, nombreDeTalento(clave)]),
  mision: () => misionesPendientes().map(([lugar, texto]) => [`${lugar}`, texto]),
  platillo: () =>
    Object.keys(marcasDeHoy('platosDia'))
      .filter(clave => DATOS.platos[clave])
      .map(clave => [clave, DATOS.platos[clave][0]]),
};

/* La toma: hace lo suyo, se enciende si dura (`mas`: el por ciento que dura de más; null si es de un momento) y devuelve
   lo que se le cuenta a quien juega. */
export function empiezaElEfecto(id, con, mas) {
  const { hace, dato } = EFECTOS[id];
  const cuenta = hace(con);
  if (mas !== null) enciende(id, con.mitpet, mas, dato ? dato(con) : {});
  escribeEnElDiario('Una poción de la Botica nos cambió el día.');
  return cuenta;
}
