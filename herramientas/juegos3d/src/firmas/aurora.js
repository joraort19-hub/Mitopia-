// Mitopía · efectos con firma de Aldea Aurora: la aurora que ondea en el cielo pintado, la nevada, la nieve que
// brilla, el hielo pulido y la huella que dejan el trineo y los patines.
import * as THREE from 'three/webgpu';
import { color, dot, max, min, mix, normalView, positionViewDirection, positionWorld, sin, smoothstep, texture, time, uniform, uv, vec2, vec3, vec4 } from 'three/tsl';
import { degradado } from '../kit.js';
import { destellos, ruido } from './ruido.js';

/** Cuánto se mecen las cortinas de luz (en ancho de imagen) y cuánto sube y baja su brillo. */
const VAIVEN = 0.007;
const PULSO = 0.24;
/** En esta fracción de arriba el telón se desvanece hasta dejar ver la bóveda: así la pintura no acaba en un filo. */
const SE_DESVANECE_ARRIBA = 0.2;

/** Qué tanto de un color es aurora: luz viva y de color, no el azul apagado de la noche ni el blanco de la luna. */
function cuantoEsAurora(color) {
  const mayor = max(color.r, max(color.g, color.b)), menor = min(color.r, min(color.g, color.b));
  return smoothstep(0.2, 0.5, mayor).mul(smoothstep(0.1, 0.3, mayor.sub(menor)));
}

/**
 * Material para el telón del cielo: la ilustración tal cual, con sus cortinas de aurora meciéndose y latiendo.
 * La luna y las estrellas se quedan quietas. Arriba se desvanece: en una pantalla alta se ve más cielo del que hay
 * pintado, y ahí sigue la bóveda.
 * @param {THREE.Texture} cielo ilustración del cielo con aurora
 * @param {THREE.Color} luz color que baña al escenario (el mismo de las piezas del teatro)
 */
export function cieloConAuroraViva(cielo, luz) {
  const material = new THREE.MeshBasicNodeMaterial({ fog: false });
  const donde = uv();
  const quieto = texture(cielo, donde);
  // Las cortinas se mecen más arriba que abajo, como tela colgada de su base.
  const vaiven = sin(donde.y.mul(7).add(donde.x.mul(5)).add(time.mul(0.55))).mul(VAIVEN).mul(donde.y.add(0.3));
  const mecido = texture(cielo, donde.add(vec2(vaiven, 0)));
  const aurora = max(cuantoEsAurora(quieto), cuantoEsAurora(mecido));
  const pulso = sin(donde.x.mul(13).sub(time.mul(0.8))).mul(sin(donde.y.mul(4).add(time.mul(0.35)))).mul(PULSO).add(1);
  const color = mix(quieto.rgb, mecido.rgb.mul(pulso), aurora);
  material.colorNode = vec4(color.mul(vec3(luz.r, luz.g, luz.b)), 1);
  material.opacityNode = smoothstep(1 - SE_DESVANECE_ARRIBA, 1, donde.y).oneMinus();
  material.transparent = true;
  material.depthWrite = false;
  return material;
}

const _copo = new THREE.Vector3();
const COPO = { color: '#ffffff', n: 1, normal: true, brillo: 1, dir: new THREE.Vector3(), vel: 1, abre: 0.9, gravedad: 0.5, vida: 1.9, tam: 0.3 };
const NEVADA = { copos: 70, viento: -1.4, caida: -2.8, ancho: 17, alturas: [3, 10], fondo: [-46, 2] }; // copos por segundo

/**
 * Nevada. Los copos caen con el viento; en los juegos de carrera pasan hacia la cámara a la velocidad del trineo.
 * @param {object} zona dónde y cuánto nieva; lo que no se diga queda como en la pista del trineo:
 *   copos (por segundo), viento, caida, ancho (medio ancho de la zona), alturas [de, a] y fondo [de, a]
 * @returns {(dt: number, velocidad?: number) => void} se llama en cada cuadro
 */
export function nevada(J, zona = {}) {
  const { copos, viento, caida, ancho, alturas, fondo } = { ...NEVADA, ...zona };
  let debe = 0;
  return (dt, velocidad = 0) => {
    COPO.dir.set(viento, caida, velocidad);
    for (debe += copos * dt; debe >= 1; debe--) {
      _copo.set(
        (Math.random() * 2 - 1) * ancho,
        alturas[0] + Math.random() * (alturas[1] - alturas[0]),
        fondo[0] + Math.random() * (fondo[1] - fondo[0]),
      );
      J.part.emite(_copo, COPO);
    }
  };
}

const NIEVE = { grano: 0.3, cuantos: 0.3, brillo: 0.85 }; // `grano`: separación entre cristales, en unidades del mundo

/**
 * Nieve que brilla: la de siempre, con cristales que destellan a la luz.
 * @param {object} opciones dibujo: textura de la nieve, si la tiene · tinte: su color
 * @returns {{ material: THREE.Material, avanza: (unidades: number) => void }} `avanza` corre los cristales junto
 *   con el suelo cuando el juego se desplaza hacia adelante
 */
export function nieveQueBrilla({ dibujo = null, tinte = '#ffffff' } = {}) {
  const recorrido = uniform(0);
  const material = new THREE.MeshToonNodeMaterial({ color: tinte, map: dibujo, gradientMap: degradado() });
  const cristales = destellos(positionWorld.xz.sub(vec2(0, recorrido)), NIEVE.grano, NIEVE.cuantos);
  material.emissiveNode = vec3(cristales.mul(NIEVE.brillo));
  return { material, avanza: (unidades) => { recorrido.value += unidades; } };
}

const HIELO = { reflejo: '#dff4ff', deCanto: 0.34, vetas: 0.07, grano: 0.24, cuantos: 0.16 };

/**
 * Hielo pulido: refleja el cielo cuando se le mira de canto (el fondo de la laguna brilla más que lo de cerca),
 * tiene vetas de luz que se mueven despacio y cristales que destellan.
 * @param {THREE.Texture} dibujo textura del hielo
 */
export function hieloPulido(dibujo) {
  const material = new THREE.MeshToonNodeMaterial({ map: dibujo, gradientMap: degradado() });
  const deCanto = dot(normalView, positionViewDirection).abs().oneMinus().pow(3);
  const vetas = ruido(positionWorld.xz.mul(0.035).add(vec2(time.mul(0.006), 0))).r;
  const cristales = destellos(positionWorld.xz, HIELO.grano, HIELO.cuantos);
  material.emissiveNode = color(HIELO.reflejo).mul(deCanto.mul(HIELO.deCanto).add(smoothstep(0.45, 0.8, vetas).mul(HIELO.vetas))).add(vec3(cristales));
  return material;
}

/**
 * Huella: los dos surcos que deja en la nieve o en el hielo quien pasa. Lo más viejo se va borrando.
 * Es una sola figura (una llamada de dibujo) que se vuelve a trazar en cada cuadro, sin crear nada nuevo.
 * @param {object} opciones
 *   separacion: distancia entre los dos surcos · ancho: de cada surco · color · fuerza: qué tanto se nota, de 0 a 1
 *   altura: a qué altura se dibuja (apenas sobre el suelo) · puntos: cuántos guarda · paso: distancia entre dos puntos
 * @returns {{ pisa: (x: number, z: number, marca?: boolean) => void, corre: (unidades: number) => void }}
 *   `pisa` se llama en cada cuadro con el lugar de quien pasa (marca = false mientras va por el aire) ·
 *   `corre` se lleva la huella hacia la cámara cuando lo que se mueve es el suelo (juegos de carrera)
 */
export function huella(J, { separacion = 0.84, ancho = 0.14, color: tinte = '#93abd4', fuerza = 0.6, altura = 0.02, puntos = 36, paso = 0.35 } = {}) {
  const SURCOS = 2, ORILLAS = 2;
  const xs = new Float32Array(puntos), zs = new Float32Array(puntos), marcas = new Uint8Array(puntos);
  const lugares = new Float32Array(puntos * SURCOS * ORILLAS * 3);
  const edades = new Float32Array(puntos * SURCOS * ORILLAS * 2);
  const caras = [];
  for (let surco = 0; surco < SURCOS; surco++) {
    for (let i = 0; i < puntos; i++) {
      const primero = (surco * puntos + i) * ORILLAS;
      for (let orilla = 0; orilla < ORILLAS; orilla++) edades.set([i / (puntos - 1), orilla], (primero + orilla) * 2);
      if (i < puntos - 1) caras.push(primero, primero + 1, primero + 2, primero + 1, primero + 3, primero + 2);
    }
  }
  const figura = new THREE.BufferGeometry();
  const posicion = new THREE.BufferAttribute(lugares, 3).setUsage(THREE.DynamicDrawUsage);
  figura.setAttribute('position', posicion);
  figura.setAttribute('uv', new THREE.BufferAttribute(edades, 2));
  figura.setIndex(caras);

  // Se ve por las dos caras: hacia qué lado quedan los triángulos depende del rumbo de quien pasa.
  const material = new THREE.MeshBasicNodeMaterial({ color: tinte, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const reciente = uv().x.oneMinus(), alCentro = sin(uv().y.mul(Math.PI));
  material.opacityNode = reciente.mul(reciente).mul(alCentro).mul(fuerza);
  const surcos = new THREE.Mesh(figura, material);
  surcos.frustumCulled = false; // la figura cambia en cada cuadro: no vale la pena medirla para recortarla
  surcos.renderOrder = 1;
  J.escena.add(surcos);

  let guardados = 0, haciaX = 0, haciaZ = -1; // `hacia`: último rumbo conocido, por si quien pasa se queda quieto

  /** Vuelve a trazar los surcos con los puntos guardados; del más nuevo (0) al más viejo. */
  function traza() {
    for (let i = 0; i < puntos; i++) {
      const k = Math.min(i, guardados - 1), antes = Math.max(k - 1, 0), despues = Math.min(k + 1, guardados - 1);
      let rumboX = xs[antes] - xs[despues], rumboZ = zs[antes] - zs[despues];
      const largo = Math.hypot(rumboX, rumboZ);
      if (largo > 1e-4) { rumboX /= largo; rumboZ /= largo; } else { rumboX = haciaX; rumboZ = haciaZ; }
      if (k === 0) { haciaX = rumboX; haciaZ = rumboZ; }
      const medio = i < guardados && marcas[k] ? ancho / 2 : 0; // sin marca, el surco se cierra
      for (let surco = 0; surco < SURCOS; surco++) {
        const lado = (surco * 2 - 1) * separacion / 2;
        // El costado es el rumbo girado un cuarto de vuelta: (-rumboZ, rumboX).
        const centroX = xs[k] - rumboZ * lado, centroZ = zs[k] + rumboX * lado;
        const primero = (surco * puntos + i) * ORILLAS * 3;
        lugares[primero] = centroX + rumboZ * medio; lugares[primero + 1] = altura; lugares[primero + 2] = centroZ - rumboX * medio;
        lugares[primero + 3] = centroX - rumboZ * medio; lugares[primero + 4] = altura; lugares[primero + 5] = centroZ + rumboX * medio;
      }
    }
    posicion.needsUpdate = true;
  }

  return {
    pisa(x, z, marca = true) {
      const lejos = guardados < 2 || Math.hypot(x - xs[1], z - zs[1]) >= paso;
      if (lejos) { // el punto de la punta se queda fijo y se abre uno nuevo
        xs.copyWithin(1, 0); zs.copyWithin(1, 0); marcas.copyWithin(1, 0);
        guardados = Math.min(guardados + 1, puntos);
      }
      xs[0] = x; zs[0] = z; marcas[0] = marca ? 1 : 0;
      traza();
    },
    corre(unidades) { for (let i = 0; i < guardados; i++) zs[i] += unidades; },
  };
}
