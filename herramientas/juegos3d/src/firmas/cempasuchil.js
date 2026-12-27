// Mitopía · efectos con firma del Pueblo Cempasúchil: espíritus de borde luminoso, tapete de pétalos y pétalos al viento.
import * as THREE from 'three/webgpu';
import { color, dot, materialOpacity, max, mix, normalView, positionLocal, positionViewDirection, positionWorld, sin, smoothstep, time, uniform, vec3 } from 'three/tsl';
import { degradado } from '../kit.js';
import { CELDAS, ruido } from './ruido.js';

const ESPECTRO = {
  cuerpo: 0.5,          // qué tan opaco es por dentro (el borde siempre se ve entero)
  borde: 1.5,           // brillo del borde: pasa del blanco para que el resplandor lo recoja
  filo: 2.2,            // qué tan delgado es el borde (más alto, más fino)
  latido: 0.14,
  vaiven: 0.05,         // cuánto se mece el cuerpo, en tamaño de la figura
};

/**
 * Material de espíritu: cuerpo traslúcido que late y un borde de luz que lo recorta contra la noche.
 * Cada espíritu pide el suyo, porque se desvanece por separado con `material.opacity` (0 a 1).
 * @param {string} tinte color del espíritu
 */
export function espectral(tinte) {
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, toneMapped: false });
  const luz = uniform(new THREE.Color(tinte)); // por uniforme: todos los colores comparten un mismo sombreador
  // De frente la figura se ve poco; de canto, donde la mirada la roza, se enciende.
  const deCanto = dot(normalView, positionViewDirection).abs().oneMinus().pow(ESPECTRO.filo);
  const latido = sin(time.mul(3).add(positionWorld.x.mul(2))).mul(ESPECTRO.latido).add(1);
  material.colorNode = luz.mul(latido).add(vec3(deCanto.mul(ESPECTRO.borde)));
  material.opacityNode = materialOpacity.mul(mix(ESPECTRO.cuerpo, 1, deCanto));
  material.positionNode = positionLocal.add(vec3(sin(time.mul(4.5).add(positionLocal.y.mul(7))).mul(ESPECTRO.vaiven), 0, 0));
  return material;
}

const TAPETE = { petalo: 0.42, naranja: '#ff9f1c', amarillo: '#ffd23f', luz: 0.22 }; // `petalo`: separación entre pétalos

/**
 * Suelo con pétalos de cempasúchil regados, que se juntan en senderos como los que guían a los espíritus.
 * Los pétalos guardan un poco de luz propia, como alumbrados por las velas.
 * @param {string} base color del suelo
 */
export function tapeteDePetalos(base) {
  const material = new THREE.MeshToonNodeMaterial({ gradientMap: degradado() });
  const p = positionWorld.xz.div(TAPETE.petalo * CELDAS);
  const grandes = ruido(p), chicos = ruido(p.mul(2.7).add(0.37));
  const sendero = smoothstep(0.34, 0.56, ruido(p.mul(0.27)).r);
  // En el centro de cada celda del ruido cae un pétalo; los chicos rellenan entre los grandes.
  const petalo = max(smoothstep(0.2, 0.12, grandes.b), smoothstep(0.17, 0.1, chicos.b)).mul(sendero);
  const tinte = mix(color(TAPETE.naranja), color(TAPETE.amarillo), chicos.r);
  material.colorNode = mix(color(base), tinte, petalo);
  material.emissiveNode = tinte.mul(petalo).mul(TAPETE.luz);
  return material;
}

const _petalo = new THREE.Vector3();
const _brisa = new THREE.Vector3(0.8, -0.35, 0.2);
const PETALO = { color: ['#ff9f1c', '#ffd23f', '#ff7a1a'], n: 1, normal: true, brillo: 1, forma: 'papel', dir: _brisa, vel: 2.2, abre: 1, gravedad: 0.6, vida: 4.5, tam: 0.2, giro: 5, aleteo: 0.5 };

/**
 * Pétalos de cempasúchil que la brisa lleva por el aire.
 * @param {object} J la partida
 * @param {object} zona porSegundo, x [desde, hasta], z [desde, hasta] y altura [desde, hasta] de donde salen
 * @returns {(dt: number) => void} se llama en cada cuadro
 */
export function petalosAlViento(J, { porSegundo = 5, x = [-12, 6], z = [-8, 3], altura = [3, 8] } = {}) {
  const entre = ([desde, hasta]) => desde + Math.random() * (hasta - desde);
  let debe = 0;
  return (dt) => {
    for (debe += porSegundo * dt; debe >= 1; debe--) J.part.emite(_petalo.set(entre(x), entre(altura), entre(z)), PETALO);
  };
}
