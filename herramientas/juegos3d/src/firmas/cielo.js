// Mitopía · cielo de noche para los efectos con firma: estrellas que titilan, una bruma de color y estrellas fugaces.
//
// Lo usan las tierras que juegan de noche (Isla Draco, Pueblo Cempasúchil, Oasis Espejismo). Todo se calcula en el
// sombreador de la bóveda: no agrega figuras ni llamadas de dibujo.
import * as THREE from 'three/webgpu';
import { color, dot, floor, fract, hash, length, materialColor, mix, sin, smoothstep, step, time, uv, vec2 } from 'three/tsl';
import { texCielo } from '../kit.js';
import { ruido } from './ruido.js';

const ESTRELLAS = {
  grano: 44,                 // celdas a lo alto de la bóveda; en cada una cabe una estrella
  radio: [0.035, 0.11],      // de la más chica a la más grande, en tamaño de celda
  fria: '#cfe0ff', tibia: '#fff1cf',
};
const FUGAZ = { cada: 6.5, dura: 0.9, grosor: 0.0022, recorrido: [0.11, -0.07], zona: { u: [0.6, 0.82], v: [0.66, 0.84] } };
const FRENTE = 0.75; // en la bóveda, la mitad que queda delante de la cámara está alrededor de u = 0.75

/** Un número al azar (0 a 1) por celda y por uso: la misma celda da siempre el mismo. */
const azarDe = (celda, uso) => hash(celda.x.add(celda.y.mul(311)).mul(4).add(uso));

/**
 * Luz de las estrellas en un punto de la bóveda.
 * @param donde nodo de dos números (las coordenadas uv de la bóveda)
 * @param {number} cuantas fracción de celdas que tienen estrella, de 0 a 1
 */
function estrellas(donde, cuantas) {
  const p = donde.mul(vec2(ESTRELLAS.grano * 2, ESTRELLAS.grano));
  const celda = floor(p), dentro = fract(p);
  const lugar = vec2(azarDe(celda, 0), azarDe(celda, 1)).mul(0.7).add(0.15);
  const magnitud = azarDe(celda, 2), suerte = azarDe(celda, 3);
  const radio = mix(ESTRELLAS.radio[0], ESTRELLAS.radio[1], magnitud.mul(magnitud));
  const punto = smoothstep(radio, 0, length(dentro.sub(lugar)));
  const titileo = sin(time.mul(magnitud.mul(3).add(1.5)).add(suerte.mul(40))).mul(0.35).add(0.65);
  const tinte = mix(color(ESTRELLAS.fria), color(ESTRELLAS.tibia), azarDe(celda, 1));
  return tinte.mul(punto.mul(punto).mul(step(1 - cuantas, suerte)).mul(titileo).mul(magnitud.add(0.5)));
}

/** Una estrella fugaz cada tantos segundos: sale de un punto al azar frente a la cámara y deja una cola que se apaga. */
function fugaz(donde) {
  const vuelta = time.div(FUGAZ.cada), numero = floor(vuelta), avance = fract(vuelta).mul(FUGAZ.cada / FUGAZ.dura);
  const { u, v } = FUGAZ.zona;
  const salida = vec2(hash(numero.mul(2)).mul(u[1] - u[0]).add(u[0]), hash(numero.mul(2).add(1)).mul(v[1] - v[0]).add(v[0]));
  const cola = vec2(...FUGAZ.recorrido).mul(avance.min(1));
  // Distancia del punto al trazo que va de la salida a la cabeza.
  const desdeLaSalida = donde.sub(salida);
  const aLoLargo = dot(desdeLaSalida, cola).div(dot(cola, cola).max(1e-6)).clamp(0, 1);
  const trazo = smoothstep(FUGAZ.grosor, 0, length(desdeLaSalida.sub(cola.mul(aLoLargo))));
  const viva = step(avance, 1).mul(sin(avance.min(1).mul(Math.PI)));
  return trazo.mul(aLoLargo.mul(aLoLargo)).mul(viva);
}

/**
 * Cielo estrellado sobre el degradado de siempre.
 * @param {string[]} colores [arriba, medio, abajo]
 * @param {object} opciones
 *   cuantas: fracción del cielo con estrella (0 a 1) · desde: altura donde empiezan (0.5 es el horizonte)
 *   bruma: color de la franja de luz que cruza el cielo, o null · fugaces: false para que no pasen estrellas fugaces
 */
export function cieloEstrellado(colores, { cuantas = 0.45, desde = 0.5, bruma = '#7a6cff', fugaces = true } = {}) {
  const material = new THREE.MeshBasicNodeMaterial({ map: texCielo(...colores) });
  const donde = uv();
  const altura = smoothstep(desde, desde + 0.14, donde.y);
  let luz = estrellas(donde, cuantas);
  if (bruma) {
    // Una franja inclinada, con huecos: ahí el cielo se aclara y las estrellas brillan un poco más.
    const franja = smoothstep(0.26, 0, donde.y.sub(0.62).sub(donde.x.sub(FRENTE).mul(0.5)).abs());
    const nubes = ruido(donde.mul(vec2(5, 2.5)).add(vec2(time.mul(0.002), 0))).r;
    const densa = franja.mul(smoothstep(0.3, 0.75, nubes));
    luz = luz.mul(densa.mul(0.8).add(1)).add(color(bruma).mul(densa).mul(0.16));
  }
  if (fugaces) luz = luz.add(fugaz(donde));
  material.colorNode = materialColor.rgb.add(luz.mul(altura));
  return material;
}
