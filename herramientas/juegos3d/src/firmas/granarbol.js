// Mitopía · efectos con firma de la Isla del Gran Árbol: el pasto, las copas que se mecen y las hojas que caen.
import * as THREE from 'three/webgpu';
import { color, cos, instancedBufferAttribute, mix, mod, positionLocal, sin, time, uniform, uv, vec3 } from 'three/tsl';
import { degradado } from '../kit.js';
import { comparte } from '../motor/recursos.js';

const MATA = { hojas: 3, alto: 1, ancho: 0.3, abre: 0.34 };   // medidas de la mata sin escalar
const VIENTO = { fuerza: 0.22, ritmo: 1.8 };
/** Parte de las matas que se siembra en cada nivel de calidad del motor (0 baja, 1 media, 2 alta). */
const SIEMBRA_POR_CALIDAD = [0.35, 0.7, 1];

/** Una mata: unas cuantas briznas que salen del mismo punto y se abren. `uv.y` va de 0 en la raíz a 1 en la punta. */
function figuraDeMata() {
  const posiciones = [], uvs = [];
  for (let i = 0; i < MATA.hojas; i++) {
    const giro = (i / MATA.hojas) * Math.PI * 2, haciaX = Math.cos(giro), haciaZ = Math.sin(giro);
    const medio = MATA.ancho / 2;
    // La base de la brizna cruza su dirección; la punta se inclina hacia afuera.
    posiciones.push(-haciaZ * medio, 0, haciaX * medio, haciaZ * medio, 0, -haciaX * medio, haciaX * MATA.abre, MATA.alto, haciaZ * MATA.abre);
    uvs.push(0, 0, 1, 0, 0.5, 1);
  }
  const figura = new THREE.BufferGeometry();
  figura.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  figura.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  return figura;
}

/**
 * Pradera: miles de matas de pasto que el viento mece, en una sola llamada de dibujo. Cada mata guarda dónde va,
 * su tamaño y su giro; el sombreador hace el resto, así que no cuesta nada por cuadro.
 * @param {object} J la partida
 * @param {object} opciones
 *   matas: cuántas (en calidad alta; en las demás se siembran menos) · x, z: [desde, hasta] del terreno
 *   libre(x, z): devuelve true donde no debe crecer pasto · suelo: altura del terreno · alto: de la mata más
 *   grande · base, punta: colores
 * @returns {{ avanza: (unidades: number) => void }} `avanza` corre la pradera cuando el juego se desplaza hacia
 *   adelante; las matas que salen por detrás de la cámara vuelven a entrar por el fondo
 */
export function pradera(J, { matas = 5000, x = [-16, 16], z = [-60, 6], libre = null, suelo = 0, alto = 0.55, base = '#74c97b', punta = '#d6f7a6' } = {}) {
  const cuantas = Math.round(matas * SIEMBRA_POR_CALIDAD[J.m.calidad]);
  const lugares = new Float32Array(cuantas * 4); // x, z, tamaño, giro
  for (let i = 0; i < cuantas; i++) {
    let enX, enZ;
    do { enX = x[0] + Math.random() * (x[1] - x[0]); enZ = z[0] + Math.random() * (z[1] - z[0]); } while (libre && libre(enX, enZ));
    lugares.set([enX, enZ, alto * (0.55 + Math.random() * 0.45), Math.random() * Math.PI * 2], i * 4);
  }
  const lugar = instancedBufferAttribute(new THREE.InstancedBufferAttribute(lugares, 4), 'vec4');
  const recorrido = uniform(0), largo = z[1] - z[0];

  const material = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  const brizna = positionLocal.mul(lugar.z), coseno = cos(lugar.w), seno = sin(lugar.w);
  const girada = vec3(brizna.x.mul(coseno).sub(brizna.z.mul(seno)), brizna.y, brizna.x.mul(seno).add(brizna.z.mul(coseno)));
  const raiz = vec3(lugar.x, suelo, mod(lugar.y.add(recorrido).sub(z[0]), largo).add(z[0]));
  // El viento pasa en oleadas por el terreno; solo la punta se mueve, la raíz queda clavada.
  const oleada = sin(time.mul(VIENTO.ritmo).add(raiz.x.mul(0.6)).add(raiz.z.mul(0.45))).add(sin(time.mul(VIENTO.ritmo * 1.7).add(raiz.x.mul(1.7))).mul(0.4));
  const mecida = vec3(oleada.mul(VIENTO.fuerza), 0, oleada.mul(VIENTO.fuerza * 0.4)).mul(uv().y.mul(uv().y)).mul(lugar.z);
  material.positionNode = raiz.add(girada).add(mecida);
  material.colorNode = mix(color(base), color(punta), uv().y);

  const pasto = new THREE.Mesh(figuraDeMata(), material);
  pasto.count = cuantas;          // una copia de la mata por cada lugar
  pasto.frustumCulled = false;    // las matas están regadas por todo el terreno
  pasto.name = 'pradera';
  J.escena.add(pasto);
  return { avanza: (unidades) => { recorrido.value = (recorrido.value + unidades) % largo; } };
}

const _follajes = new Map();
const COPA = { ladeo: 0.07, ritmo: 1.6 };

/**
 * Material para la copa de un árbol: el de caricatura de siempre, pero la copa se ladea con el viento, más arriba
 * que abajo. Se comparte por color, así que todas las copas iguales siguen dibujándose por lote.
 * @param {string} tinte color de la copa
 */
export function follaje(tinte) {
  if (_follajes.has(tinte)) return _follajes.get(tinte);
  const material = new THREE.MeshToonNodeMaterial({ color: tinte, gradientMap: degradado() });
  const altura = positionLocal.y.add(1).mul(0.5); // de 0 abajo a 1 arriba en las figuras base, que miden 2 de alto
  const viento = sin(time.mul(COPA.ritmo).add(positionLocal.y.mul(1.5)));
  material.positionNode = positionLocal.add(vec3(viento.mul(COPA.ladeo), 0, viento.mul(COPA.ladeo * 0.4)).mul(altura));
  _follajes.set(tinte, comparte(material));
  return material;
}

const _hoja = new THREE.Vector3();
const _caida = new THREE.Vector3(0.5, -1, 0.15);
const HOJA = { color: ['#7fd17f', '#c8f08a', '#ffd23f', '#ff8fc5'], n: 1, normal: true, brillo: 1, forma: 'papel', dir: _caida, vel: 1.5, abre: 0.8, gravedad: 0.3, vida: 5.5, tam: 0.2, giro: 4, aleteo: 0.6 };

/**
 * Hojas que se sueltan del Gran Árbol y bajan girando.
 * @param {object} J la partida
 * @param {object} zona porSegundo, x [desde, hasta], z [desde, hasta] y altura [desde, hasta] de donde salen
 * @returns {(dt: number) => void} se llama en cada cuadro
 */
export function hojasQueCaen(J, { porSegundo = 5, x = [-12, 10], z = [-14, 2], altura = [5, 9] } = {}) {
  const entre = ([desde, hasta]) => desde + Math.random() * (hasta - desde);
  let debe = 0;
  return (dt) => {
    for (debe += porSegundo * dt; debe >= 1; debe--) J.part.emite(_hoja.set(entre(x), entre(altura), entre(z)), HOJA);
  };
}
