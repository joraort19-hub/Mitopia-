/* El calendario de fiestas y lo que se celebra hoy. */
import { daExperiencia } from '../cuenta/progreso.js';
import { mundoVivo } from './vivo.js';
import { busca, escapa } from '../nucleo/dom.js';
import { cuerpo, DATOS, QUIETO, raiz } from '../nucleo/pagina.js';
import { claveDelDia, HOY, MES, mesYDia } from '../nucleo/tiempo.js';
import { comidaODePremio, da, nombreDeComida } from '../partida/objetos.js';
import { partida } from '../partida/partida.js';

export function diaEspecialDeHoy() {
  const fecha = new Date();
  const texto = `${fecha.getMonth() + 1}-${fecha.getDate()}`;
  for (const dia in DATOS.dias) {
    if (DATOS.dias[dia] === texto) {
      return dia;
    }
  }
  return null;
}

export function fiestasDeLaFecha() {
  const fecha = new Date();
  const texto = `${`0${fecha.getMonth() + 1}`.slice(-2)}-${`0${fecha.getDate()}`.slice(-2)}`;
  return (DATOS.fiestas || []).filter(fiesta => {
    if (fiesta[2] <= fiesta[3]) {
      return texto >= fiesta[2] && texto <= fiesta[3];
    } else {
      return texto >= fiesta[2] || texto <= fiesta[3];
    }
  });
}

function banderines(lista) {
  let html = '';
  lista.forEach((uno, indice) => {
    html += `<path d='M${indice * 16} 4l8 18 8-18z' fill='${uno}' stroke='%233b2416' stroke-width='1.5' stroke-linejoin='round'/>`;
  });
  return `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${lista.length * 16} 28'><path d='M0 3h${lista.length * 16}' stroke='%233b2416' stroke-width='2'/>${html.replace(/#/g, '%23')}</svg>")`;
}

export function adornaElEstandarte() {
  const fiestas = fiestasDeLaFecha();
  const estandarte = busca('.estandarte');
  if (!!fiestas.length && !!estandarte) {
    let lista = [];
    fiestas.slice(0, 2).forEach(cada => {
      lista = lista.concat(cada[4]);
    });
    const tiras = banderines(lista);
    raiz.style.setProperty('--g1', tiras);
    estandarte.insertAdjacentHTML(
      'beforeend',
      `<div class="guirnalda" style="background-size:${lista.length * 16}px 28px"></div><a class="fiesta-hoy" href="noticias.html#fiestas">Hoy: ${fiestas
        .slice(0, 2)
        .map(cada => escapa(cada[1]))
        .join(' · ')}</a>`,
    );
  }
}

export const FECHAS_DEL_ANO = [
  ['01-06', 'la Rosca de Reyes'],
  ['02-14', 'el Día del Cariño'],
  ['03-21', 'la llegada de la primavera'],
  ['06-21', 'la noche más corta'],
  ['08-12', 'la lluvia de estrellas'],
  ['09-16', 'las fiestas patrias'],
  ['11-02', 'el Día de Muertos'],
  ['12-24', 'la Nochebuena'],
];

export function luzDelDia() {
  const texto = `${`0${MES + 1}`.slice(-2)}-${`0${HOY.getDate()}`.slice(-2)}`;
  const fecha = FECHAS_DEL_ANO.filter(fecha => fecha[0] === texto)[0];
  if (fecha) {
    cuerpo.dataset.suceso = fecha[0];
    const estandarte = busca('.estandarte');
    if (estandarte && !QUIETO) {
      estandarte.insertAdjacentHTML('beforeend', '<i class="suceso-luz" aria-hidden="true"></i>');
    }
  }
}

/* ---------- fiestas del año ---------- */
export const FIESTAS = [
  [
    'anio',
    'Año Nuevo',
    '12-31',
    '01-02',
    'ambrosiauvas',
    'isla',
    'Doce uvas, doce deseos. Las nueve tierras celebran juntas el año que empieza.',
  ],
  [
    'reyes',
    'Día de Reyes',
    '01-05',
    '01-06',
    'rosca',
    'dulce',
    '¿A quién le tocará el muñequito de la rosca? Villa Dulce hornea la más grande.',
  ],
  [
    'amistad',
    'Día de la Amistad',
    '02-13',
    '02-14',
    'chocolate',
    'dulce',
    'Un día para regalar algo rico a quien te hace sonreír.',
  ],
  [
    'primavera',
    'Llegada de la primavera',
    '03-20',
    '03-21',
    'nectarflor',
    'isla',
    'El Gran Árbol se llena de flores nuevas.',
  ],
  [
    'ninez',
    'Día de la Niñez',
    '04-29',
    '04-30',
    'heladoarcoiris',
    'heroes',
    'La Ciudad de los Héroes organiza un desfile para las niñas y los niños de Mitopía.',
  ],
  [
    'verano',
    'Fiesta del verano',
    '06-20',
    '06-21',
    'aguacoco',
    'coralina',
    'Ciudad Coralina abre sus playas y todo sabe a coco.',
  ],
  [
    'patria',
    'Noche mexicana',
    '09-15',
    '09-16',
    'elote',
    'heroes',
    'Antojitos, papel picado y fuegos de colores en la plaza.',
  ],
  [
    'otono',
    'Llegada del otoño',
    '09-22',
    '09-23',
    'calabaza',
    'caldera',
    'Las hojas cambian de color y la Caldera prende sus hornos.',
  ],
  [
    'muertos',
    'Día de Muertos',
    '10-31',
    '11-02',
    'pandemuerto',
    'cempasuchil',
    'Pueblo Cempasúchil pone su ofrenda y recuerda con cariño.',
  ],
  ['posadas', 'Posadas', '12-16', '12-23', 'ponche', 'aurora', 'Velitas, piñatas y ponche calientito en Aldea Aurora.'],
  ['navidad', 'Navidad', '12-24', '12-25', 'baston', 'aurora', 'Las nueve tierras se iluminan. ¡Feliz Navidad!'],
];

export function estaDentro(dia, fiesta) {
  if (fiesta[2] <= fiesta[3]) {
    return dia >= fiesta[2] && dia <= fiesta[3];
  } else {
    return dia >= fiesta[2] || dia <= fiesta[3];
  }
}

export function fiestaDeHoy() {
  const dia = mesYDia();
  return FIESTAS.filter(fiesta => estaDentro(dia, fiesta))[0] || null;
}

export function hayFiestaEn(tierra) {
  const fiesta = fiestaDeHoy();
  return fiesta && fiesta[5] === tierra;
}

/* Dos fiestas ya tenían su dibujo en otra parte del mundo. */
const EMBLEMAS_DE_CASA = { reyes: 'premios/corona', posadas: 'fiestas/pinata' };

/** El emblema de una fiesta con su nombre debajo. */
export function letreroDeFiesta([id, nombre]) {
  const emblema = EMBLEMAS_DE_CASA[id] || `fiestas/${id}`;
  return `<p class="letrero-fiesta"><img src="img/${emblema}.webp" width="480" height="480" alt="" loading="lazy" decoding="async"><b>${escapa(nombre)}</b></p>`;
}

export function claveDeFiesta(fiesta) {
  const fecha = new Date();
  return fiesta[0] + (fiesta[2] > fiesta[3] && mesYDia() <= fiesta[3] ? fecha.getFullYear() - 1 : fecha.getFullYear());
}

export function proximaFiesta() {
  const fecha = new Date();
  fecha.setHours(12);
  for (let dias = 1; dias < 370; dias++) {
    fecha.setDate(fecha.getDate() + 1);
    const dia = mesYDia(fecha);
    const fiesta = FIESTAS.filter(fiesta => fiesta[2] === dia)[0];
    if (fiesta) {
      return {
        f: fiesta,
        dias: dias,
        d: new Date(fecha),
      };
    }
  }
  return null;
}

export function celebraLaFiesta(datos, mensajes) {
  const fiesta = fiestaDeHoy();
  const mundo = mundoVivo();
  if (!fiesta) {
    return ['Hoy no hay fiesta. Mira el calendario en «Mundo vivo».', 1];
  }
  const clave = claveDeFiesta(fiesta);
  if (mundo.fi[clave]) {
    return [`Ya recibiste el regalo de ${fiesta[1]}. ¡Que la disfrutes!`, 1];
  }
  mundo.fi[clave] = claveDelDia();
  const com = comidaODePremio(fiesta[4]);
  da(partida, `com:${com}`);
  da(partida, `com:${com}`);
  partida.coins += 5000;
  daExperiencia(3, mensajes);
  return [`¡Feliz ${fiesta[1]}! Recibiste 2 × ${nombreDeComida(com)} y 5,000 MP.`];
}
