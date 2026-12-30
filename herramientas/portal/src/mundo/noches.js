/* Las noches especiales: luna llena, lluvias de estrellas y solsticios. */
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { mundoVivo } from './vivo.js';
import { estampa } from '../nucleo/dibujos.js';
import { dosCifras } from '../nucleo/numeros.js';
import { archivoDeLaPagina, consulta, PAGINA } from '../nucleo/pagina.js';
import { claveDelDia, DIA } from '../nucleo/tiempo.js';
import { partida } from '../partida/partida.js';

/* ---------- noches especiales ---------- */
const LLUVIAS_DE_ESTRELLAS = {
  '01-03': 'lluvia de estrellas Cuadrántidas',
  '04-22': 'lluvia de estrellas Líridas',
  '05-06': 'lluvia de estrellas Eta Acuáridas',
  '08-12': 'lluvia de estrellas Perseidas',
  '08-13': 'lluvia de estrellas Perseidas',
  '10-21': 'lluvia de estrellas Oriónidas',
  '11-17': 'lluvia de estrellas Leónidas',
  '12-13': 'lluvia de estrellas Gemínidas',
  '12-14': 'lluvia de estrellas Gemínidas',
  '12-22': 'lluvia de estrellas Úrsidas',
};

export function fechaDeLaNoche() {
  const fecha = new Date();
  if (fecha.getHours() < 6) {
    fecha.setDate(fecha.getDate() - 1);
  }
  return fecha;
}

function esDeNoche() {
  const hora = new Date().getHours();
  return hora >= 19 || hora < 6;
}

function edadDeLaLuna(fecha) {
  const instante = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate(), 23).getTime();
  return ((((instante - Date.UTC(2000, 0, 6, 18, 14)) / DIA) % 29.530588853) + 29.530588853) % 29.530588853;
}

/** La noche especial de esa fecha, si lo es: su nombre, lo que se cuenta de ella y su escena, en img/noches. */
export function nocheDe(fecha) {
  const texto = `${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())}`;
  if (LLUVIAS_DE_ESTRELLAS[texto]) {
    return {
      id: 'estrellas',
      nombre: `Noche de ${LLUVIAS_DE_ESTRELLAS[texto]}`,
      txt: 'Caen estrellas fugaces sobre Mitopía. Busca una debajo del mapa del mundo y pide un deseo.',
    };
  }
  if (texto === '12-21') {
    return {
      id: 'mas-larga',
      nombre: 'La noche más larga del año',
      txt: 'Es el solsticio de invierno: hay más tiempo para mirar las estrellas.',
    };
  }
  if (texto === '06-21') {
    return {
      id: 'mas-corta',
      nombre: 'La noche más corta del año',
      txt: 'Es el solsticio de verano: las luciérnagas salen temprano.',
    };
  }
  if (Math.abs(edadDeLaLuna(fecha) - 14.765) < 1) {
    return {
      id: 'luna',
      nombre: 'Noche de luna llena',
      txt: 'La luna llena ilumina las nueve tierras. Dicen que las estrellas fugaces cumplen deseos.',
    };
  }
  return null;
}

export function nocheDeHoy() {
  if (esDeNoche()) {
    return nocheDe(fechaDeLaNoche());
  } else {
    return null;
  }
}

export function proximaNoche() {
  const fecha = new Date();
  fecha.setHours(12);
  for (let dias = 0; dias < 40; dias++) {
    const noche = nocheDe(fecha);
    if (noche) {
      return {
        n: noche,
        d: new Date(fecha),
      };
    }
    fecha.setDate(fecha.getDate() + 1);
  }
  return null;
}

/** La estrella fugaz, para «Hoy por aquí»: sale las noches especiales, en el mapa del mundo y en el Centro. */
export function tarjetaDeLaEstrella(mapa) {
  const noche = nocheDeHoy();
  if (!noche || !cuentaId || (mapa !== 'central' && mapa !== 'isla')) return null;
  const tarjeta = { cual: 'estrella', dibujo: estampa('noches/estrella-fugaz', 96), titulo: 'Una estrella fugaz' };
  if (mundoVivo().noche !== claveDelDia(fechaDeLaNoche()))
    return {
      ...tarjeta,
      dice: `${noche.nombre}. Pide un deseo antes de que se vaya.`,
      botones: [{ txt: 'Pedir un deseo', cls: 'verde-b', href: `${archivoDeLaPagina()}?accion=estrella240` }],
    };
  if (!consulta.has('deseo')) return null;
  return {
    ...tarjeta,
    dibujo: estampa('noches/deseo', 96),
    titulo: 'Tu deseo ya va en camino',
    dice: 'La estrella se lo llevó. Vuelve en la próxima noche especial.',
    botones: [{ txt: 'Ver las noches especiales', cls: 'azul', href: 'mundo.html' }],
  };
}

export const DESEOS = [
  'que nunca se acabe el pan dulce',
  'que todos los Mitpets duerman calientitos',
  'volver a encontrar la semilla dorada',
  'que mañana haya arcoíris',
  'que mis amigos ganen el torneo',
  'una fiesta en cada tierra',
];

export function pideUnDeseo(datos, mensajes) {
  const noche = nocheDeHoy();
  const mundo = mundoVivo();
  const hoy = claveDelDia(fechaDeLaNoche());
  if (!noche || (PAGINA !== 'mapa' && PAGINA !== 'isla')) {
    return ['La estrella ya se fue. Vuelve en una noche especial.', 1];
  }
  if (mundo.noche === hoy) {
    return ['Ya pediste tu deseo de esta noche.', 1];
  }
  mundo.noche = hoy;
  partida.coins += 3000;
  daExperiencia(2, mensajes);
  return [
    `Pediste un deseo: «${DESEOS[Math.floor(Math.random() * DESEOS.length)]}». La estrella te dejó 3,000 MP.`,
    0,
    null,
    { deseo: 1 },
  ];
}
