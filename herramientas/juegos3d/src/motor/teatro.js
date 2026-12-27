// Mitopía · teatro de papel: el escenario de un juego armado con recortes de ilustración.
//
// Cada pieza es una imagen con transparencia (img/teatro/<juego>/<pieza>.webp; las arma herramientas/juegos3d/teatro)
// parada en el mundo como un recorte de cartón: de frente, con su orilla de papel y una sombra de contacto.
// Todas las copias de una pieza comparten figura y material, así que se dibujan juntas (motor/lotes.js).
// Los telones (cielo, sierra) son tiras curvas y lejanas que repiten su imagen en espejo, sin costura a la vista.
// Cambiar un dibujo es cambiar su archivo: el código del juego solo conoce el nombre de la pieza.
import * as THREE from 'three/webgpu';
import { marcaParaLote } from './lotes.js';
import { comparte } from './recursos.js';
import { texturaDeMancha } from './sombras.js';

const CARPETA = '../img/teatro/';        // desde juegos3d/juego.html
const CORTE_DE_TRANSPARENCIA = 0.5;      // menos opaco que esto no se dibuja: da el filo de tijera
const ANTES_QUE_LO_TRANSPARENTE = -1;    // orden de dibujo de un telón que se desvanece: es lo más lejano
/** El blanco del papel se queda bajo el umbral del resplandor, para que la orilla no se encienda. */
const BLANCO_DE_PAPEL = 0.93;
const SOMBRA = { color: '#1d2f5c', fuerza: 0.6, ancho: 1.2, fondo: 0.5, alturaSobreElSuelo: 0.02 };
const GRADOS = Math.PI / 180;
const TRAMO_DE_TELON = 6 * GRADOS;       // cada cuánto se dobla la tira curva

const cargador = new THREE.TextureLoader();
/** dirección → promesa de su textura. Viven toda la sesión: «Jugar otra vez» no las vuelve a pedir. */
const texturas = new Map();
/** clave → material compartido por todas las copias de una pieza. */
const materiales = new Map();

/** Figura de todos los recortes: un cuadro de 1 × 1 apoyado en el suelo por el centro de su base. */
const HOJA = comparte(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0));
/** Figura de las sombras y los halos: un cuadro de 1 × 1 acostado y otro de frente, los dos centrados. */
const ACOSTADA = comparte(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
const DE_FRENTE = comparte(new THREE.PlaneGeometry(1, 1));

function carga(direccion) {
  let pendiente = texturas.get(direccion);
  if (pendiente) return pendiente;
  pendiente = new Promise((resuelve, rechaza) => {
    cargador.load(direccion, (textura) => {
      textura.colorSpace = THREE.SRGBColorSpace;
      textura.anisotropy = 4;
      resuelve(comparte(textura));
    }, undefined, () => {
      texturas.delete(direccion); // la próxima partida lo intenta de nuevo
      rechaza(new Error('Falta una pieza del teatro de papel: ' + direccion));
    });
  });
  texturas.set(direccion, pendiente);
  return pendiente;
}

function materialGuardado(clave, crea) {
  let material = materiales.get(clave);
  if (!material) materiales.set(clave, (material = comparte(crea())));
  return material;
}

/** Una pieza que se dibuja por lote y no entra en el cálculo de sombras: la suya es la mancha del suelo. */
function hoja(figura, material) {
  const pieza = new THREE.Mesh(figura, material);
  pieza.castShadow = pieza.receiveShadow = false;
  return marcaParaLote(pieza);
}

/**
 * Tira curva vista desde dentro, centrada al frente (hacia −z). La imagen ocupa `copia` radianes y se repite en
 * espejo hacia los lados; la copia del centro queda al derecho.
 */
function figuraDeTelon(radio, alto, base, arco, copia) {
  const tramos = Math.ceil(arco / TRAMO_DE_TELON);
  const posiciones = new Float32Array((tramos + 1) * 6), coordenadas = new Float32Array((tramos + 1) * 4);
  const indices = [];
  for (let i = 0; i <= tramos; i++) {
    const angulo = (i / tramos - 0.5) * arco;   // 0 = al frente; positivo = a la derecha
    const x = Math.sin(angulo) * radio, z = -Math.cos(angulo) * radio, u = 0.5 + angulo / copia;
    posiciones.set([x, base, z, x, base + alto, z], i * 6);
    coordenadas.set([u, 0, u, 1], i * 4);
    if (i < tramos) { const a = i * 2; indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const figura = new THREE.BufferGeometry();
  figura.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));
  figura.setAttribute('uv', new THREE.BufferAttribute(coordenadas, 2));
  figura.setIndex(indices);
  return figura;
}

class Teatro {
  /**
   * @param {string} juego carpeta de sus piezas
   * @param {Map<string, THREE.Texture>} piezas nombre → textura
   * @param {THREE.ColorRepresentation} [luz] color que baña a todas las piezas (la hora del día del escenario)
   */
  constructor(juego, piezas, luz = '#ffffff') {
    this.juego = juego;
    this.piezas = piezas;
    this.luz = new THREE.Color(luz).multiplyScalar(BLANCO_DE_PAPEL);
    this._clave = juego + '|' + this.luz.getHexString() + '|';
  }

  textura(nombre) {
    const textura = this.piezas.get(nombre);
    if (!textura) throw new Error('El teatro de «' + this.juego + '» no tiene la pieza «' + nombre + '»');
    return textura;
  }

  /** La textura de una pieza, lista para repetirse como suelo. */
  mosaico(nombre) {
    return this._conRepeticion(nombre, THREE.RepeatWrapping, THREE.RepeatWrapping);
  }

  _conRepeticion(nombre, aLoAncho, aLoAlto) {
    const textura = this.textura(nombre);
    if (textura.wrapS !== aLoAncho || textura.wrapT !== aLoAlto) {
      textura.wrapS = aLoAncho;
      textura.wrapT = aLoAlto;
      textura.needsUpdate = true;
    }
    return textura;
  }

  _materialDe(nombre) {
    return materialGuardado(this._clave + nombre, () => new THREE.MeshBasicMaterial({
      map: this.textura(nombre), color: this.luz, alphaTest: CORTE_DE_TRANSPARENCIA, side: THREE.DoubleSide,
    }));
  }

  /**
   * Un recorte parado en el suelo, de `alto` unidades (el ancho sale de la proporción de su dibujo).
   * Opciones: sombra (false la quita), espejo (lo voltea, para variar) y centrado (su origen queda en el centro
   * del dibujo y no en la base: para lo que flota).
   * @returns {THREE.Group} el origen del grupo es el punto de apoyo de la pieza
   */
  recorte(nombre, alto, { sombra = true, espejo = false, centrado = false } = {}) {
    const dibujo = this.textura(nombre).image;
    const ancho = alto * dibujo.width / dibujo.height;
    const grupo = new THREE.Group();
    const papel = hoja(HOJA, this._materialDe(nombre));
    papel.scale.set(espejo ? -ancho : ancho, alto, 1);
    if (centrado) papel.position.y = -alto / 2;
    grupo.add(papel);
    if (sombra) grupo.add(this._sombra(ancho));
    return grupo;
  }

  _sombra(ancho) {
    const material = materialGuardado('sombra', () => new THREE.MeshBasicMaterial({
      map: texturaDeMancha(), color: SOMBRA.color, opacity: SOMBRA.fuerza, transparent: true, depthWrite: false,
    }));
    const mancha = hoja(ACOSTADA, material);
    mancha.scale.set(ancho * SOMBRA.ancho, 1, ancho * SOMBRA.fondo);
    mancha.position.y = SOMBRA.alturaSobreElSuelo;
    return mancha;
  }

  _materialDeLuz(color, fuerza) {
    return materialGuardado('luz|' + color + '|' + fuerza, () => new THREE.MeshBasicMaterial({
      map: texturaDeMancha(), color, opacity: fuerza, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    }));
  }

  /** Halo de luz detrás de una pieza (un premio, un farol). Suma luz: es lo que recoge el resplandor. */
  halo(tamano, color, fuerza = 0.6) {
    const luz = hoja(DE_FRENTE, this._materialDeLuz(color, fuerza));
    luz.scale.set(tamano, tamano, 1);
    luz.position.z = -0.05; // apenas detrás del papel
    return luz;
  }

  /** La luz que una lámpara deja en el suelo: una mancha clara de `ancho` × `fondo` unidades. */
  luzEnElSuelo(ancho, fondo, color, fuerza = 0.35) {
    const luz = hoja(ACOSTADA, this._materialDeLuz(color, fuerza));
    luz.scale.set(ancho, 1, fondo);
    luz.position.y = SOMBRA.alturaSobreElSuelo * 2; // encima de las sombras de contacto
    return luz;
  }

  /**
   * Telón de fondo: una tira curva alrededor del escenario con la imagen de la pieza.
   * @param {object} op radio (distancia), alto, base (altura a la que empieza), arco (grados que cubre la tira;
   *   por omisión, medio círculo) y material (uno propio, en vez del liso). La imagen conserva su proporción.
   */
  telon(nombre, { radio, alto, base = 0, arco = 180, material = null }) {
    const textura = this._conRepeticion(nombre, THREE.MirroredRepeatWrapping, THREE.ClampToEdgeWrapping);
    const copia = (alto * textura.image.width / textura.image.height) / radio; // radianes que ocupa una copia
    const liso = () => new THREE.MeshBasicMaterial({ map: textura, color: this.luz, alphaTest: CORTE_DE_TRANSPARENCIA, fog: false });
    const tira = new THREE.Mesh(figuraDeTelon(radio, alto, base, arco * GRADOS, copia), material || liso());
    tira.frustumCulled = false; // rodea a la cámara: siempre hay un trozo a la vista
    // Un telón con transparencia se dibuja antes que los halos y las chispas: si no, los taparía al pintarse.
    if (tira.material.transparent) tira.renderOrder = ANTES_QUE_LO_TRANSPARENTE;
    return tira;
  }
}

/**
 * Carga las piezas de un juego y devuelve su teatro. Si falta alguna, falla diciendo cuál.
 * @param {string} juego carpeta dentro de img/teatro
 * @param {string[]} nombres piezas que usa el juego (sin extensión)
 * @param {THREE.ColorRepresentation} [luz] color que baña a las piezas
 */
export async function abreTeatro(juego, nombres, luz) {
  const cargadas = await Promise.all(nombres.map((nombre) => carga(CARPETA + juego + '/' + nombre + '.webp')));
  return new Teatro(juego, new Map(nombres.map((nombre, i) => [nombre, cargadas[i]])), luz);
}
