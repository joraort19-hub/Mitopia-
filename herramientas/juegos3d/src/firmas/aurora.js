// Mitopía · efectos con firma de Aldea Aurora: la aurora que ondea en el cielo pintado y la nevada.
import * as THREE from 'three/webgpu';
import { max, min, mix, sin, smoothstep, texture, time, uv, vec2, vec3, vec4 } from 'three/tsl';

/** Cuánto se mecen las cortinas de luz (en ancho de imagen) y cuánto sube y baja su brillo. */
const VAIVEN = 0.007;
const PULSO = 0.24;

/** Qué tanto de un color es aurora: luz viva y de color, no el azul apagado de la noche ni el blanco de la luna. */
function cuantoEsAurora(color) {
  const mayor = max(color.r, max(color.g, color.b)), menor = min(color.r, min(color.g, color.b));
  return smoothstep(0.2, 0.5, mayor).mul(smoothstep(0.1, 0.3, mayor.sub(menor)));
}

/**
 * Material para el telón del cielo: la ilustración tal cual, con sus cortinas de aurora meciéndose y latiendo.
 * La luna y las estrellas se quedan quietas.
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
  return material;
}

const _copo = new THREE.Vector3();
const COPO = { color: '#ffffff', n: 1, normal: true, brillo: 1, dir: new THREE.Vector3(), vel: 1, abre: 0.9, gravedad: 0.5, vida: 1.9, tam: 0.3 };
const NEVADA = { copos: 70, viento: -1.4, caida: -2.8, ancho: 17, alturas: [3, 10], fondo: [-46, 2] }; // copos por segundo

/**
 * Nevada alrededor de la pista. Los copos caen con el viento y pasan hacia la cámara a la velocidad del trineo.
 * @returns {(dt: number, velocidad: number) => void} se llama en cada cuadro
 */
export function nevada(J) {
  let debe = 0;
  return (dt, velocidad) => {
    COPO.dir.set(NEVADA.viento, NEVADA.caida, velocidad);
    for (debe += NEVADA.copos * dt; debe >= 1; debe--) {
      _copo.set(
        (Math.random() * 2 - 1) * NEVADA.ancho,
        NEVADA.alturas[0] + Math.random() * (NEVADA.alturas[1] - NEVADA.alturas[0]),
        NEVADA.fondo[0] + Math.random() * (NEVADA.fondo[1] - NEVADA.fondo[0]),
      );
      J.part.emite(_copo, COPO);
    }
  };
}
