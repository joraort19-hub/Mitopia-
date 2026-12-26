// Mitopía · efectos con firma de Ciudad de los Héroes: el cielo de historieta, con un sol de rayos que giran
// despacio, y los banderines de fiesta que ondean.
import * as THREE from 'three/webgpu';
import { atan, color, length, materialColor, normalLocal, positionLocal, sin, smoothstep, time, uv, vec2 } from 'three/tsl';
import { degradado, texCielo } from '../kit.js';

const SOL = {
  luz: '#fff3c4',
  rayos: 12, giro: 0.035,        // cuántos rayos y qué tan rápido giran, en radianes por segundo
  alcance: 0.34, fuerza: 0.2,    // hasta dónde llegan (en alto de bóveda) y cuánto aclaran el cielo
  halo: 0.11, disco: 0.028,
};
const FRENTE = [0.75, 0.6]; // en la bóveda: delante de la cámara y un poco arriba del horizonte

/**
 * Cielo de historieta: el degradado de siempre con un sol de rayos anchos que giran despacio.
 * @param {string[]} colores [arriba, medio, abajo]
 * @param {object} opciones sol: [u, v] dónde está el sol en la bóveda (u = 0.75 es el frente, v = 0.5 el horizonte)
 */
export function cieloDeHeroes(colores, { sol = FRENTE } = {}) {
  const material = new THREE.MeshBasicNodeMaterial({ map: texCielo(...colores) });
  // La bóveda da la vuelta completa en u y media en v: u se estira al doble para que el sol salga redondo.
  const alSol = uv().sub(vec2(...sol)).mul(vec2(2, 1));
  const distancia = length(alSol);
  const abanico = sin(atan(alSol.y, alSol.x).mul(SOL.rayos).add(time.mul(SOL.giro * SOL.rayos)));
  const rayos = smoothstep(-0.1, 0.25, abanico).mul(smoothstep(SOL.alcance, SOL.disco, distancia)).mul(SOL.fuerza);
  const halo = smoothstep(SOL.halo, 0, distancia);
  const disco = smoothstep(SOL.disco, SOL.disco * 0.8, distancia);
  material.colorNode = materialColor.rgb.add(color(SOL.luz).mul(rayos.add(halo.mul(halo).mul(0.55)).add(disco)));
  return material;
}

const COLORES_DE_FIESTA = ['#ff6b6b', '#ffd23f', '#4dabf7', '#7ee08a', '#b197fc'];
const BANDERIN = {
  ancho: 0.62, alto: 0.78, hueco: 0.2,
  comba: 0.08,                         // cuánto cuelga el cordón, como fracción de su largo
  ritmo: 3.4, onda: 1.7, vuelo: 0.2,   // el ondear: rapidez, largo de la onda a lo largo del cordón y cuánto se abre
  cordon: { grosor: 0.035, color: '#6b5a7a' },
};
const _desde = new THREE.Vector3(), _hasta = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3();
const _frente = new THREE.Vector3(), _arriba = new THREE.Vector3(0, 1, 0), _tinte = new THREE.Color();

/**
 * Tendidos de banderines de colores que ondean con el viento. Todos van en una sola figura: una llamada de dibujo.
 * @param {Array<[number[], number[]]>} tendidos cada cordón va de un punto a otro: [[x, y, z], [x, y, z]]
 * @param {string[]} colores los de los banderines, que se van turnando
 */
export function banderines(J, tendidos, colores = COLORES_DE_FIESTA) {
  const lugares = [], normales = [], tintes = [], sueltos = []; // `sueltos`: [fase del viento, 0 en el cordón a 1 en la punta]
  let numero = 0;

  /** Agrega un triángulo o un cuadro: puntos [x, y, z, qué tan suelto], en el orden de sus caras. */
  function agrega(puntos, tinte, fase) {
    _tinte.set(tinte).convertSRGBToLinear();
    for (const [x, y, z, suelto] of puntos) {
      lugares.push(x, y, z);
      normales.push(_frente.x, _frente.y, _frente.z);
      tintes.push(_tinte.r, _tinte.g, _tinte.b);
      sueltos.push(fase, suelto);
    }
  }

  /** Punto del cordón, que cuelga en comba entre sus dos extremos. `avance` va de 0 a 1. */
  function enElCordon(avance, largo, destino) {
    destino.lerpVectors(_desde, _hasta, avance);
    destino.y -= BANDERIN.comba * largo * 4 * avance * (1 - avance);
    return destino;
  }

  for (const [desde, hasta] of tendidos) {
    _desde.fromArray(desde);
    _hasta.fromArray(hasta);
    const largo = _desde.distanceTo(_hasta), cuantos = Math.floor(largo / (BANDERIN.ancho + BANDERIN.hueco));
    const tramo = 1 / cuantos, lleno = BANDERIN.ancho / (BANDERIN.ancho + BANDERIN.hueco);
    _frente.subVectors(_hasta, _desde).cross(_arriba).normalize();
    for (let i = 0; i < cuantos; i++) {
      const fase = _desde.x + _desde.z + i * (BANDERIN.ancho + BANDERIN.hueco);
      enElCordon(i * tramo, largo, _a);
      enElCordon((i + lleno) * tramo, largo, _b);
      const medioX = (_a.x + _b.x) / 2, medioY = (_a.y + _b.y) / 2, medioZ = (_a.z + _b.z) / 2;
      // El banderín: un triángulo partido a media altura, para que la punta ondee más que la base.
      const izquierda = [_a.x, _a.y, _a.z, 0], derecha = [_b.x, _b.y, _b.z, 0];
      const mediaIzquierda = [(_a.x + medioX) / 2, medioY - BANDERIN.alto / 2, (_a.z + medioZ) / 2, 0.5];
      const mediaDerecha = [(_b.x + medioX) / 2, medioY - BANDERIN.alto / 2, (_b.z + medioZ) / 2, 0.5];
      const punta = [medioX, medioY - BANDERIN.alto, medioZ, 1];
      agrega([izquierda, mediaIzquierda, derecha, derecha, mediaIzquierda, mediaDerecha, mediaIzquierda, punta, mediaDerecha], colores[numero++ % colores.length], fase);
      // El tramo de cordón que llega hasta el banderín siguiente.
      enElCordon(Math.min((i + 1) * tramo, 1), largo, _b);
      const grosor = BANDERIN.cordon.grosor;
      agrega([[_a.x, _a.y, _a.z, 0], [_a.x, _a.y - grosor, _a.z, 0], [_b.x, _b.y, _b.z, 0], [_b.x, _b.y, _b.z, 0], [_a.x, _a.y - grosor, _a.z, 0], [_b.x, _b.y - grosor, _b.z, 0]], BANDERIN.cordon.color, fase);
    }
  }

  const figura = new THREE.BufferGeometry();
  figura.setAttribute('position', new THREE.Float32BufferAttribute(lugares, 3));
  figura.setAttribute('normal', new THREE.Float32BufferAttribute(normales, 3));
  figura.setAttribute('color', new THREE.Float32BufferAttribute(tintes, 3));
  figura.setAttribute('uv', new THREE.Float32BufferAttribute(sueltos, 2));

  const material = new THREE.MeshToonNodeMaterial({ vertexColors: true, side: THREE.DoubleSide, gradientMap: degradado() });
  const fase = uv().x, suelto = uv().y;
  const vuelo = sin(time.mul(BANDERIN.ritmo).add(fase.mul(BANDERIN.onda))).mul(suelto).mul(BANDERIN.vuelo);
  material.positionNode = positionLocal.add(normalLocal.mul(vuelo));
  const fiesta = new THREE.Mesh(figura, material);
  J.escena.add(fiesta);
  return fiesta;
}
