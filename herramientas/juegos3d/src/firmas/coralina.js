// Mitopía · efectos con firma de Ciudad Coralina: el agua.
//
// Bajo el mar: la luz del sol que baila sobre la arena, los rayos que bajan de la superficie, el espejo del agua
// visto desde abajo y la corriente que mece todo lo que se ve. Sobre la laguna: olas, destellos y espuma en la orilla.
import * as THREE from 'three/webgpu';
import { attribute, color, materialColor, mix, oneMinus, positionLocal, positionWorld, sin, smoothstep, time, uniform, uv, vec2 } from 'three/tsl';
import { degradado, texCielo } from '../kit.js';
import { CELDAS, hilos, ruido } from './ruido.js';

const RED_DE_LUZ = { celda: 1.5, ancho: 0.17, color: '#e2fdff', fuerza: 0.42 }; // `celda`: tamaño en unidades del mundo

/**
 * La red de luz que el oleaje dibuja en el fondo. Son dos redes que se deslizan una sobre otra y un vaivén lento
 * que las deforma: así nunca se ve repetida.
 * @param punto lugar del fondo (nodo de dos números, en unidades del mundo)
 */
function redDeLuz(punto) {
  const p = punto.div(RED_DE_LUZ.celda * CELDAS);
  const vaiven = ruido(p.mul(1.9).add(vec2(time.mul(0.021), time.mul(0.013)))).rg.sub(0.5).mul(0.11);
  const una = hilos(ruido(p.add(vaiven)).a, RED_DE_LUZ.ancho);
  const otra = hilos(ruido(p.mul(1.63).sub(vaiven).add(vec2(0.31, time.mul(0.011)))).a, RED_DE_LUZ.ancho);
  const claros = ruido(p.mul(0.37).sub(vec2(time.mul(0.008), 0))).r; // la luz se junta por zonas
  return una.add(otra.mul(0.6)).mul(claros.mul(1.5));
}

/**
 * Fondo marino: la arena de siempre con la luz del sol bailando encima.
 * @param {THREE.Texture} arena textura del fondo
 * @returns {{ material: THREE.Material, avanza: (unidades: number) => void }} `avanza` corre la luz junto con el
 *   fondo cuando el juego se desplaza hacia adelante
 */
export function fondoMarino(arena) {
  const recorrido = uniform(0);
  const material = new THREE.MeshToonNodeMaterial({ map: arena, gradientMap: degradado() });
  const luz = redDeLuz(positionWorld.xz.sub(vec2(0, recorrido)));
  material.emissiveNode = color(RED_DE_LUZ.color).mul(luz).mul(RED_DE_LUZ.fuerza);
  return { material, avanza: (unidades) => { recorrido.value += unidades; } };
}

const ESPEJO = { desde: 0.53, hasta: 0.72, fuerza: 0.3, celda: 0.09 }; // alturas en la bóveda: 0.5 es el horizonte

/**
 * Cielo de quien está bajo el agua: el degradado de siempre y, arriba, la superficie que brilla y se mueve.
 * @param {string[]} colores [arriba, medio, abajo]
 */
export function cieloBajoElAgua(colores) {
  const material = new THREE.MeshBasicNodeMaterial({ map: texCielo(...colores) });
  // La superficie es un plano sobre la cámara: cerca del horizonte se ve apretada, como en el mar de verdad.
  const enLaSuperficie = positionLocal.xz.div(positionLocal.y.max(1)).mul(ESPEJO.celda);
  const vaiven = ruido(enLaSuperficie.mul(2.3).add(vec2(time.mul(0.02), 0))).rg.sub(0.5).mul(0.1);
  const brillo = hilos(ruido(enLaSuperficie.add(vaiven).add(vec2(time.mul(0.012), time.mul(0.009)))).a, 0.22)
    .add(hilos(ruido(enLaSuperficie.mul(1.7).sub(vaiven).sub(vec2(time.mul(0.01), 0))).a, 0.22).mul(0.6));
  const cuanto = smoothstep(ESPEJO.desde, ESPEJO.hasta, uv().y).mul(ESPEJO.fuerza);
  material.colorNode = materialColor.rgb.add(brillo.mul(cuanto));
  return material;
}

const RAYOS = { cuantos: 9, alto: 30, ancho: [2.5, 6.5], inclinacion: 0.34, x: [-34, 34], z: [-52, -12], color: '#cdfaff', fuerza: 0.2 };
const entre = ([minimo, maximo]) => minimo + Math.random() * (maximo - minimo);

/** Una sola figura con todos los rayos: cada uno es una franja inclinada que sube del fondo a la superficie. */
function figuraDeLosRayos(base) {
  const posiciones = [], uvs = [], fases = [], indices = [];
  for (let i = 0; i < RAYOS.cuantos; i++) {
    const x = entre(RAYOS.x), z = entre(RAYOS.z), medio = entre(RAYOS.ancho) / 2;
    const corrido = RAYOS.alto * RAYOS.inclinacion, fase = Math.random();
    posiciones.push(x - medio, base, z, x + medio, base, z, x + medio + corrido, base + RAYOS.alto, z, x - medio + corrido, base + RAYOS.alto, z);
    uvs.push(0, 0, 1, 0, 1, 1, 0, 1);
    fases.push(fase, fase, fase, fase);
    const primero = i * 4;
    indices.push(primero, primero + 1, primero + 2, primero, primero + 2, primero + 3);
  }
  const figura = new THREE.BufferGeometry();
  figura.setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3));
  figura.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  figura.setAttribute('fase', new THREE.Float32BufferAttribute(fases, 1));
  figura.setIndex(indices);
  return figura;
}

/**
 * Rayos de sol que bajan desde la superficie y laten despacio, cada uno a su ritmo. Una sola llamada de dibujo.
 * @param {object} J la partida
 * @param {number} base altura del fondo de donde arrancan
 */
export function rayosDeSol(J, base = 0) {
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const aLoAncho = sin(uv().x.mul(Math.PI)), aLoAlto = smoothstep(0, 0.3, uv().y); // suaves a los lados y al tocar el fondo
  const latido = sin(time.mul(0.6).add(attribute('fase', 'float').mul(Math.PI * 2))).mul(0.35).add(0.65);
  material.colorNode = color(RAYOS.color);
  material.opacityNode = aLoAncho.mul(aLoAncho).mul(aLoAlto).mul(latido).mul(RAYOS.fuerza);
  const rayos = new THREE.Mesh(figuraDeLosRayos(base), material);
  rayos.name = 'rayos de sol';
  J.escena.add(rayos);
  return rayos;
}

const CORRIENTE = { vaiven: 0.0022, ondas: 16, ritmo: 1.2 }; // `vaiven` en ancho de pantalla

/** La corriente mece todo lo que se ve, como al mirar a través del agua. */
export function corriente(J) {
  J.m.ponDeformacion((punto) => punto.add(vec2(
    sin(punto.y.mul(CORRIENTE.ondas).add(time.mul(CORRIENTE.ritmo))),
    sin(punto.x.mul(CORRIENTE.ondas * 0.8).add(time.mul(CORRIENTE.ritmo * 0.85))).mul(0.7),
  ).mul(CORRIENTE.vaiven)));
}

/** Todo lo que hace falta para una escena bajo el mar. Ver cada pieza arriba. */
export function bajoElMar(J, { arena, base = 0 }) {
  const fondo = fondoMarino(arena);
  rayosDeSol(J, base);
  corriente(J);
  return fondo;
}

const LAGUNA = {
  orilla: '#8fe6f2', hondo: '#2f93d6', destello: '#ffffff', espuma: '#ffffff',
  hondura: 34,          // unidades desde la orilla hasta donde el agua ya es de color hondo
  ola: 1.5,             // tamaño de las ondas, en unidades del mundo
  anchoDeLaEspuma: 0.55,
};

/**
 * Laguna vista desde la playa: el agua se oscurece hacia lo hondo, las ondas le ponen destellos que corren y la
 * espuma va y viene en la orilla.
 * @param {number} zDeLaOrilla dónde termina el agua y empieza la arena (el agua queda hacia −z)
 */
export function laguna(zDeLaOrilla) {
  const material = new THREE.MeshToonNodeMaterial({ gradientMap: degradado() });
  const lejos = positionWorld.z.negate().add(zDeLaOrilla);          // distancia a la orilla, hacia adentro
  const p = positionWorld.xz.div(LAGUNA.ola * CELDAS);
  const deriva = vec2(time.mul(0.008), time.mul(0.014));
  const vaiven = ruido(p.mul(2.1).add(deriva)).rg.sub(0.5).mul(0.14);
  const ondas = hilos(ruido(p.add(vaiven).add(deriva)).a, 0.11).mul(smoothstep(0.28, 0.7, ruido(p.mul(0.3).sub(deriva)).r));
  const marea = sin(time.mul(0.9).add(positionWorld.x.mul(0.35))).mul(0.25).add(ruido(p.mul(2.2)).g.mul(0.5));
  const espuma = oneMinus(smoothstep(0, LAGUNA.anchoDeLaEspuma, lejos.sub(marea).abs()));
  const agua = mix(color(LAGUNA.orilla), color(LAGUNA.hondo), smoothstep(0, LAGUNA.hondura, lejos));
  material.colorNode = mix(agua, color(LAGUNA.espuma), espuma.mul(0.85));
  material.emissiveNode = color(LAGUNA.destello).mul(ondas).mul(0.5);
  return material;
}
