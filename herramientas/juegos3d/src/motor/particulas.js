// Mitopía · partículas que calcula la tarjeta gráfica.
//
// Cada partícula se anota una sola vez (dónde nace, hacia dónde sale, cuánto vive) y el sombreador resuelve
// su trayectoria con el reloj del juego: no hay trabajo por cuadro en el procesador ni memoria nueva.
// Son dos llamadas de dibujo en total: una para las que brillan (suma de luz) y otra para las opacas.
import * as THREE from 'three/webgpu';
import { exp, float, hash, instancedDynamicBufferAttribute, instanceIndex, max, mix, sin, smoothstep, step, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl';
import { comparte } from './recursos.js';

const FORMAS = ['suave', 'estrella', 'corazon', 'anillo', 'papel'];
const CELDA = 64;

const DOS_PI = Math.PI * 2;

/** Una sola textura con todas las formas en fila; cada celda deja margen para que no se mezclen al filtrar. */
function pintaAtlas() {
  const lienzo = document.createElement('canvas');
  lienzo.width = CELDA * FORMAS.length;
  lienzo.height = CELDA;
  const g = lienzo.getContext('2d');
  const centro = CELDA / 2;
  const enCelda = (indice, pinta) => { g.save(); g.translate(indice * CELDA + centro, centro); pinta(); g.restore(); };

  enCelda(0, () => {
    const degradado = g.createRadialGradient(0, 0, 0, 0, 0, centro - 2);
    degradado.addColorStop(0, 'rgba(255,255,255,1)');
    degradado.addColorStop(0.35, 'rgba(255,255,255,.8)');
    degradado.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = degradado;
    g.fillRect(-centro + 2, -centro + 2, CELDA - 4, CELDA - 4);
  });
  enCelda(1, () => {
    g.fillStyle = '#fff';
    g.shadowColor = '#fff';
    g.shadowBlur = 5;
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const radio = i % 2 ? 10 : 25, angulo = (i / 10) * DOS_PI - Math.PI / 2;
      g.lineTo(Math.cos(angulo) * radio, Math.sin(angulo) * radio);
    }
    g.closePath();
    g.fill();
  });
  enCelda(2, () => {
    g.fillStyle = '#fff';
    g.beginPath();
    g.moveTo(0, 20);
    g.bezierCurveTo(-25, 2, -21, -21, 0, -10);
    g.bezierCurveTo(21, -21, 25, 2, 0, 20);
    g.fill();
  });
  enCelda(3, () => {
    g.strokeStyle = '#fff';
    g.lineWidth = 5;
    g.shadowColor = '#fff';
    g.shadowBlur = 4;
    g.beginPath();
    g.arc(0, 0, 22, 0, DOS_PI);
    g.stroke();
  });
  enCelda(4, () => {
    g.fillStyle = '#fff';
    g.fillRect(-14, -9, 28, 18);
  });

  const atlas = new THREE.CanvasTexture(lienzo);
  atlas.colorSpace = THREE.SRGBColorSpace;
  return comparte(atlas);
}

let atlasCompartido = null;
const atlas = () => atlasCompartido || (atlasCompartido = pintaAtlas());

/** Colores ya convertidos, para no volver a leer el texto «#ffd23f» en cada chispa. */
const coloresLeidos = new Map();
function leeColor(texto) {
  let color = coloresLeidos.get(texto);
  if (!color) coloresLeidos.set(texto, (color = new THREE.Color(texto)));
  return color;
}

const COLOR_POR_OMISION = '#ffd23f';
const COLORES_DE_CONFETI = ['#ff6fa5', '#ffd23f', '#7ee08a', '#4dabf7', '#b197fc', '#ffffff'];
const _direccion = new THREE.Vector3();

/** Un grupo de partículas con el mismo modo de mezcla: una sola llamada de dibujo. */
class Nube {
  constructor(escena, capacidad, mezcla, reloj) {
    this.capacidad = capacidad;
    this.siguiente = 0;
    this.sucio = false;
    const atributo = (tamano) => new THREE.InstancedBufferAttribute(new Float32Array(capacidad * tamano), tamano).setUsage(THREE.DynamicDrawUsage);
    this.inicio = atributo(4);  // x, y, z, nacimiento
    this.salida = atributo(4);  // velocidad x, y, z, vida
    this.tinte = atributo(4);   // r, g, b, tamaño
    this.fisica = atributo(4);  // gravedad, freno, giro, crece (0 o 1)
    this.figura = atributo(2);  // forma, aleteo
    for (let i = 0; i < capacidad; i++) this.inicio.array[i * 4 + 3] = -1e6; // nacen «muertas»

    const aInicio = instancedDynamicBufferAttribute(this.inicio, 'vec4');
    const aSalida = instancedDynamicBufferAttribute(this.salida, 'vec4');
    const aTinte = instancedDynamicBufferAttribute(this.tinte, 'vec4');
    const aFisica = instancedDynamicBufferAttribute(this.fisica, 'vec4');
    const aFigura = instancedDynamicBufferAttribute(this.figura, 'vec2');

    const edad = reloj.sub(aInicio.w);
    const vida = max(aSalida.w, 0.001);
    const k = edad.div(vida).clamp(0, 1);
    const viva = step(0, edad).mul(step(edad, vida));
    // Con freno f: avance = (1 − e^(−f·t)) / f. Con f → 0 queda el tiro parabólico de siempre.
    const freno = max(aFisica.y, 0.001);
    const avance = float(1).sub(exp(freno.negate().mul(edad))).div(freno);
    const caida = edad.sub(avance).div(freno).mul(aFisica.x);
    const fase = hash(instanceIndex).mul(DOS_PI);
    const aleteo = sin(edad.mul(7).add(fase)).mul(aFigura.y);
    const posicion = aInicio.xyz.add(aSalida.xyz.mul(avance)).add(vec3(aleteo, caida.negate(), 0));

    // Tamaño: las chispas aparecen de golpe y se encogen; los anillos crecen mientras se apagan.
    const chispa = mix(k.div(0.15), float(1).sub(k.sub(0.15).div(0.85).mul(0.9)), step(0.15, k));
    const anillo = mix(float(0.25), float(1), smoothstep(0, 1, k));
    const tamano = aTinte.w.mul(mix(chispa, anillo, aFisica.w)).mul(viva);

    const celda = vec2(uv().x.add(aFigura.x).div(FORMAS.length), uv().y);
    const dibujo = texture(atlas(), celda);

    const material = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: mezcla });
    material.positionNode = posicion;
    material.scaleNode = tamano;
    material.rotationNode = aFisica.z.mul(edad).add(fase.mul(step(0.0001, aFisica.z.abs())));
    material.colorNode = vec4(aTinte.xyz.mul(dibujo.rgb), 1);
    material.opacityNode = dibujo.a.mul(float(1).sub(k.mul(k))).mul(viva);
    material.toneMapped = false;

    // El grupo vive toda la sesión: sus recursos no se liberan al terminar cada partida.
    this.sprite = new THREE.Sprite(comparte(material));
    comparte(this.sprite.geometry);
    this.sprite.count = capacidad;
    this.sprite.frustumCulled = false;
    this.sprite.name = 'particulas';
    escena.add(this.sprite);
  }

  /** Anota una partícula en el siguiente hueco (si se llena, pisa a la más vieja). */
  anota(x, y, z, vx, vy, vz, nacimiento, vida, r, g, b, tamano, gravedad, freno, giro, crece, forma, aleteo) {
    const i = this.siguiente;
    this.siguiente = (i + 1) % this.capacidad;
    const a = i * 4;
    this.inicio.array[a] = x; this.inicio.array[a + 1] = y; this.inicio.array[a + 2] = z; this.inicio.array[a + 3] = nacimiento;
    this.salida.array[a] = vx; this.salida.array[a + 1] = vy; this.salida.array[a + 2] = vz; this.salida.array[a + 3] = vida;
    this.tinte.array[a] = r; this.tinte.array[a + 1] = g; this.tinte.array[a + 2] = b; this.tinte.array[a + 3] = tamano;
    this.fisica.array[a] = gravedad; this.fisica.array[a + 1] = freno; this.fisica.array[a + 2] = giro; this.fisica.array[a + 3] = crece;
    this.figura.array[i * 2] = forma; this.figura.array[i * 2 + 1] = aleteo;
    this.sucio = true;
  }

  /** Sube a la tarjeta lo anotado en este cuadro (una sola vez, aunque hayan sido muchas chispas). */
  sube() {
    if (!this.sucio) return;
    this.sucio = false;
    this.inicio.needsUpdate = this.salida.needsUpdate = this.tinte.needsUpdate = this.fisica.needsUpdate = this.figura.needsUpdate = true;
  }

  apaga() {
    for (let i = 0; i < this.capacidad; i++) this.inicio.array[i * 4 + 3] = -1e6;
    this.siguiente = 0;
    this.sucio = true;
  }
}

export class Particulas {
  /**
   * @param {object} motor da la escena y el reloj del juego (`tiempo`)
   * @param {number} capacidad partículas vivas a la vez en cada uno de los dos grupos
   */
  constructor(motor, capacidad = 1024) {
    this.m = motor;
    this.reloj = uniform(0);
    this.brillantes = new Nube(motor.escena, capacidad, THREE.AdditiveBlending, this.reloj);
    this.opacas = new Nube(motor.escena, Math.floor(capacidad / 2), THREE.NormalBlending, this.reloj);
  }

  /**
   * Suelta un puñado de partículas en `pos`.
   * Opciones: n, color (texto o lista), brillo, forma, normal (mezcla opaca), dir + vel + abre (chorro con dirección),
   * sube (abanico hacia arriba), vida, tam, gravedad, freno, giro y aleteo.
   */
  emite(pos, op = {}) {
    const nube = op.normal ? this.opacas : this.brillantes;
    const cantidad = op.n || 14, ahora = this.m.tiempo;
    const brillo = op.brillo ?? 1.6, rapidez = op.vel ?? 4, abre = op.abre ?? 2;
    const forma = Math.max(0, FORMAS.indexOf(op.forma || 'suave'));
    const colores = op.color || COLOR_POR_OMISION;
    for (let i = 0; i < cantidad; i++) {
      const color = leeColor(Array.isArray(colores) ? colores[i % colores.length] : colores);
      if (op.dir) {
        _direccion.copy(op.dir).multiplyScalar(rapidez);
        _direccion.x += (Math.random() - 0.5) * abre;
        _direccion.y += (Math.random() - 0.5) * abre;
        _direccion.z += (Math.random() - 0.5) * abre;
      } else {
        const arriba = op.sube != null ? Math.random() * op.sube : Math.random() - 0.5;
        _direccion.set(Math.random() - 0.5, arriba, Math.random() - 0.5).normalize().multiplyScalar(rapidez * (0.4 + Math.random() * 0.8));
      }
      nube.anota(
        pos.x, pos.y, pos.z, _direccion.x, _direccion.y, _direccion.z,
        ahora, (op.vida ?? 0.8) * (0.6 + Math.random() * 0.6),
        color.r * brillo, color.g * brillo, color.b * brillo, (op.tam ?? 0.35) * (0.6 + Math.random() * 0.8),
        op.gravedad ?? 4, op.freno ?? 0, op.giro ? op.giro * (Math.random() * 2 - 1) : 0, 0, forma, op.aleteo ?? 0,
      );
    }
  }

  /** Anillo de impacto: una onda que crece y se apaga. */
  anillo(pos, color = '#ffffff', tamano = 2.4, vida = 0.45) {
    const c = leeColor(color);
    this.brillantes.anota(pos.x, pos.y, pos.z, 0, 0, 0, this.m.tiempo, vida, c.r * 1.8, c.g * 1.8, c.b * 1.8, tamano, 0, 0, 0, 1, FORMAS.indexOf('anillo'), 0);
  }

  /** Confeti de papel: sale disparado, el aire lo frena y cae girando. */
  confeti(pos, cantidad = 60, fuerza = 9) {
    this.emite(pos, { n: cantidad, color: COLORES_DE_CONFETI, forma: 'papel', normal: true, brillo: 1, vel: fuerza, sube: 2.2, vida: 2.6, tam: 0.3, gravedad: 7, freno: 1.6, giro: 9, aleteo: 0.35 });
  }

  /** Una vez por cuadro: pone el reloj del juego en el sombreador y sube lo nuevo. */
  update() {
    this.reloj.value = this.m.tiempo;
    this.brillantes.sube();
    this.opacas.sube();
  }

  /** Entre partidas: la escena se vació, así que los dos grupos vuelven a ella, apagados. */
  reinicia() {
    for (const nube of [this.brillantes, this.opacas]) {
      nube.apaga();
      this.m.escena.add(nube.sprite);
    }
  }
}
