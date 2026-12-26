// Mitopía · efectos con firma de la Caldera de Engranes: la lava que fluye, las brasas y el aire que tiembla.
import * as THREE from 'three/webgpu';
import { color, max, mix, oneMinus, positionLocal, positionWorld, sin, smoothstep, time, uniform, uv, vec2 } from 'three/tsl';
import { degradado } from '../kit.js';
import { comparte } from '../motor/recursos.js';
import { CELDAS, hilos, ruido } from './ruido.js';

const LAVA = {
  placa: 2.4,            // tamaño de cada placa de corteza, en unidades del mundo
  ritmo: 0.012,          // qué tan rápido se arrastra (vueltas del ruido por segundo)
  brasa: '#ff4a12', viva: '#ffd45a',
  brillo: 1.5,           // la lava más viva pasa del blanco: es lo que recoge el resplandor
};

/**
 * Cuánto calor asoma en un punto, de 0 (corteza fría) a 1 (lava viva). La lava se ve en las grietas entre placas
 * y en los claros donde la corteza se abre; todo se arrastra despacio en el sentido de `corriente` y late.
 * @param punto nodo de dos números, en unidades del mundo o de la figura
 * @param {number} abierta de 0 (solo grietas finas) a 1 (casi todo fundido)
 * @param {number[]} corriente hacia dónde fluye, [x, z]
 */
function calorDeLava(punto, abierta, corriente = [0, 1]) {
  const p = punto.div(LAVA.placa * CELDAS);
  const arrastre = vec2(...corriente).mul(time.mul(LAVA.ritmo));
  const vaiven = ruido(p.mul(1.7).sub(arrastre.mul(1.6))).rg.sub(0.5).mul(0.13);
  const placas = ruido(p.add(vaiven).sub(arrastre));
  const grietas = hilos(placas.a, 0.1 + abierta * 0.3);
  const claros = smoothstep(1 - abierta * 0.75, 1.1 - abierta * 0.6, ruido(p.mul(0.45).sub(arrastre.mul(0.5))).r.add(placas.b.mul(0.25)));
  const latido = sin(time.mul(1.3).add(placas.b.mul(6))).mul(0.12).add(0.88);
  return max(grietas, claros).mul(latido);
}

/** Del rojo de brasa al amarillo de la lava más viva, según el calor. */
const luzDeLava = (calor) => mix(color(LAVA.brasa), color(LAVA.viva).mul(LAVA.brillo), smoothstep(0.45, 1, calor)).mul(smoothstep(0.04, 0.5, calor));

/**
 * Suelo de la Caldera: corteza de roca con lava viva en las grietas. La corteza recibe luz y sombras; la lava
 * brilla por su cuenta.
 * @param {object} opciones corteza (color de la roca) y abierta (0 = grietas finas, 1 = casi todo fundido)
 * @returns {{ material: THREE.Material, avanza: (unidades: number) => void }} `avanza` corre el suelo cuando el
 *   juego se desplaza hacia adelante
 */
export function campoDeLava({ corteza = '#4a2f2c', abierta = 0.35 } = {}) {
  const recorrido = uniform(0);
  const material = new THREE.MeshToonNodeMaterial({ gradientMap: degradado() });
  const punto = positionWorld.xz.sub(vec2(0, recorrido));
  const calor = calorDeLava(punto, abierta);
  const relieve = ruido(punto.div(LAVA.placa * CELDAS).mul(2.3)).g.mul(0.5).add(0.75); // la roca no es de un solo tono
  material.colorNode = color(corteza).mul(relieve).mul(oneMinus(smoothstep(0.1, 0.6, calor)));
  material.emissiveNode = luzDeLava(calor);
  return { material, avanza: (unidades) => { recorrido.value += unidades; } };
}

let _charco = null;

/** Lava para charcos y cráteres: va pegada a la figura, así que muchos iguales se dibujan en un solo lote. */
export function lavaDeCharco() {
  if (_charco) return _charco;
  _charco = new THREE.MeshBasicNodeMaterial({ toneMapped: false });
  _charco.colorNode = luzDeLava(calorDeLava(positionLocal.xz.mul(2.2), 0.85).mul(0.75).add(0.25));
  return comparte(_charco);
}

/**
 * Ladera de volcán con ríos de lava que bajan. Para figuras de revolución (cono, cilindro): la lava corre de la
 * punta a la base.
 * @param {string} roca color de la ladera
 */
export function laderaConLava(roca = '#5a4040') {
  const material = new THREE.MeshToonNodeMaterial({ gradientMap: degradado() });
  const enLaLadera = uv().mul(vec2(16, 7));                 // vueltas alrededor y a lo alto
  const calor = calorDeLava(enLaLadera, 0.3, [0, -9]).mul(smoothstep(0.02, 0.3, uv().y)); // se enfría al llegar abajo
  material.colorNode = color(roca).mul(oneMinus(smoothstep(0.1, 0.6, calor)));
  material.emissiveNode = luzDeLava(calor);
  return material;
}

const AIRE = { temblor: 0.0042, grano: [2.6, 5], sube: 0.42 }; // `temblor` en ancho de pantalla

/** El aire caliente hace temblar lo que se ve, en ondas que suben. */
export function aireCaliente(J) {
  J.m.ponDeformacion((punto) => {
    const ondas = ruido(punto.mul(vec2(...AIRE.grano)).add(vec2(0, time.mul(AIRE.sube)))).rg.sub(0.5);
    return punto.add(ondas.mul(AIRE.temblor));
  });
}

const _brasa = new THREE.Vector3();
const BRASA = { color: ['#ff7a1a', '#ffd23f'], n: 1, vel: 3, sube: 1, gravedad: -1, vida: 1.6, tam: 0.25 };

/**
 * Brasas que suben del suelo caliente.
 * @param {object} J la partida
 * @param {object} zona porSegundo, x [desde, hasta], z [desde, hasta] y altura de donde salen
 * @returns {(dt: number) => void} se llama en cada cuadro
 */
export function brasas(J, { porSegundo = 12, x = [-12, 12], z = [-60, 0], altura = 0.2 } = {}) {
  let debe = 0;
  return (dt) => {
    for (debe += porSegundo * dt; debe >= 1; debe--) {
      J.part.emite(_brasa.set(x[0] + Math.random() * (x[1] - x[0]), altura, z[0] + Math.random() * (z[1] - z[0])), BRASA);
    }
  };
}
