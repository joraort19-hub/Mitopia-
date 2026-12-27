// Mitopía · efectos con firma de Isla Draco: la noche del castillo.
//
// El cielo estrellado con su bruma verde (ver cielo.js) y, a ras del suelo, bancos de bruma encantada que derivan.
import * as THREE from 'three/webgpu';
import { color, positionWorld, smoothstep, time, uv, vec2 } from 'three/tsl';
import { fundidas, malla } from '../kit.js';
import { cieloEstrellado } from './cielo.js';
import { ruido } from './ruido.js';

const BRUMA_DEL_CIELO = '#63f5c4'; // el verde del aliento de dragón

/**
 * El cielo de Isla Draco: estrellas, fugaces y una franja de bruma verde.
 * @param {string[]} colores [arriba, medio, abajo]
 * @param {object} opciones las de `cieloEstrellado`
 */
export const cieloDeDraco = (colores, opciones = {}) => cieloEstrellado(colores, { bruma: BRUMA_DEL_CIELO, ...opciones });

const BRUMA = { lado: 90, banco: 26, deriva: 0.004, orilla: 0.12 }; // `banco`: tamaño de cada banco, en unidades del mundo

/**
 * Bancos de bruma que flotan a ras del suelo y derivan despacio. Cada altura es una capa; todas juntas son una
 * sola llamada de dibujo.
 * @param {object} J la partida
 * @param {object} opciones color, fuerza (qué tan densa, de 0 a 1), alturas (una capa por cada una) y centro [x, z]
 */
export function brumaEncantada(J, { color: tinte = '#cfd8ff', fuerza = 0.42, alturas = [0.2, 0.75, 1.4], centro = [0, -10] } = {}) {
  const capas = alturas.map((altura) => {
    const capa = malla('plano', null, [centro[0], altura, centro[1]], [BRUMA.lado, BRUMA.lado, 1], false);
    capa.rotation.x = -Math.PI / 2;
    return capa;
  });
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  // Cada capa mira otro trozo del ruido (según su altura) y lo recorre a su paso: así no se mueven en bloque.
  const p = positionWorld.xz.div(BRUMA.banco).add(positionWorld.y.mul(0.37));
  const deriva = vec2(time.mul(BRUMA.deriva), time.mul(BRUMA.deriva * 0.6)).mul(positionWorld.y.add(1));
  const bancos = smoothstep(0.42, 0.78, ruido(p.add(deriva)).r.mul(0.7).add(ruido(p.mul(2.3).sub(deriva)).g.mul(0.3)));
  const lejosDeLaOrilla = smoothstep(0, BRUMA.orilla, uv().x.mul(uv().x.oneMinus()).mul(uv().y.mul(uv().y.oneMinus())).mul(16));
  material.colorNode = color(tinte);
  material.opacityNode = bancos.mul(lejosDeLaOrilla).mul(fuerza);
  const bruma = new THREE.Mesh(fundidas(capas), material);
  bruma.name = 'bruma';
  J.escena.add(bruma);
  return bruma;
}
