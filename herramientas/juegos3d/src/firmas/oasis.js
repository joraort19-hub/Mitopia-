// Mitopía · efectos con firma del Oasis Espejismo: la arena que el viento ondula, las ráfagas y el espejismo.
import * as THREE from 'three/webgpu';
import { color, exp, mix, positionWorld, sin, smoothstep, time, uniform, vec2 } from 'three/tsl';
import { degradado } from '../kit.js';
import { CELDAS, hilos, ruido } from './ruido.js';

const ARENA = {
  onda: 0.55,          // separación entre dos crestas de las ondas de arena, en unidades del mundo
  viento: 0.045,       // qué tan rápido corren las ráfagas a ras del suelo (vueltas del ruido por segundo)
  duna: 9,             // tamaño de las manchas grandes de luz y sombra
};

/**
 * Arena del desierto: ondas finas que el viento peina, manchas grandes de luz y sombra y ráfagas de polvo que
 * cruzan a ras del suelo.
 * @param {object} colores clara, sombra (el surco entre dos ondas) y polvo (el de las ráfagas)
 * @returns {{ material: THREE.Material, avanza: (unidades: number) => void }} `avanza` corre el suelo cuando el
 *   juego se desplaza hacia adelante
 */
export function arenaConViento({ clara = '#f7d893', sombra = '#e3b866', polvo = '#fff0c4' } = {}) {
  const recorrido = uniform(0);
  const material = new THREE.MeshToonNodeMaterial({ gradientMap: degradado() });
  const punto = positionWorld.xz.sub(vec2(0, recorrido));
  const p = punto.div(ARENA.duna * CELDAS);
  // Las crestas corren de lado a lado y se tuercen un poco, como las deja el viento.
  const torcido = ruido(p.mul(3)).r.mul(5).add(ruido(p.mul(9)).g.mul(1.5));
  const crestas = sin(punto.y.mul((Math.PI * 2) / ARENA.onda).add(punto.x.mul(1.6)).add(torcido)).mul(0.5).add(0.5);
  const dunas = ruido(p).g;
  const arena = mix(color(sombra), color(clara), smoothstep(0.15, 0.85, crestas).mul(0.55).add(dunas.mul(0.6)));
  const rafagas = smoothstep(0.6, 0.85, ruido(vec2(punto.x.mul(0.035).sub(time.mul(ARENA.viento)), punto.y.mul(0.16))).r);
  material.colorNode = mix(arena, color(polvo), rafagas.mul(0.55));
  return { material, avanza: (unidades) => { recorrido.value += unidades; } };
}

const AGUA = { clara: '#7fe6ee', honda: '#2fb0cf', onda: 0.9 };

/** Agua quieta del oasis: turquesa, con ondas de luz que se deslizan despacio. */
export function aguaDelOasis() {
  const material = new THREE.MeshToonNodeMaterial({ gradientMap: degradado() });
  const p = positionWorld.xz.div(AGUA.onda * CELDAS);
  const vaiven = ruido(p.mul(1.8).add(vec2(time.mul(0.01), 0))).rg.sub(0.5).mul(0.12);
  const ondas = hilos(ruido(p.add(vaiven).add(vec2(0, time.mul(0.012)))).a, 0.14);
  material.colorNode = mix(color(AGUA.honda), color(AGUA.clara), ruido(p.mul(0.5)).r);
  material.emissiveNode = color('#ffffff').mul(ondas).mul(0.35);
  return material;
}

const ESPEJISMO = { temblor: 0.007, ancho: 0.075, ondas: [3, 26], sube: 0.5 }; // `temblor` y `ancho` en alto de pantalla

/**
 * El calor del desierto hace bailar el horizonte, como un espejismo. Lo demás de la pantalla queda quieto.
 * @param {object} J la partida
 * @param {number} horizonte a qué altura de la pantalla queda (0 arriba, 1 abajo)
 */
export function espejismo(J, horizonte) {
  J.m.ponDeformacion((punto) => {
    const lejos = punto.y.sub(horizonte).div(ESPEJISMO.ancho);
    const franja = exp(lejos.mul(lejos).negate());
    const ondas = ruido(punto.mul(vec2(...ESPEJISMO.ondas)).add(vec2(0, time.mul(ESPEJISMO.sube)))).rg.sub(0.5);
    return punto.add(ondas.mul(vec2(0.35, 1)).mul(franja).mul(ESPEJISMO.temblor));
  });
}

const _grano = new THREE.Vector3();
const _viento = new THREE.Vector3(1, 0.06, 0);

/**
 * Polvo de arena que el viento arrastra de lado a lado.
 * @param {object} J la partida
 * @param {object} zona color, porSegundo, x (de dónde sale), z [desde, hasta] y altura [desde, hasta]
 * @returns {(dt: number) => void} se llama en cada cuadro
 */
export function polvoAlViento(J, { color: tinte = '#f6dc9f', porSegundo = 16, x = -16, z = [-45, 3], altura = [0.15, 1.6] } = {}) {
  const grano = { color: tinte, n: 1, normal: true, brillo: 1, dir: _viento, vel: 9, abre: 1.2, gravedad: 0.4, vida: 2.2, tam: 0.26 };
  let debe = 0;
  return (dt) => {
    for (debe += porSegundo * dt; debe >= 1; debe--) {
      J.part.emite(_grano.set(x, altura[0] + Math.random() * (altura[1] - altura[0]), z[0] + Math.random() * (z[1] - z[0])), grano);
    }
  };
}
