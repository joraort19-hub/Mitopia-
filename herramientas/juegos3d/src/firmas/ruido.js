// Mitopía · ruido para los efectos con firma.
//
// Los sombreadores de cada tierra (agua, lava, arena, nubes) necesitan «desorden» que no se repita a la vista.
// Calcularlo dentro del sombreador sale caro en un celular, así que se pinta una sola vez en una textura pequeña
// que se repite sin costura. Cada canal guarda un dibujo distinto:
//   rojo y verde · manchas suaves, como nubes (dos distintas, para empujar una con la otra)
//   azul         · celdas: 0 en el centro de cada celda y cerca de 1 lejos de él
//   alfa         · orillas: 0 justo en la frontera entre dos celdas y más alto hacia adentro
import * as THREE from 'three/webgpu';
import { floor, fract, hash, length, mod, oneMinus, sin, smoothstep, step, texture, time } from 'three/tsl';
import { comparte } from '../motor/recursos.js';

const LADO = 128;              // pixeles por lado
export const CELDAS = 8;       // celdas por lado en los canales azul y alfa
const OCTAVAS = [4, 8, 16];    // ondulaciones por lado de cada capa de las manchas, de la más gruesa a la más fina

/** Generador de números al azar repetible: el dibujo sale igual en cada visita. */
function azarCon(semilla) {
  let estado = semilla;
  return () => ((estado = (estado * 16807) % 2147483647) / 2147483647);
}

const suave = (t) => t * t * (3 - 2 * t);

/** Manchas suaves que se repiten sin costura: suma de rejillas de valores al azar, cada una más fina y más tenue. */
function pintaManchas(semilla) {
  const azar = azarCon(semilla);
  const valores = new Float32Array(LADO * LADO);
  let peso = 0.5, pesoTotal = 0;
  for (const ondas of OCTAVAS) {
    const rejilla = Float32Array.from({ length: ondas * ondas }, azar);
    const en = (x, y) => rejilla[(y % ondas) * ondas + (x % ondas)];
    for (let y = 0; y < LADO; y++) {
      for (let x = 0; x < LADO; x++) {
        const u = (x / LADO) * ondas, v = (y / LADO) * ondas;
        const x0 = Math.floor(u), y0 = Math.floor(v), tx = suave(u - x0), ty = suave(v - y0);
        const arriba = en(x0, y0) + (en(x0 + 1, y0) - en(x0, y0)) * tx;
        const abajo = en(x0, y0 + 1) + (en(x0 + 1, y0 + 1) - en(x0, y0 + 1)) * tx;
        valores[y * LADO + x] += (arriba + (abajo - arriba) * ty) * peso;
      }
    }
    pesoTotal += peso;
    peso /= 2;
  }
  return valores.map((valor) => valor / pesoTotal);
}

/** Celdas que se repiten sin costura. Devuelve, por pixel, la distancia al centro más cercano y al segundo. */
function pintaCeldas(semilla) {
  const azar = azarCon(semilla);
  const centros = Float32Array.from({ length: CELDAS * CELDAS * 2 }, azar);
  const cerca = new Float32Array(LADO * LADO), orilla = new Float32Array(LADO * LADO);
  for (let y = 0; y < LADO; y++) {
    for (let x = 0; x < LADO; x++) {
      const u = (x / LADO) * CELDAS, v = (y / LADO) * CELDAS;
      const celdaX = Math.floor(u), celdaY = Math.floor(v);
      let primera = 9, segunda = 9;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const cx = celdaX + dx, cy = celdaY + dy;
          const i = (((cy % CELDAS) + CELDAS) % CELDAS * CELDAS + ((cx % CELDAS) + CELDAS) % CELDAS) * 2;
          const distancia = Math.hypot(cx + centros[i] - u, cy + centros[i + 1] - v);
          if (distancia < primera) { segunda = primera; primera = distancia; }
          else if (distancia < segunda) segunda = distancia;
        }
      }
      cerca[y * LADO + x] = Math.min(1, primera);
      orilla[y * LADO + x] = Math.min(1, segunda - primera);
    }
  }
  return { cerca, orilla };
}

let _textura = null;

/** La textura de ruido, pintada la primera vez que alguien la pide. Vive toda la sesión. */
export function texturaDeRuido() {
  if (_textura) return _textura;
  const manchasA = pintaManchas(11), manchasB = pintaManchas(97), { cerca, orilla } = pintaCeldas(53);
  const pixeles = new Uint8Array(LADO * LADO * 4);
  for (let i = 0; i < LADO * LADO; i++) {
    pixeles[i * 4] = manchasA[i] * 255;
    pixeles[i * 4 + 1] = manchasB[i] * 255;
    pixeles[i * 4 + 2] = cerca[i] * 255;
    pixeles[i * 4 + 3] = orilla[i] * 255;
  }
  _textura = new THREE.DataTexture(pixeles, LADO, LADO, THREE.RGBAFormat);
  _textura.wrapS = _textura.wrapT = THREE.RepeatWrapping;
  _textura.magFilter = THREE.LinearFilter;
  _textura.minFilter = THREE.LinearMipmapLinearFilter;
  _textura.generateMipmaps = true;
  _textura.needsUpdate = true;
  return comparte(_textura);
}

/**
 * El ruido en un punto (nodo de dos números). Una vuelta completa del dibujo cabe en una unidad.
 * Canales: `.r` y `.g` manchas, `.b` celdas, `.a` orillas.
 */
export const ruido = (donde) => texture(texturaDeRuido(), donde);

/**
 * Hilos de luz: valen 1 justo en la frontera entre dos celdas y se apagan a `ancho` de ella. Sirven para la red
 * que el agua dibuja con el sol y para las grietas de la lava.
 * @param orilla el canal `.a` del ruido
 */
export const hilos = (orilla, ancho) => oneMinus(smoothstep(0, ancho, orilla));

const VUELTA_DE_DESTELLOS = 1024; // celdas antes de que el dibujo de los destellos se repita

/**
 * Destellos: puntitos regados que se encienden y se apagan, cada uno a su ritmo. Son el azúcar que brilla, la
 * nieve al sol o la arena de noche.
 * @param punto lugar (nodo de dos números, en unidades del mundo)
 * @param {number} separacion distancia media entre dos destellos
 * @param {number} cuantos fracción de lugares con destello, de 0 a 1
 */
export function destellos(punto, separacion, cuantos = 0.3) {
  const p = mod(punto.div(separacion), VUELTA_DE_DESTELLOS); // siempre positivo: el azar por celda lo necesita
  const celda = floor(p), dentro = fract(p).sub(0.5);
  const suerte = hash(celda.x.add(celda.y.mul(VUELTA_DE_DESTELLOS)));
  const guino = sin(time.mul(suerte.mul(3).add(1.5)).add(suerte.mul(60))).mul(0.5).add(0.5);
  return smoothstep(0.3, 0, length(dentro)).mul(step(1 - cuantos, suerte)).mul(guino.pow(5));
}
