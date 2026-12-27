/* Tu Cuarto: los muebles, dónde van, la Mueblería y las reliquias. */
import { daExperiencia } from '../cuenta/progreso.js';
import { cuentaId } from '../cuenta/sesion.js';
import { cualMitpet } from '../mitpet/fichas.js';
import { imagenDe, pintaLosRetratos } from '../mitpet/retrato.js';
import { avisaJunto } from '../nucleo/avisos.js';
import { busca, caja, escapa, signo } from '../nucleo/dom.js';
import { azarDe, miles } from '../nucleo/numeros.js';
import { claveDelDia } from '../nucleo/tiempo.js';
import { revisaLasReliquias } from './reliquias.js';
import { guardaLaPartida, partida } from '../partida/partida.js';
import CON_DIBUJO_PROPIO from '../datos/dibujo-propio.json' with { type: 'json' };
import MUEBLES from '../datos/muebles.json' with { type: 'json' };
import RESPLANDORES from '../datos/resplandores.json' with { type: 'json' };
import RAREZA_DE_MUEBLE from '../datos/rareza-de-muebles.json' with { type: 'json' };

const MUEBLES_SENCILLOS = [
  ['cama', 'Camita', 12000],
  ['alfombra', 'Alfombra', 6000],
  ['lampara', 'Lámpara', 8000],
  ['planta', 'Planta', 4000],
  ['cuadro', 'Cuadro', 7000],
  ['estante', 'Estante', 11000],
  ['baul', 'Baúl de juguetes', 9000],
  ['ventana', 'Cortinas', 5000],
];
const MUEBLE_POR_ID = Object.fromEntries(MUEBLES.map(mueble => [mueble[0], mueble]));

/* ---------- Cuarto ---------- */
/* lugares: [izq %, abajo %, alto %, tipo, capa]; techo cuelga desde arriba */
const LUGARES_DEL_CUARTO = [
  [19, 0, 30, 'techo', 3],
  [50, 0, 22, 'techo', 3],
  [81, 0, 30, 'techo', 3],
  [40.5, 56, 15, 'repisa', 3],
  [50, 56, 15, 'repisa', 3],
  [59.5, 56, 15, 'repisa', 3],
  [9, 31, 38, 'piso', 2],
  [25, 31, 38, 'piso', 2],
  [75, 31, 38, 'piso', 2],
  [91, 31, 38, 'piso', 2],
  [10, 2, 44, 'piso', 6],
  [28, 2, 44, 'piso', 6],
  [72, 2, 44, 'piso', 6],
  [90, 2, 44, 'piso', 6],
  [50, 4, 0, 'tapete', 1],
];

export function miCuarto() {
  const avance = partida.clasico;
  return (avance.cuarto = avance.cuarto || {});
}

function estaOcupado(lugar, menos) {
  const cuarto = miCuarto();
  for (const clave in cuarto) {
    if (MUEBLE_POR_ID[clave] && clave !== menos && cuarto[clave] === lugar + 1) {
      return true;
    }
  }
  return false;
}

function lugarLibre(tipo, desde, menos) {
  for (let lugar = desde; lugar < LUGARES_DEL_CUARTO.length; lugar++) {
    if (
      (LUGARES_DEL_CUARTO[lugar][3] === tipo || (tipo === 'repisa' && LUGARES_DEL_CUARTO[lugar][3] === 'piso')) &&
      !estaOcupado(lugar, menos)
    ) {
      return lugar;
    }
  }
  return -1;
}

export function mueblesDeHoy() {
  let lista = MUEBLES.filter(mueble => mueble[5] === 'au');
  const azar = azarDe(`autor${claveDelDia()}`);
  const maestra = azar() < 0.25;
  const elegidos = [];
  lista = lista.filter(uno => maestra || uno[2] < 600000);
  for (let lugar = 0; lugar < 6 && lista.length; lugar++) {
    elegidos.push(lista.splice(Math.floor(azar() * lista.length), 1)[0][0]);
  }
  return elegidos;
}

function dibujoDe(id) {
  return `img/objetos/arte/${id}.webp`;
}

function piezaPuesta(mueble, lugar) {
  const lugare = LUGARES_DEL_CUARTO[lugar - 1];
  if (!lugare) {
    return '';
  }
  const proporcion = mueble[4];
  const asp = mueble[7];
  let alto;
  let texto;
  if (lugare[3] === 'repisa') {
    alto = lugare[2] * Math.min(1.1, Math.max(0.85, proporcion / 0.62));
  } else if (lugare[3] === 'techo') {
    alto = lugare[2] * Math.min(1.1, proporcion / 0.8);
  } else {
    alto = lugare[2] * Math.max(0.55, proporcion);
  }
  if (lugare[3] === 'tapete') {
    texto = `left:50%;bottom:${lugare[1]}%;width:44%`;
  } else {
    const ancho = alto * asp * 0.5;
    const cuenta = lugare[3] === 'repisa' ? 8.6 : lugare[3] === 'techo' ? 16 : lugare[4] > 5 ? 17 : 15;
    if (ancho > cuenta) {
      alto = (alto * cuenta) / ancho;
    }
    texto = `left:${lugare[0]}%;${lugare[3] === 'techo' ? 'top:0' : `bottom:${lugare[1]}%`};height:${alto.toFixed(1)}%`;
  }
  return `<a class="mb24 t-${lugare[3]}" style="${texto};z-index:${lugare[4]}" href="cuarto.html?accion=mover&id=${mueble[0]}" title="${escapa(mueble[1])}: tócalo para moverlo">${RESPLANDORES[mueble[0]] ? `<img class="fx244" src="img/objetos/fx/${mueble[0]}.webp" alt="" aria-hidden="true" style="left:${RESPLANDORES[mueble[0]][0]}%;top:${RESPLANDORES[mueble[0]][1]}%;width:${RESPLANDORES[mueble[0]][2]}%;height:${RESPLANDORES[mueble[0]][3]}%">` : ''}<img src="${dibujoDe(mueble[0])}" alt="${escapa(mueble[1])}" loading="lazy" decoding="async"></a>`;
}

function tarjetaDeMueble(mueble, cuarto, hoy) {
  const puesto = cuarto[mueble[0]];
  const tiene = puesto !== undefined;
  const dis = mueble[5] === 'au' && !tiene && hoy.indexOf(mueble[0]) < 0;
  return `<div class="tarjeta mb24c${mueble[5] === 'au' ? ' autor' : ''}"><div class="marco-obj"><img src="${dibujoDe(mueble[0])}" alt="" loading="lazy" decoding="async"></div><b>${escapa(mueble[1])}</b><small>${escapa(mueble[6])}</small>${tiene ? `<small>${puesto ? 'En el cuarto' : 'Guardado'}</small><a class="btn chico" href="cuarto.html?accion=mover&id=${mueble[0]}">${puesto ? 'Mover' : 'Sacar'}</a>${puesto ? `<a class="btn chico" href="cuarto.html?accion=guardar243&id=${mueble[0]}">Guardar</a>` : ''}` : `<span class="precio">${miles(mueble[2])} MP</span>${dis ? '<small class="nota">Hoy no está</small>' : `<a class="btn chico verde-b" href="cuarto.html?accion=mueble&id=${mueble[0]}">Comprar</a>`}`}</div>`;
}

export function compraElMueble(datos, mensajes) {
  const id = datos.get('id');
  const mueble = MUEBLE_POR_ID[id];
  if (!mueble) {
    if (MUEBLES_SENCILLOS.some(mueble => mueble[0] === id)) {
      return ['Ese mueble ya no se vende: ahora la mueblería tiene muebles de autor.', 1];
    } else {
      return ['Ese mueble no existe.', 1];
    }
  }
  const cuarto = miCuarto();
  if (cuarto[id] !== undefined) {
    return [`Ya tienes ${mueble[1].toLowerCase()}.`, 1];
  }
  if (mueble[5] === 'au' && mueblesDeHoy().indexOf(id) < 0) {
    return ['Esa pieza de autor no está hoy en la mueblería. Las piezas cambian cada día.', 1];
  }
  if (partida.coins < mueble[2]) {
    return [`Te faltan ${miles(mueble[2] - partida.coins)} Mitopuntos para ${mueble[1].toLowerCase()}.`, 1];
  }
  partida.coins -= mueble[2];
  const lugar = lugarLibre(mueble[3], 0, id);
  cuarto[id] = lugar + 1;
  daExperiencia(mueble[5] === 'au' ? 6 : 3, mensajes);
  if (mueble[5] === 'au') {
    avisaJunto(signo('casa'), '¡Pieza de autor!', `${mueble[1]} ya es tuya.`, '');
  }
  return [
    `Compraste ${mueble[1].toLowerCase()}. ${lugar < 0 ? 'No había lugar libre: quedó guardado.' : 'Ya está en el cuarto: tócalo para cambiarlo de lugar.'}`,
  ];
}

export function mueveElMueble(datos) {
  const id = datos.get('id');
  const mueble = MUEBLE_POR_ID[id];
  if (!mueble) {
    return ['Ese mueble ya no existe.', 1];
  }
  const cuarto = miCuarto();
  if (cuarto[id] === undefined) {
    return ['Primero compra ese mueble.', 1];
  }
  let lugar = lugarLibre(mueble[3], cuarto[id] | 0, id);
  if (lugar < 0 && !cuarto[id]) {
    lugar = lugarLibre(mueble[3], 0, id);
    if (lugar < 0) {
      return ['No queda lugar para ese mueble: guarda otro primero.', 1];
    }
  }
  cuarto[id] = lugar + 1;
  return [lugar < 0 ? `Guardaste ${mueble[1].toLowerCase()}.` : 'Lo cambiaste de lugar.'];
}

export function guardaElMueble(datos) {
  const id = datos.get('id');
  const cuarto = miCuarto();
  if (!MUEBLE_POR_ID[id] || cuarto[id] === undefined) {
    return ['Ese mueble no es tuyo.', 1];
  }
  cuarto[id] = 0;
  return [`Guardaste ${MUEBLE_POR_ID[id][1].toLowerCase()}.`];
}

function retiraLosSencillos() {
  if (!cuentaId || !partida || !partida.clasico) {
    return;
  }
  const cuarto = miCuarto();
  let dev = 0;
  let cuenta = 0;
  MUEBLES_SENCILLOS.forEach(mueble => {
    if (cuarto[mueble[0]] !== undefined) {
      dev += mueble[2];
      cuenta++;
      delete cuarto[mueble[0]];
    }
  });
  if (cuenta) {
    partida.coins += dev;
    guardaLaPartida();
    avisaJunto(
      signo('casa'),
      'Muebles nuevos de autor',
      `Retiramos los ${cuenta} muebles del diseño anterior y te devolvimos lo que costaron.`,
      `+${miles(dev)} MP`,
    );
  }
}

export function pintaCuarto() {
  const cuartoDyn = busca('#cuarto-dyn');
  if (!cuartoDyn) {
    return;
  }
  retiraLosSencillos();
  if (!cuentaId || !partida.pets.length) {
    cuartoDyn.innerHTML = `<p>${cuentaId ? '<a href="adoptar.html">Adopta un Mitpet</a>' : '<a href="entrar.html">Entra</a>'} para decorar su cuarto.</p>`;
    return;
  }
  const elMio = miCuarto();
  const mitpet = cualMitpet();
  const otroMitpet = partida.pets[mitpet];
  const hoy = mueblesDeHoy();
  const tuyos = MUEBLES.filter(mueble => elMio[mueble[0]] !== undefined);
  const cuarto = `<div class="cuarto cuarto243" role="img" aria-label="Cuarto de ${escapa(otroMitpet.name)}"><i class="repisa243" aria-hidden="true"></i>${tuyos
    .map(tuyo => {
      if (elMio[tuyo[0]]) {
        return piezaPuesta(tuyo, elMio[tuyo[0]]);
      } else {
        return '';
      }
    })
    .join('')}<span class="hab">${imagenDe(mitpet, 150, otroMitpet.name)}</span></div>`;
  const lista = MUEBLES.filter(mueble => mueble[5] === 'mb');
  const deAutor = MUEBLES.filter(mueble => mueble[5] === 'au');
  const hoyL = deAutor.filter(cada => hoy.indexOf(cada[0]) >= 0);
  const autTuyas = deAutor.filter(cada => elMio[cada[0]] !== undefined && hoy.indexOf(cada[0]) < 0);
  cuartoDyn.innerHTML = `${cuarto}<p class="nota centro">Toca un mueble para cambiarlo de lugar: las lámparas cuelgan del techo, lo pequeño va en la repisa y el tapete bajo tu Mitpet.</p>${caja('Muebles de autor · hoy', 'estrella', 'autor243')}<p>Piezas únicas dibujadas por JROV: casa de autor, autómatas, alta cocina e instrumentos. <b>Cambian cada día</b> y las tres piezas maestras casi nunca salen.</p><div class="tarjetas">${hoyL.map(mueble => tarjetaDeMueble(mueble, elMio, hoy)).join('')}</div>${autTuyas.length ? `<h3 class="sub243">Tus piezas de autor</h3><div class="tarjetas">${autTuyas.map(mueble => tarjetaDeMueble(mueble, elMio, hoy)).join('')}</div>` : ''}</div></div>${caja('Mueblería', 'casa')}<div class="tarjetas">${lista.map(uno => tarjetaDeMueble(uno, elMio, hoy)).join('')}</div></div></div>`;
  pintaLosRetratos();
}

export function cuartoDibujado(cuarto, habitante) {
  return `<div class="cuarto cuarto243"><i class="repisa243" aria-hidden="true"></i>${MUEBLES.map(mueble => {
    if (cuarto[mueble[0]]) {
      return piezaPuesta(mueble, cuarto[mueble[0]])
        .replace('<a ', '<span ')
        .replace(/ href="[^"]*"/, '')
        .replace(/ title="[^"]*"/, '')
        .replace('</a>', '</span>');
    } else {
      return '';
    }
  }).join('')}<span class="hab">${habitante}</span></div>`;
}

export function revisaElCuarto() {
  revisaLasReliquias();
  retiraLosSencillos();
}

export { CON_DIBUJO_PROPIO, MUEBLES, RESPLANDORES, RAREZA_DE_MUEBLE };
