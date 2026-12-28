/* El retrato de familia: todos tus Mitpets juntos en una foto con marco y placa, para guardarla o compartirla. */
import { nombreDeCuenta } from '../cuenta/sesion.js';
import ESTUDIOS from '../datos/estudios-de-foto.json' with { type: 'json' };
import { pideDibujo, svgADireccion } from '../mitpet/dibujante.js';
import { crecimiento, numeroUnico } from '../mitpet/retrato.js';
import { avisoDeLaPagina } from '../nucleo/avisos.js';
import { busca, escapa, signo, todos } from '../nucleo/dom.js';
import { cuerpo } from '../nucleo/pagina.js';
import { claveDelDia, fechaEnFrase } from '../nucleo/tiempo.js';
import { traeImagen } from '../paginas/foto-toma.js';
import { mitpetActivo, partida } from '../partida/partida.js';

/* Las medidas del marco (herramientas/viajeros/dibujos/cuadros.py): la foto se ve en la ventana y la dedicatoria va en la placa. */
const CUADRO = { ancho: 1600, alto: 1100 };
const VENTANA = { x: 100, y: 100, ancho: 1400, alto: 800 };
const PLACA = { centro: 800, titulo: 976, renglon: 1026, ancho: 690 };

const FONDO_DE_ENTRADA = 'estudio-bosque';

/* Un lugar de cada tierra, con piso donde pararse y sin letreros: [dibujo en img/interiores, nombre]. */
const PASEOS = [
  ['int-isla-globo', 'Estación del globo'],
  ['int-aurora-grutas-de-hielo', 'Grutas de hielo'],
  ['int-caldera-observatorio-de-cristales', 'Observatorio de cristales'],
  ['int-cempasuchil-observatorio-de-la-luna', 'Observatorio de la Luna'],
  ['int-coralina-acuario-de-perlas', 'Acuario de perlas'],
  ['int-draco-puerto-de-dirigibles', 'Puerto de dirigibles'],
  ['int-dulce-montana-de-gomitas', 'Montaña de gomitas'],
  ['int-heroes-palacio-de-los-heroes', 'Palacio de los Héroes'],
  ['int-oasis-caravana-errante', 'Caravana errante'],
];
const esDePaseo = cual => PASEOS.some(([dibujo]) => dibujo === cual);

const MARCOS = [
  { id: 'madera', nombre: 'Madera tallada', pared: ['#fff6e3', '#ecd2a6'], tinta: '#4a2f16' },
  { id: 'noche', nombre: 'Noche estrellada', pared: ['#aab6ee', '#5a66b0'], tinta: '#4a2f16' },
  { id: 'liston', nombre: 'Listón rosa', pared: ['#fff5fa', '#f9cfe0'], tinta: '#7a2350' },
];

/* Cada gesto de la foto: lo que hace cada Mitpet según su lugar en ella. */
const GESTOS = [
  { id: 'feliz', nombre: 'Contentos', caras: ['happy'], poses: ['stand'] },
  { id: 'saludo', nombre: 'Saludando', caras: ['happy', 'proud'], poses: ['wave'] },
  {
    id: 'libre',
    nombre: 'Cada quien a su modo',
    caras: ['love', 'naughty', 'proud', 'surprised', 'happy'],
    poses: ['stand', 'jump', 'wave', 'stand', 'wave'],
  },
];

/* Dónde se para cada quien, en partes de la ventana: [centro x, pies, ancho, alto]. De atrás hacia adelante, y al frente y al
   centro va el que te acompaña. */
const LUGARES = {
  1: [[0.5, 0.94, 0.56, 0.82]],
  2: [
    [0.7, 0.94, 0.4, 0.74],
    [0.3, 0.94, 0.4, 0.74],
  ],
  3: [
    [0.18, 0.87, 0.32, 0.64],
    [0.82, 0.87, 0.32, 0.64],
    [0.5, 0.95, 0.34, 0.68],
  ],
  4: [
    [0.135, 0.87, 0.25, 0.58],
    [0.865, 0.87, 0.25, 0.58],
    [0.625, 0.95, 0.25, 0.58],
    [0.375, 0.95, 0.25, 0.58],
  ],
  5: [
    [0.33, 0.7, 0.29, 0.54],
    [0.67, 0.7, 0.29, 0.54],
    [0.145, 0.95, 0.27, 0.5],
    [0.855, 0.95, 0.27, 0.5],
    [0.5, 0.96, 0.28, 0.5],
  ],
};

const enElSuelo = (uno, otro) => uno.lugar[0] - otro.lugar[0];

/* Los más grandes quedan atrás y el que te acompaña, al frente. */
function acomodaALaFamilia() {
  const elMio = mitpetActivo();
  const losDemas = partida.pets
    .filter(mitpet => mitpet !== elMio)
    .sort((uno, otro) => crecimiento(otro) - crecimiento(uno));
  const familia = losDemas.concat(elMio);
  const lugares = LUGARES[familia.length];
  return familia.slice(0, lugares.length).map((mitpet, indice) => ({ mitpet, lugar: lugares[indice] }));
}

const deTalla = mitpet => (crecimiento(mitpet) < 60 ? 0.74 : crecimiento(mitpet) < 200 ? 0.88 : 1);

/* El dibujo de un Mitpet y el recuadro que de verdad ocupa: con él todos pisan el mismo suelo, sea cual sea su especie. */
async function posa({ mitpet, lugar }, indice, gesto) {
  const quien = { ...mitpet, growth: crecimiento(mitpet), uid20: numeroUnico(mitpet) };
  const svg = await pideDibujo({
    tipo: 'criatura',
    pet: JSON.parse(JSON.stringify(quien)),
    o: { expr: gesto.caras[indice % gesto.caras.length], pose: gesto.poses[indice % gesto.poses.length] },
  });
  const imagen =
    (svg && (await traeImagen(svgADireccion(svg)))) || (await traeImagen(`img/especies/${mitpet.species}.webp`));
  return { mitpet, lugar, imagen, caja: imagen && loQueOcupa(imagen) };
}

function loQueOcupa(imagen) {
  const lado = 160;
  const todo = { x: 0, y: 0, ancho: 1, alto: 1 };
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = lado;
  const pincel = lienzo.getContext('2d', { willReadFrequently: true });
  let puntos;
  try {
    pincel.drawImage(imagen, 0, 0, lado, lado);
    puntos = pincel.getImageData(0, 0, lado, lado).data;
  } catch (error) {
    return todo;
  }
  let [izquierda, arriba, derecha, abajo] = [lado, lado, -1, -1];
  for (let punto = 0; punto < lado * lado; punto++) {
    if (puntos[punto * 4 + 3] > 90) {
      const x = punto % lado;
      const y = (punto - x) / lado;
      izquierda = Math.min(izquierda, x);
      derecha = Math.max(derecha, x);
      arriba = Math.min(arriba, y);
      abajo = Math.max(abajo, y);
    }
  }
  return derecha < 0
    ? todo
    : {
        x: izquierda / lado,
        y: arriba / lado,
        ancho: (derecha - izquierda + 1) / lado,
        alto: (abajo - arriba + 1) / lado,
      };
}

function dibujaAUno(pincel, { mitpet, lugar, imagen, caja }) {
  const [centro, pies, ancho, alto] = lugar;
  const lado = Math.min((ancho * VENTANA.ancho) / caja.ancho, (alto * VENTANA.alto) / caja.alto) * deTalla(mitpet);
  const x = VENTANA.x + centro * VENTANA.ancho;
  const y = VENTANA.y + pies * VENTANA.alto;
  const mitad = (caja.ancho * lado) / 2;
  const sombra = pincel.createRadialGradient(0, 0, 0, 0, 0, 1);
  sombra.addColorStop(0, '#1a0f0a70');
  sombra.addColorStop(1, '#1a0f0a00');
  pincel.save();
  pincel.translate(x, y - lado * 0.012);
  pincel.scale(mitad * 1.02, lado * 0.055);
  pincel.fillStyle = sombra;
  pincel.fillRect(-1, -1, 2, 2);
  pincel.restore();
  pincel.drawImage(imagen, x - mitad - caja.x * lado, y - (caja.y + caja.alto) * lado, lado, lado);
}

/* Los lugares de paseo están llenos de detalles: van un poco fuera de foco, como en una foto, para que luzca tu familia. */
function fueraDeFoco(fondo) {
  const lienzo = document.createElement('canvas');
  lienzo.width = 480;
  lienzo.height = Math.round((480 * fondo.naturalHeight) / fondo.naturalWidth);
  const pincel = lienzo.getContext('2d');
  pincel.imageSmoothingQuality = 'high';
  pincel.drawImage(fondo, 0, 0, lienzo.width, lienzo.height);
  return lienzo;
}

function dibujaElFondo(pincel, fondo, conDesenfoque) {
  const escala = Math.max(VENTANA.ancho / fondo.naturalWidth, VENTANA.alto / fondo.naturalHeight);
  const [ancho, alto] = [fondo.naturalWidth * escala, fondo.naturalHeight * escala];
  const x = VENTANA.x + (VENTANA.ancho - ancho) / 2;
  const y = VENTANA.y + (VENTANA.alto - alto) / 2;
  pincel.imageSmoothingQuality = 'high';
  pincel.drawImage(conDesenfoque ? fueraDeFoco(fondo) : fondo, x, y, ancho, alto);
}

function escribe(pincel, texto, altura, letra, color) {
  let tamano = letra;
  do {
    pincel.font = `600 ${tamano}px Fredoka, system-ui, sans-serif`;
    tamano -= 2;
  } while (tamano > 14 && pincel.measureText(texto).width > PLACA.ancho);
  pincel.fillStyle = color;
  pincel.fillText(texto, PLACA.centro, altura);
}

/* «Nube, Pico y Luna»; delante de una i, la y se vuelve e. */
export function enLista(nombres) {
  const ultimo = nombres[nombres.length - 1];
  const une = /^h?[iíÍ](?![aeouáéó])/i.test(ultimo) ? ' e ' : ' y ';
  return nombres.length < 2 ? nombres.join('') : nombres.slice(0, -1).join(', ') + une + ultimo;
}

const losNombres = familia => enLista([...familia].sort(enElSuelo).map(({ mitpet }) => mitpet.name));

function dibujaElCuadro(lienzo, { marco, dibujoDelMarco, fondo, deLejos, familia }) {
  const pincel = lienzo.getContext('2d');
  const pared = pincel.createRadialGradient(800, 420, 100, 800, 550, 1100);
  marco.pared.forEach((color, indice) => pared.addColorStop(indice, color));
  pincel.fillStyle = pared;
  pincel.fillRect(0, 0, CUADRO.ancho, CUADRO.alto);
  pincel.save();
  pincel.beginPath();
  pincel.rect(VENTANA.x, VENTANA.y, VENTANA.ancho, VENTANA.alto);
  pincel.clip();
  if (fondo) {
    dibujaElFondo(pincel, fondo, deLejos);
  }
  familia.filter(uno => uno.imagen).forEach(uno => dibujaAUno(pincel, uno));
  pincel.restore();
  if (dibujoDelMarco) {
    pincel.drawImage(dibujoDelMarco, 0, 0, CUADRO.ancho, CUADRO.alto);
  }
  pincel.textAlign = 'center';
  escribe(pincel, `La familia de ${nombreDeCuenta}`, PLACA.titulo, 46, marco.tinta);
  escribe(pincel, `${losNombres(familia)} · ${fechaEnFrase(claveDelDia())}`, PLACA.renglon, 28, marco.tinta);
}

const opciones = (pares, elegida) =>
  pares
    .map(([valor, dice]) => `<option value="${valor}"${valor === elegida ? ' selected' : ''}>${escapa(dice)}</option>`)
    .join('');

function losControles() {
  const marcos = MARCOS.map(
    ({ id, nombre }, indice) =>
      `<label title="${nombre}"><input type="radio" name="marco" value="${id}"${indice ? '' : ' checked'}><span><img src="img/foto/familia-${id}.svg" alt="${nombre}" width="96" height="66" decoding="async"></span></label>`,
  ).join('');
  return `<form class="fila centro rf-form"><label>Fondo <select name="fondo"><optgroup label="El estudio">${opciones(ESTUDIOS, FONDO_DE_ENTRADA)}</optgroup><optgroup label="De paseo">${opciones(PASEOS)}</optgroup></select></label><label>Gesto <select name="gesto">${opciones(GESTOS.map(({ id, nombre }) => [id, nombre]))}</select></label><fieldset class="rf-marcos"><legend>Marco</legend>${marcos}</fieldset></form>`;
}

const dibujoDelFondo = cual => (esDePaseo(cual) ? `img/interiores/${cual}-1920.webp` : `img/foto/${cual}.webp`);

function descarga(archivo) {
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = archivo.name;
  cuerpo.appendChild(enlace);
  enlace.click();
  enlace.remove();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 4000);
  avisoDeLaPagina('Tu retrato de familia ya está guardado.');
}

function comoArchivo(lienzo) {
  return new Promise((listo, falla) => {
    lienzo.toBlob(
      imagen => (imagen ? listo(new File([imagen], 'retrato-de-familia.png', { type: 'image/png' })) : falla()),
      'image/png',
    );
  });
}

const sePuedeCompartir = () => {
  try {
    return navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] });
  } catch (error) {
    return false;
  }
};

function abreElEstudio(seccion) {
  busca('.rf-invita', seccion).outerHTML =
    `<div class="rf-estudio"><canvas width="${CUADRO.ancho}" height="${CUADRO.alto}" role="img" aria-label="Tu retrato de familia"></canvas>${losControles()}<p class="centro rf-botones"><button type="button" class="verde-b rf-guarda">${signo('cuadro')} Guardar el retrato</button>${sePuedeCompartir() ? ' <button type="button" class="rf-comparte">Compartir</button>' : ''}</p></div>`;
  const lienzo = busca('canvas', seccion);
  const formulario = busca('form', seccion);
  const botones = todos('.rf-botones button', seccion);
  let vuelta = 0;
  async function pinta() {
    const esta = ++vuelta;
    const elegido = nombre => formulario.elements[nombre].value;
    const marco = MARCOS.find(uno => uno.id === elegido('marco'));
    const gesto = GESTOS.find(uno => uno.id === elegido('gesto'));
    seccion.classList.add('revela');
    botones.forEach(boton => (boton.disabled = true));
    const [dibujoDelMarco, fondo, familia] = await Promise.all([
      traeImagen(`img/foto/familia-${marco.id}.svg`),
      traeImagen(dibujoDelFondo(elegido('fondo'))),
      Promise.all(acomodaALaFamilia().map((uno, indice) => posa(uno, indice, gesto))),
      document.fonts ? document.fonts.load('600 46px Fredoka').catch(() => {}) : null,
    ]);
    if (esta === vuelta) {
      dibujaElCuadro(lienzo, { marco, dibujoDelMarco, fondo, deLejos: esDePaseo(elegido('fondo')), familia });
      lienzo.setAttribute('aria-label', `Retrato de familia: ${losNombres(familia)}`);
      seccion.classList.remove('revela');
      botones.forEach(boton => (boton.disabled = false));
    }
  }
  const conElArchivo = hace => () =>
    comoArchivo(lienzo)
      .then(hace)
      .catch(error => {
        if (!error || error.name !== 'AbortError') {
          avisoDeLaPagina('Este navegador no dejó guardar el retrato. Prueba con otro.', true);
        }
      });
  formulario.addEventListener('change', pinta);
  busca('.rf-guarda', seccion).addEventListener('click', conElArchivo(descarga));
  const comparte = busca('.rf-comparte', seccion);
  if (comparte) {
    comparte.addEventListener(
      'click',
      conElArchivo(archivo => navigator.share({ files: [archivo], title: 'Mi familia en Mitopía' })),
    );
  }
  pinta();
}

/* La sección va al final de Mis Mitpets; el retrato se dibuja solo cuando lo pides. */
export function ponElRetratoDeFamilia() {
  const criaturasDyn = busca('#criaturas-dyn');
  if (!criaturasDyn || !partida || !partida.pets.length) {
    return;
  }
  const cuantos = partida.pets.length;
  criaturasDyn.insertAdjacentHTML(
    'beforeend',
    `<section class="rf" id="retrato-de-familia" aria-labelledby="rf-titulo"><h2 id="rf-titulo">Retrato de familia</h2><p>${cuantos > 1 ? `Tus ${cuantos} Mitpets, juntos en una foto con marco y placa.` : 'Tu Mitpet en una foto con marco y placa. Cuando adoptes otro, también saldrá aquí.'}</p><button type="button" class="rf-invita"><img src="img/foto/familia-madera.svg" width="320" height="220" alt="" loading="lazy" decoding="async"><span class="btn verde-b">Hacer el retrato</span></button></section>`,
  );
  const seccion = busca('#retrato-de-familia');
  busca('.rf-invita', seccion).addEventListener('click', () => abreElEstudio(seccion));
  if (location.hash === '#retrato-de-familia') {
    abreElEstudio(seccion);
    seccion.scrollIntoView();
  }
}
