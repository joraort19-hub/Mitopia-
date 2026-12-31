/* Las cartas que el Mitpet te escribe cuando tardas en volver. */
import { cuentaId } from '../cuenta/sesion.js';
import { avisaYEspera, muestraLosAvisos } from '../nucleo/avisos.js';
import { escapa, signo, todos } from '../nucleo/dom.js';
import { azarDe } from '../nucleo/numeros.js';
import { conLugar, consulta, DATOS, TIERRAS } from '../nucleo/pagina.js';
import { claveDelDia, HORA } from '../nucleo/tiempo.js';
import { pideLaPalabra } from '../nucleo/turnos.js';
import { ventana } from '../nucleo/ventanas.js';
import { guardaEnLaMochila } from '../partida/objetos.js';
import { guardaLaPartida, partida } from '../partida/partida.js';
import { especieDeHoy } from '../partida/retirados.js';
import { hojaDeCalcomanias, laCalcomania } from '../viajeros/calcomanias.js';
import { personajePorId } from '../viajeros/personajes.js';
import { estaDeViaje } from './expediciones.js';
import { gustosDe, sumaVinculo, vida } from './vinculo.js';

/* ---------- cartas ---------- */
const FRASES_DE_CARTA = {
  ini: {
    juguetona: '¡Hola, hola! Te escribo rapidito porque me esperan para jugar.',
    valiente: 'Querida persona favorita: hoy fui muy valiente.',
    timida: 'Hola… te escribo bajito para contarte un secreto.',
    curiosa: '¿Sabías que las hojas tienen venitas? Bueno, te cuento.',
    dormilona: 'Bostezo… perdón. Desperté y quise escribirte.',
    glotona: 'Te escribo con las patitas un poco pegajosas, perdón.',
  },
  mid: [
    'Mientras no estabas fui a {T} y vi algo que brillaba entre las piedras.',
    'Fui de paseo a {T}. Ahí alguien me contó que el Gran Árbol guarda un secreto.',
    'Me escapé un ratito a {T} y aprendí una canción nueva. Te la canto cuando vuelvas.',
    'Estuve mirando las nubes de {T}. Una tenía tu forma, ¡te lo juro!',
    'En {T} hice una nueva amistad. Le hablé mucho de ti.',
  ],
  fin: [
    'Te guardé algo en la mochila. ¡Que te guste!',
    'Te espero con muchas ganas de jugar.',
    'Ya quiero que me cuentes qué hiciste tú.',
    'Gracias por cuidarme tanto.',
  ],
};

/* `vuelta` cambia lo que dice: la usa una segunda carta del mismo día (la de la poción «Carta al Viento»). */
export function escribeUnaCarta(guardado, gap, vuelta = '') {
  const vivos = partida.pets.filter(mitpet => !estaDeViaje(mitpet));
  if (!vivos.length) {
    return;
  }
  const azar = azarDe(`carta237${claveDelDia()}${cuentaId}${vuelta}`);
  const vivo = vivos[Math.floor(azar() * vivos.length)];
  const gustos = gustosDe(vivo);
  const tie = azar() < 0.6 ? gustos.tie : Object.keys(TIERRAS)[Math.floor(azar() * 9)];
  const txt = `${FRASES_DE_CARTA.ini[vivo.persona] || FRASES_DE_CARTA.ini.juguetona} ${FRASES_DE_CARTA.mid[Math.floor(azar() * FRASES_DE_CARTA.mid.length)].replace(/(\S+) \{T\}/, (todo, parte) => conLugar(parte, tie))} ${FRASES_DE_CARTA.fin[Math.floor(azar() * FRASES_DE_CARTA.fin.length)]}`;
  let reg = '';
  if (azar() < 0.5) {
    guardaEnLaMochila(gustos.com);
    reg = `com:${gustos.com}`;
  } else {
    partida.coins += 2000;
    reg = 'mp:2000';
  }
  const datos = {
    d: claveDelDia(),
    de: vivo.name,
    sp: vivo.species,
    per: vivo.persona,
    txt: txt,
    reg: reg,
    nueva: 1,
    dias: Math.floor(gap / 86400000),
  };
  guardado.cartas.unshift(datos);
  if (guardado.cartas.length > 15) {
    guardado.cartas.length = 15;
  }
  guardado.cartaD = claveDelDia();
}

function regaloDeLaCarta(carta) {
  if (carta.reg.indexOf('com:') === 0) {
    return `${(DATOS.com[carta.reg.slice(4)] || ['una comida'])[0]} (ya está en tu mochila)`;
  } else {
    return '2,000 Mitopuntos';
  }
}

const VINCULO_POR_RESPONDER = 3;

/* La calcomanía que le respondiste, pegada en la hoja, y lo que hizo tu Mitpet con ella. */
function tuRespuesta(carta, indice) {
  const de = personajePorId(carta.calco);
  return de
    ? `<p class="carta-calco">${laCalcomania(de.id, 72)}<span>${escapa(carta.de)} guardó tu calcomanía de ${escapa(de.nombre)} y la enseña a todo el mundo.</span></p>`
    : `<p class="carta-calco"><button type="button" class="btn chico azul" data-responde="${indice}">Responder con una calcomanía</button></p>`;
}

/** Pone a trabajar los botones de responder de la caja de cartas. */
export function atiendeLasCartas() {
  todos('.cartas237 [data-responde]').forEach(boton => {
    boton.addEventListener('click', () => {
      const carta = vida().cartas[boton.dataset.responde];
      const hoja = hojaDeCalcomanias(({ id }) => {
        const mitpet = partida.pets.find(({ name }) => name === carta.de);
        const avisos = [];
        carta.calco = id;
        if (mitpet) sumaVinculo(mitpet, VINCULO_POR_RESPONDER, avisos);
        guardaLaPartida();
        hoja.outerHTML = tuRespuesta(carta);
        muestraLosAvisos();
      });
      boton.parentNode.replaceWith(hoja);
    });
  });
}

/* Cada personalidad tiene su papel de carta. */
const CON_PAPEL = ['juguetona', 'dormilona', 'glotona', 'valiente', 'timida', 'curiosa'];
const papelDe = carta => (CON_PAPEL.includes(carta.per) ? ` en-papel papel-${carta.per}` : '');

export function cajaDeCartas() {
  const suVida = vida();
  if (!suVida.cartas.length) {
    return `<div class="caja cartas237"><h2>${signo('pluma')} Cartas de tus Mitpets</h2><div class="in sin-cartas"><img src="img/cartas/sobre.webp" width="120" height="92" alt="" loading="lazy" decoding="async"><p class="nota">Cuando vuelvas después de un día o más, uno de tus Mitpets te dejará una carta.</p></div></div>`;
  }
  return `<div class="caja cartas237"><h2>${signo('pluma')} Cartas de tus Mitpets</h2><div class="in">${suVida.cartas.map((carta, indice) => `<details${indice ? '' : ' open'}><summary><span><b>${escapa(carta.de)}</b> · ${MITOPIA_VOZ.dia(carta.d)}</span></summary><p class="carta237${papelDe(carta)}">${escapa(carta.txt)}<br><small>Regalo: ${escapa(regaloDeLaCarta(carta))}</small></p>${tuRespuesta(carta, indice)}</details>`).join('')}</div></div>`;
}

function ensenaLaCarta() {
  const guardado = partida.clasico.m237;
  if (!guardado || !guardado.cartas.length || !guardado.cartas[0].nueva || consulta.get('aviso')) {
    return;
  }
  const [carta] = guardado.cartas;
  if (!pideLaPalabra()) return;
  avisaYEspera({
    dibujo: '<img src="img/cartas/sobre.webp" width="56" height="43" alt="">',
    titulo: `Carta de ${carta.de}`,
    texto: 'Te escribió mientras no estabas.',
    boton: 'Leer la carta',
    alTocar: () => abreLaCarta(carta),
  });
}

function abreLaCarta(carta) {
  carta.nueva = 0;
  guardaLaPartida();
  ventana({
    titulo: '¡Tienes una carta!',
    icono: `<span class="con-sobre"><img src="img/especies/medianos/${escapa(especieDeHoy(carta.sp))}.webp" width="145" height="160" alt=""><img class="su-sobre" src="img/cartas/sobre.webp" width="74" height="57" alt=""></span>`,
    nombre: `De ${carta.de}`,
    texto: `${carta.txt} Regalo: ${regaloDeLaCarta(carta)}.`,
    botones: [
      {
        txt: 'Responderle',
        cls: 'azul',
        href: 'criatura.html',
      },
      {
        txt: '¡Qué bonito!',
        cls: 'verde-b',
      },
    ],
  });
}

export function ensenaLaCartaDeHoy() {
  ensenaLaCarta();
}

export function saludaConUnaCarta() {
  const suVida = vida();
  const gap = Date.now() - (partida.last || Date.now());
  if (gap >= HORA * 18 && suVida.cartaD !== claveDelDia() && partida.pets.length) {
    escribeUnaCarta(suVida, gap);
  }
}
