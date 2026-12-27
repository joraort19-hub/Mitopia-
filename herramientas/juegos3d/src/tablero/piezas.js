// Mitopía · las piezas del Gran Tablero: el tablero ilustrado, la ficha flotante de cada casilla, los puentes,
// el dado, el cofre, el pedestal de cada jugador y el brillo de las casillas que se pisan.
//
// Presupuesto de dibujo: lo que se repite va por lote (una llamada por tipo de ficha, no una por casilla), los
// doce tubos de puentes y arcoíris son una sola malla, el dado lleva sus seis caras en una textura y el brillo
// sale de una reserva de pocos discos que solo se dibujan mientras están encendidos.
import { THREE } from '../nucleo.js';
import { brillante, degradado, malla, texCanvas, texImagen, toon } from '../kit.js';
import { comparte } from '../motor/recursos.js';
import { CARAS_DEL_DADO } from './reglas.js';
import { TIPOS_DE_CASILLA } from './trazado.js';

/** Lado del tablero en el mundo. */
export const LADO = 40;
/** Altura a la que queda la ilustración: sobre ella se paran las fichas y cae la sombra. */
export const SUPERFICIE = 0.12;

const RUTA_DE_LA_ILUSTRACION = '../img/tablero/gran-tablero-3d.webp';
const RUTA_DEL_COFRE = { cerrado: '../img/premios/cofre-cerrado-2x.webp', abierto: '../img/premios/cofre-abierto-2x.webp' };
const FUENTE = 'Fredoka, sans-serif';
const BLANCO = '#ffffff';
const VUELTA = Math.PI * 2;

// ---------------------------------------------------------------- lo que se carga una sola vez

const _imagenes = new Map();

/** Una imagen del sitio como textura que vive toda la sesión: «Jugar otra vez» no la vuelve a pedir. */
async function imagenDeSesion(ruta, nitidez = 4) {
  if (_imagenes.has(ruta)) return _imagenes.get(ruta);
  const textura = await texImagen(ruta);
  if (!textura) return null;
  textura.anisotropy = nitidez;
  _imagenes.set(ruta, comparte(textura));
  return textura;
}

/**
 * Carga lo que el tablero necesita antes de armarse. La ilustración es indispensable; sin las imágenes del cofre
 * el juego sigue, solo que sin cofre sobre la meta.
 * @returns {Promise<{ ilustracion: THREE.Texture, cofre: { cerrado: THREE.Texture, abierto: THREE.Texture } | null }>}
 */
export async function cargaArte() {
  const letra = document.fonts ? document.fonts.load('700 64px Fredoka').catch(() => null) : null;   // las fichas se pintan con ella
  const [ilustracion, cerrado, abierto] = await Promise.all([
    imagenDeSesion(RUTA_DE_LA_ILUSTRACION, 8), imagenDeSesion(RUTA_DEL_COFRE.cerrado), imagenDeSesion(RUTA_DEL_COFRE.abierto), letra,
  ]);
  if (!ilustracion) throw new Error('No se pudo cargar la ilustración del tablero');
  return { ilustracion, cofre: cerrado && abierto ? { cerrado, abierto } : null };
}

// ---------------------------------------------------------------- el tablero

const CANTO = { color: '#2f7f9e', alto: 1.2, vuelo: 0.6 };
const MARCO = { color: '#f6e7c8', alto: 0.12, vuelo: 0.9 };
const FUERZA_DE_LA_SOMBRA = 0.22;

/** La ilustración de JROV acostada, con su canto y su marco. La sombra cae en una hoja aparte, justo encima. */
export function creaTablero(ilustracion) {
  const hoja = new THREE.PlaneGeometry(LADO, LADO);
  const dibujo = new THREE.Mesh(hoja, new THREE.MeshBasicMaterial({ map: ilustracion }));
  const sombra = new THREE.Mesh(hoja, new THREE.ShadowMaterial({ opacity: FUERZA_DE_LA_SOMBRA }));
  sombra.receiveShadow = true;
  for (const [capa, altura] of [[dibujo, SUPERFICIE], [sombra, SUPERFICIE + 0.01]]) {
    capa.rotation.x = -Math.PI / 2;
    capa.position.y = altura;
  }
  const tablero = new THREE.Group();
  tablero.add(
    dibujo, sombra,
    malla('caja', toon(CANTO.color), [0, -CANTO.alto / 2 + 0.1, 0], [LADO + CANTO.vuelo, CANTO.alto, LADO + CANTO.vuelo]),
    malla('caja', toon(MARCO.color), [0, MARCO.alto / 2 - 0.01, 0], [LADO + MARCO.vuelo, MARCO.alto, LADO + MARCO.vuelo]),
  );
  return tablero;
}

// ---------------------------------------------------------------- la ficha flotante de cada casilla

const LIENZO_DE_FICHA = 128, CENTRO_DE_FICHA = LIENZO_DE_FICHA / 2, RADIO_DEL_COLOR = 52;
const DIAMETRO_DE_FICHA = 0.78;

/** Lo que lleva pintado cada ficha, sobre su disco de color. Las que no están aquí llevan su símbolo escrito. */
const DIBUJO_DE_FICHA = {
  mas: (g) => escribe(g, '+M', 44, 68),
  menos: (g) => escribe(g, '−M', 44, 68),
  regalo(g, color) {
    g.fillRect(36, 56, 56, 40);
    g.fillRect(32, 46, 64, 12);
    g.fillStyle = color;
    g.fillRect(60, 46, 8, 50);
    g.fillStyle = BLANCO;
    g.beginPath(); g.ellipse(52, 40, 11, 7, 0.5, 0, VUELTA); g.ellipse(76, 40, 11, 7, -0.5, 0, VUELTA); g.fill();
  },
  objeto(g, color) {
    g.beginPath(); g.moveTo(64, 26); g.lineTo(94, 56); g.lineTo(64, 102); g.lineTo(34, 56); g.closePath(); g.fill();
    g.fillStyle = color;
    g.fillRect(40, 54, 48, 4);
  },
  ruleta(g, color) {
    const GAJOS = 8;
    for (let i = 0; i < GAJOS; i++) {
      g.fillStyle = i % 2 ? BLANCO : '#ffe066';
      g.beginPath(); g.moveTo(CENTRO_DE_FICHA, CENTRO_DE_FICHA); g.arc(CENTRO_DE_FICHA, CENTRO_DE_FICHA, 36, (i / GAJOS) * VUELTA, ((i + 1) / GAJOS) * VUELTA); g.fill();
    }
    g.fillStyle = color;
    g.beginPath(); g.arc(CENTRO_DE_FICHA, CENTRO_DE_FICHA, 8, 0, VUELTA); g.fill();
  },
  tormenta(g) {
    g.beginPath(); g.arc(50, 58, 16, 0, VUELTA); g.arc(72, 52, 20, 0, VUELTA); g.arc(88, 64, 13, 0, VUELTA); g.fill();
    g.fillStyle = '#ffd23f';
    g.beginPath();
    for (const [i, [x, y]] of [[66, 72], [54, 96], [66, 92], [60, 110], [80, 82], [68, 84], [76, 72]].entries()) { if (i) g.lineTo(x, y); else g.moveTo(x, y); }
    g.fill();
  },
  duelo(g, color) {
    for (const [x, y] of [[46, 50], [80, 78]]) {
      g.fillStyle = BLANCO;
      g.beginPath(); g.roundRect(x - 17, y - 17, 34, 34, 8); g.fill();
      g.fillStyle = color;
      g.beginPath(); g.arc(x, y, 5, 0, VUELTA); g.fill();
    }
  },
};

function escribe(g, texto, tamano, y) {
  g.font = '700 ' + tamano + 'px ' + FUENTE;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(texto, CENTRO_DE_FICHA, y);
}

function texturaDeFicha(tipo) {
  const { color, simbolo } = TIPOS_DE_CASILLA[tipo];
  return texCanvas(LIENZO_DE_FICHA, LIENZO_DE_FICHA, (g) => {
    g.fillStyle = BLANCO;
    g.fillRect(0, 0, LIENZO_DE_FICHA, LIENZO_DE_FICHA);   // el aro blanco: la ficha es un círculo y lo llena entero
    g.fillStyle = color;
    g.beginPath(); g.arc(CENTRO_DE_FICHA, CENTRO_DE_FICHA, RADIO_DEL_COLOR, 0, VUELTA); g.fill();
    g.fillStyle = BLANCO;
    if (DIBUJO_DE_FICHA[tipo]) DIBUJO_DE_FICHA[tipo](g, color); else escribe(g, simbolo, 64, 70);
  });
}

let _circulo = null;
const _materialDeFicha = new Map();

/** Un material por tipo de casilla, para toda la sesión: las fichas del mismo tipo se dibujan en una llamada. */
function materialDeFicha(tipo) {
  if (!_materialDeFicha.has(tipo)) {
    _materialDeFicha.set(tipo, comparte(new THREE.MeshBasicMaterial({ map: comparte(texturaDeFicha(tipo)) })));
  }
  return _materialDeFicha.get(tipo);
}

/**
 * La ficha que flota sobre una casilla y dice de qué tipo es. Es un círculo liso: quien la usa la pone de cara
 * a la cámara en cada cuadro (`ficha.quaternion.copy(m.vista.quaternion)`).
 */
export function fichaDeCasilla(tipo) {
  if (!_circulo) _circulo = comparte(new THREE.CircleGeometry(0.5, 28));
  return malla(_circulo, materialDeFicha(tipo), [0, 0, 0], DIAMETRO_DE_FICHA, false);
}

// ---------------------------------------------------------------- puentes: atajos, resbalones y el arcoíris

const COLOR_DE_ATAJO = '#2fbf71', COLOR_DE_RESBALON = '#f06595';
const COLORES_DEL_ARCOIRIS = ['#ff6b6b', '#ff9f1c', '#ffd23f', '#7ee08a', '#4dabf7', '#b197fc'];
const ARCO = { alto: 4.4, haciaElCentro: 0.4, grosor: 0.13, tramos: 24, lados: 6, pie: 0.6, flecha: [0.32, 0.6, 0.32], dondeLaFlecha: 0.95 };
const ARCOIRIS = { alto: 7, grosor: 0.07, separacion: 0.12, tramos: 32, lados: 5, pie: 0.5 };
const _arriba = new THREE.Vector3(0, 1, 0);

/** Curva de un puente entre dos casillas: sube en arco y se carga un poco hacia el centro del tablero. */
function arcoEntre(desde, hasta, { alto, haciaElCentro = 0, pie }) {
  const cima = desde.clone().add(hasta).multiplyScalar(0.5).multiplyScalar(1 - haciaElCentro).setY(alto);
  return new THREE.QuadraticBezierCurve3(desde.clone().setY(pie), cima, hasta.clone().setY(pie));
}

/** Varios tubos en una sola geometría, cada uno de su color: una llamada de dibujo para todos. */
function tubosFundidos(tubos) {
  const posiciones = [], normales = [], colores = [], indices = [];
  const tinte = new THREE.Color();
  for (const { curva, grosor, tramos, lados, color } of tubos) {
    const tubo = new THREE.TubeGeometry(curva, tramos, grosor, lados);
    const primero = posiciones.length / 3, vertices = tubo.attributes.position.count;
    tinte.set(color);
    for (const coordenada of tubo.attributes.position.array) posiciones.push(coordenada);
    for (const coordenada of tubo.attributes.normal.array) normales.push(coordenada);
    for (let i = 0; i < vertices; i++) colores.push(tinte.r, tinte.g, tinte.b);
    for (const indice of tubo.index.array) indices.push(primero + indice);
    tubo.dispose();
  }
  const geometria = new THREE.BufferGeometry();
  geometria.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  geometria.setAttribute('normal', new THREE.Float32BufferAttribute(normales, 3));
  geometria.setAttribute('color', new THREE.Float32BufferAttribute(colores, 3));
  geometria.setIndex(indices);
  return geometria;
}

/**
 * Los puentes del tablero: un arco verde por atajo, uno rosa por resbalón (con su punta de flecha) y el arcoíris.
 * @param {THREE.Vector3[]} lugares el centro de cada casilla
 * @param {{ saltos: object, arcoiris: number[] }} trazado ver trazado.js
 */
export function creaPuentes(lugares, { saltos, arcoiris }) {
  const puentes = new THREE.Group(), tubos = [];
  for (const [desde, { a }] of Object.entries(saltos)) {
    const color = a > +desde ? COLOR_DE_ATAJO : COLOR_DE_RESBALON;
    const curva = arcoEntre(lugares[+desde], lugares[a], ARCO);
    tubos.push({ curva, color, ...ARCO });
    const punta = malla('cono', toon(color), [0, 0, 0], ARCO.flecha);
    punta.position.copy(curva.getPoint(ARCO.dondeLaFlecha));
    punta.quaternion.setFromUnitVectors(_arriba, curva.getTangent(ARCO.dondeLaFlecha));
    puentes.add(punta);
  }
  const [pieUno, pieDos] = arcoiris.map((casilla) => lugares[casilla]);
  COLORES_DEL_ARCOIRIS.forEach((color, franja) => {
    const curva = arcoEntre(pieUno, pieDos, { ...ARCOIRIS, alto: ARCOIRIS.alto - franja * ARCOIRIS.separacion });
    const aUnLado = (franja - (COLORES_DEL_ARCOIRIS.length - 1) / 2) * ARCOIRIS.separacion;
    for (const punto of [curva.v0, curva.v1, curva.v2]) punto.x += aUnLado;
    tubos.push({ curva, color, ...ARCOIRIS });
  });
  puentes.add(new THREE.Mesh(tubosFundidos(tubos), new THREE.MeshBasicMaterial({ vertexColors: true })));
  return puentes;
}

// ---------------------------------------------------------------- el dado

const LADO_DEL_DADO = 1.1, CARA_EN_PIXELES = 128;
/** Qué número lleva cada cara de la caja, en el orden en que three las arma: +x, −x, +y, −y, +z, −z. Las opuestas suman 7. */
const NUMERO_DE_CADA_CARA = [1, 6, 2, 5, 3, 4];
const CARAS_POR_FILA = 3;
/** Cómo hay que girar el dado para que cada número quede arriba. */
const GIRO_QUE_MUESTRA = {
  1: new THREE.Euler(0, 0, Math.PI / 2), 6: new THREE.Euler(0, 0, -Math.PI / 2), 2: new THREE.Euler(0, 0, 0),
  5: new THREE.Euler(Math.PI, 0, 0), 3: new THREE.Euler(-Math.PI / 2, 0, 0), 4: new THREE.Euler(Math.PI / 2, 0, 0),
};
const PUNTOS = {
  1: [[64, 64]], 2: [[36, 36], [92, 92]], 3: [[34, 34], [64, 64], [94, 94]], 4: [[36, 36], [92, 36], [36, 92], [92, 92]],
  5: [[34, 34], [94, 34], [64, 64], [34, 94], [94, 94]], 6: [[36, 30], [92, 30], [36, 64], [92, 64], [36, 98], [92, 98]],
};
let _piezasDelDado = null;

function pintaCaraDelDado(g, numero, x, y) {
  g.fillStyle = BLANCO;
  g.fillRect(x, y, CARA_EN_PIXELES, CARA_EN_PIXELES);
  g.strokeStyle = '#ffd6ec';
  g.lineWidth = 10;
  g.strokeRect(x + 5, y + 5, CARA_EN_PIXELES - 10, CARA_EN_PIXELES - 10);
  g.fillStyle = numero === 1 ? '#ff6fa5' : '#7a4fd8';
  for (const [px, py] of PUNTOS[numero]) { g.beginPath(); g.arc(x + px, y + py, numero === 1 ? 16 : 11, 0, VUELTA); g.fill(); }
}

/** La caja del dado con sus seis caras en una sola textura: se dibuja en una llamada y no en seis. */
function piezasDelDado() {
  if (_piezasDelDado) return _piezasDelDado;
  const filas = CARAS_DEL_DADO / CARAS_POR_FILA;
  const caras = texCanvas(CARA_EN_PIXELES * CARAS_POR_FILA, CARA_EN_PIXELES * filas, (g) => {
    NUMERO_DE_CADA_CARA.forEach((numero, cara) => pintaCaraDelDado(g, numero, (cara % CARAS_POR_FILA) * CARA_EN_PIXELES, Math.floor(cara / CARAS_POR_FILA) * CARA_EN_PIXELES));
  });
  const caja = new THREE.BoxGeometry(LADO_DEL_DADO, LADO_DEL_DADO, LADO_DEL_DADO);
  const uv = caja.attributes.uv, VERTICES_POR_CARA = 4;
  for (let i = 0; i < uv.count; i++) {
    const cara = Math.floor(i / VERTICES_POR_CARA), columna = cara % CARAS_POR_FILA, fila = Math.floor(cara / CARAS_POR_FILA);
    // En la textura la fila 0 está arriba y la coordenada v crece hacia arriba.
    uv.setXY(i, (columna + uv.getX(i)) / CARAS_POR_FILA, 1 - (fila + 1 - uv.getY(i)) / filas);
  }
  const material = new THREE.MeshToonMaterial({ map: comparte(caras), gradientMap: degradado() });
  _piezasDelDado = { caja: comparte(caja), material: comparte(material) };
  return _piezasDelDado;
}

/**
 * El dado. `dado.malla` se mueve y se gira como cualquier malla; `dado.giroQueMuestra(numero)` da el giro con
 * el que ese número queda arriba.
 */
export function creaDado() {
  const { caja, material } = piezasDelDado();
  const dado = new THREE.Mesh(caja, material);
  dado.castShadow = true;
  dado.visible = false;
  return { malla: dado, giroQueMuestra: (numero) => GIRO_QUE_MUESTRA[numero] };
}

// ---------------------------------------------------------------- el cofre de la meta

const COFRE = { ancho: 2.7, proporcionCerrado: 369 / 400, proporcionAbierto: 414 / 400, pie: 0.04 };

/**
 * El cofre de JROV, de pie sobre la meta y siempre de cara a la cámara. Va dentro de un grupo, que es lo que se
 * coloca y se agranda; `cofre.userData.abre()` le cambia el dibujo por el del cofre abierto.
 */
export function creaCofre({ cerrado, abierto }) {
  const material = new THREE.SpriteMaterial({ map: cerrado, transparent: true, depthWrite: false });
  const dibujo = new THREE.Sprite(material);
  dibujo.center.set(0.5, COFRE.pie);
  dibujo.scale.set(COFRE.ancho, COFRE.ancho * COFRE.proporcionCerrado, 1);
  const cofre = new THREE.Group();
  cofre.add(dibujo);
  cofre.userData.abre = () => {
    material.map = abierto;
    material.needsUpdate = true;
    dibujo.scale.set(COFRE.ancho, COFRE.ancho * COFRE.proporcionAbierto, 1);
  };
  return cofre;
}

// ---------------------------------------------------------------- el pedestal de cada jugador

export const PEDESTAL = Object.freeze({ radio: 0.62, alto: 0.16 });

/** El disco de color sobre el que se para una criatura: dice de un vistazo de quién es la ficha. */
export function creaPedestal(color) {
  return malla('cil', toon(color), [0, PEDESTAL.alto / 2, 0], [PEDESTAL.radio, PEDESTAL.alto, PEDESTAL.radio], false);
}

// ---------------------------------------------------------------- el brillo de la casilla que se pisa

const BRILLO = { color: '#fff3b0', fuerza: 1.6, radio: 0.95, alto: 0.02, sobreLaCasilla: 0.04, seApagaEn: 0.67, aLaVez: 8 };

/**
 * Reserva de discos de luz: `enciende(lugar)` prende uno sobre una casilla y se apaga solo. Son pocos y se
 * reparten por turno; mientras están apagados no se dibujan.
 */
export function creaBrillos(escena) {
  const discos = Array.from({ length: BRILLO.aLaVez }, () => {
    const disco = malla('cil', brillante(BRILLO.color, BRILLO.fuerza, { unico: true }), [0, 0, 0], [BRILLO.radio, BRILLO.alto, BRILLO.radio], false);
    disco.material.transparent = true;
    disco.visible = false;
    escena.add(disco);
    return disco;
  });
  let siguiente = 0;
  return {
    enciende(lugar) {
      const disco = discos[siguiente];
      siguiente = (siguiente + 1) % discos.length;
      disco.position.copy(lugar);
      disco.position.y += BRILLO.sobreLaCasilla;
      disco.material.opacity = 1;
      disco.visible = true;
    },
    update(dt) {
      for (const disco of discos) {
        if (!disco.visible) continue;
        disco.material.opacity -= dt / BRILLO.seApagaEn;
        if (disco.material.opacity <= 0) disco.visible = false;
      }
    },
  };
}
