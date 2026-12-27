// Mitopía · efectos con firma de Villa Dulce: la gelatina que se bambolea, el brillo del caramelo y el azúcar que destella.
import * as THREE from 'three/webgpu';
import { color, dot, exp, max, mix, modelScale, modelWorldMatrix, normalLocal, normalView, normalize, positionLocal, positionViewDirection, positionWorld, sin, step, uniform, vec3, vec4 } from 'three/tsl';
import { degradado } from '../kit.js';
import { comparte } from '../motor/recursos.js';
import { destellos } from './ruido.js';

const GELATINA = {
  cuerpo: 0.72,                 // qué tan opaca es de frente; de canto se ve casi entera
  mecida: { ritmo: 2.6, onda: 0.9, ladeo: 0.014 },      // el vaivén de siempre: crece con la altura
  golpe: { fuerza: 0.045, ritmo: 17, dura: 3.2 },       // el temblor al recibir un golpe: fuerte y se apaga pronto
};

const SIN_GOLPE = -99; // «hace mucho»: el temblor de un golpe tan viejo ya se apagó
// El reloj y el golpe son de todas las gelatinas de la partida en curso: así se mueven como una sola pieza.
const _reloj = uniform(0), _momentoDelGolpe = uniform(SIN_GOLPE);
const _gelatinas = new Map();

/** La figura de una gelatina, corrida según su altura: lo de abajo casi no se mueve y la punta es la que más. */
function bamboleada() {
  const altura = modelWorldMatrix.mul(vec4(positionLocal, 1)).y;
  const desdeElGolpe = _reloj.sub(_momentoDelGolpe);
  const temblor = sin(desdeElGolpe.mul(GELATINA.golpe.ritmo)).mul(exp(desdeElGolpe.mul(-GELATINA.golpe.dura))).mul(GELATINA.golpe.fuerza);
  const vaiven = sin(_reloj.mul(GELATINA.mecida.ritmo).add(altura.mul(GELATINA.mecida.onda))).mul(GELATINA.mecida.ladeo);
  const corrida = vaiven.add(temblor).mul(altura); // en unidades del mundo
  // La figura trae su tamaño en la escala; se divide entre ella para que el corrimiento salga en unidades del mundo.
  return positionLocal.add(vec3(corrida.div(modelScale.x), 0, corrida.mul(0.6).div(modelScale.z)));
}

/** Material de gelatina de un color. Hay uno por color y se comparte entre partidas. */
function gelatina(tinte) {
  if (_gelatinas.has(tinte)) return _gelatinas.get(tinte);
  const material = new THREE.MeshToonNodeMaterial({ color: tinte, gradientMap: degradado(), transparent: true });
  const deCanto = dot(normalView, positionViewDirection).abs().oneMinus();
  const caraDeArriba = step(0.5, normalLocal.y);
  material.positionNode = bamboleada();
  material.opacityNode = mix(GELATINA.cuerpo, 0.97, deCanto.pow(1.5));
  // Luz que la atraviesa, brillo en los cantos y la cara de arriba más clara, como mojada.
  material.emissiveNode = color(tinte).mul(0.16).add(vec3(deCanto.pow(3).mul(0.3))).add(vec3(caraDeArriba.mul(0.14)));
  _gelatinas.set(tinte, comparte(material));
  return material;
}

/**
 * Las gelatinas de una partida: se bambolean juntas, según su altura, como una sola pieza (una torre entera se
 * mece de la base a la punta) y tiemblan cuando reciben un golpe.
 * @returns {{ de: (tinte: string) => THREE.Material, sacude: () => void, avanza: (tiempo: number) => void }}
 *   `de` da el material de un color · `sacude` da el golpe · `avanza` recibe el reloj del juego en cada cuadro
 */
export function gelatinas() {
  _reloj.value = 0;
  _momentoDelGolpe.value = SIN_GOLPE;
  return {
    de: gelatina,
    sacude: () => { _momentoDelGolpe.value = _reloj.value; },
    avanza: (tiempo) => { _reloj.value = tiempo; },
  };
}

const _caramelos = new Map();
const DE_DONDE_VIENE_LA_LUZ = [0.35, 0.75, 0.55]; // en la vista de la cámara: arriba y un poco a la derecha
const CARAMELO = { filo: 26, brillo: 0.85, borde: 0.22 };

/**
 * Material de caramelo: el de caricatura de siempre, con un reflejo blanco y nítido, como de dulce macizo, y un
 * poco de luz en el borde. Se comparte por color: los dulces iguales siguen dibujándose por lote.
 * @param {string} tinte color del dulce
 */
export function caramelo(tinte) {
  if (_caramelos.has(tinte)) return _caramelos.get(tinte);
  const material = new THREE.MeshToonNodeMaterial({ color: tinte, gradientMap: degradado() });
  const reflejo = max(dot(normalView, normalize(vec3(...DE_DONDE_VIENE_LA_LUZ))), 0).pow(CARAMELO.filo);
  const deCanto = dot(normalView, positionViewDirection).abs().oneMinus().pow(3);
  material.emissiveNode = color(tinte).mul(0.14).add(vec3(step(0.5, reflejo).mul(CARAMELO.brillo))).add(vec3(deCanto.mul(CARAMELO.borde)));
  _caramelos.set(tinte, comparte(material));
  return material;
}

const AZUCAR = { grano: 0.22, cuantos: 0.34, brillo: 0.9 }; // `grano`: separación entre destellos, en unidades del mundo

/**
 * Suelo espolvoreado de azúcar: del color de siempre, con granitos que destellan.
 * @param {string} base color del suelo
 */
export function sueloDeAzucar(base) {
  const material = new THREE.MeshToonNodeMaterial({ color: base, gradientMap: degradado() });
  material.emissiveNode = vec3(destellos(positionWorld.xz, AZUCAR.grano, AZUCAR.cuantos).mul(AZUCAR.brillo));
  return material;
}
