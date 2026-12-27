// Mitopía · Mitpets con vida: la ilustración de la criatura montada en una malla flexible, como un títere de papel.
//
// La imagen es la misma de siempre (con su pincel, si lo trae). La malla se deforma con resortes: el cuerpo
// respira, se aplasta al caer y se estira al saltar, la cabeza se adelanta al moverse y llega con retraso,
// y los ojos parpadean usando las medidas de cada especie (src/datos/anclas.json).
import * as THREE from 'three/webgpu';
import { abs, length, mix, smoothstep, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl';
import ANCLAS from '../datos/anclas.json';
import { texturaDeMancha } from './sombras.js';

const COLUMNAS = 10;
const FILAS = 14;
/** Anclas de una criatura cuya especie no se conoce: cabeza en el tercio de arriba, sin ojos medidos. */
const ANCLAS_GENERICAS = Object.freeze({ cabeza: [0.5, 0.3, 0.27], cuello: [0.5, 0.52], pies: [0.5, 0.95], marco: null, ojos: [] });
/** Proporción del retrato que manda el portal (ancho / alto de su vista). */
const PROPORCION_DEL_RETRATO = 260 / 250;
const BLANCO_DE_CALCOMANIA = 0.93;
const SOMBRA = { color: '#28143c', fuerza: 0.45 };
/**
 * Una cámara alta ve la ilustración aplastada y, hacia las orillas, ladeada. Conforme la cámara sube, el títere
 * deja de estar de pie y se pone de frente a la pantalla: `desde` es la altura de mirada (en radianes) donde
 * empieza a hacerlo y `tramo` lo que tarda en quedar de frente del todo.
 */
const DE_FRENTE = { desde: 0.3, tramo: 0.4 };

const _ejeY = new THREE.Vector3(0, 1, 0);

// Carácter del movimiento. Subir la rigidez lo hace más nervioso; subir el freno, más pesado.
const RESORTE_DE_CUERPO = { rigidez: 150, freno: 13 };
const RESORTE_DE_CABEZA = { rigidez: 90, freno: 9 };
const RESORTE_DE_OREJAS = { rigidez: 55, freno: 6 };
const RESORTE_DE_APLASTE = { rigidez: 190, freno: 12 };
const RESORTE_DE_GIRO = { rigidez: 120, freno: 16 };

class Resorte {
  constructor({ rigidez, freno }, valor = 0) {
    this.rigidez = rigidez;
    this.freno = freno;
    this.x = valor;
    this.v = 0;
  }

  avanza(meta, dt) {
    this.v += ((meta - this.x) * this.rigidez - this.v * this.freno) * dt;
    this.x += this.v * dt;
    return this.x;
  }

  empuja(impulso) { this.v += impulso; }
}

const suaviza = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/**
 * Dónde queda la ilustración dentro de la textura y qué anclas le tocan.
 * El retrato del portal trae la ilustración con margen alrededor; la imagen de la especie la trae completa.
 */
function encuadreDe(tex) {
  const datos = (tex && tex.userData) || {};
  const anclas = ANCLAS[datos.especie] || ANCLAS_GENERICAS;
  const imagen = tex && tex.image;
  const proporcion = imagen && imagen.height ? imagen.width / imagen.height : 1;
  const esRetrato = datos.retrato && anclas.marco && Math.abs(proporcion - PROPORCION_DEL_RETRATO) < 0.03;
  const marco = esRetrato ? anclas.marco : [0, 0, 1, 1];
  return { anclas, marco, proporcion };
}

/** Material del cuerpo: la ilustración, con párpados que bajan sobre cada ojo y un destello blanco al golpe. */
function materialDeCuerpo(tex, ojos, parpadeo, destello) {
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
  if (!tex) return material;
  const donde = uv();
  let color = texture(tex, donde);
  for (const ojo of ojos) {
    const d = donde.sub(vec2(ojo.u, ojo.v)).div(vec2(ojo.ru, ojo.rv)); // el ojo como círculo de radio 1
    const enElOjo = smoothstep(1.3, 1.0, length(d));
    const borde = mix(1.45, -1.45, parpadeo);                           // el párpado baja de arriba a abajo
    const tapado = smoothstep(borde.sub(0.12), borde.add(0.08), d.y).mul(enElOjo);
    const piel = texture(tex, vec2(ojo.pu, ojo.pv));
    const pestana = smoothstep(0.3, 0.0, abs(d.y.sub(borde))).mul(enElOjo).mul(smoothstep(0.1, 0.4, parpadeo));
    const conParpado = mix(color.rgb, piel.rgb, tapado);
    color = vec4(mix(conParpado, conParpado.mul(0.3), pestana), color.a);
  }
  material.colorNode = vec4(mix(color.rgb, vec3(1), destello), color.a);
  return material;
}

/** Silueta de la ilustración en blanco liso (sin pasarse de brillo, para que el resplandor no la encienda). */
function materialDeSilueta(tex) {
  const material = new THREE.MeshBasicNodeMaterial({ transparent: true, alphaTest: 0.2, side: THREE.DoubleSide });
  if (tex) material.colorNode = vec4(vec3(BLANCO_DE_CALCOMANIA), texture(tex, uv()).a);
  return material;
}

export class Titere {
  /**
   * @param {object} motor da la escena y la cámara que se dibuja (`vista`)
   * @param {THREE.Texture} tex ilustración de la criatura; `tex.userData` dice su especie y si es retrato del portal
   * @param {number} alto altura de la criatura en el mundo
   */
  constructor(motor, tex, alto = 1.6) {
    this.m = motor;
    this.alto = alto;
    const { anclas, marco, proporcion } = encuadreDe(tex);

    // La textura completa mide altoTextura; la ilustración ocupa `alto` de ella y pisa el suelo en y = 0.
    const altoTextura = alto / marco[3], anchoTextura = altoTextura * proporcion;
    const aLocalX = (u) => ((marco[0] + u * marco[2]) - (marco[0] + marco[2] / 2)) * anchoTextura;
    const vPies = marco[1] + anclas.pies[1] * marco[3];
    const aLocalY = (v) => (vPies - (marco[1] + v * marco[3])) * altoTextura;
    const aTexturaU = (u) => marco[0] + u * marco[2];
    const aTexturaV = (v) => 1 - (marco[1] + v * marco[3]); // las coordenadas de textura crecen hacia arriba

    /** Ancho de la ilustración en el mundo (su alto es `alto`): sin los márgenes vacíos de la imagen. */
    this.ancho = marco[2] * anchoTextura;
    this.geometria = new THREE.PlaneGeometry(anchoTextura, altoTextura, COLUMNAS, FILAS);
    this.geometria.translate(-(marco[0] + marco[2] / 2 - 0.5) * anchoTextura, (vPies - 0.5) * altoTextura, 0);
    this._posiciones = this.geometria.attributes.position;
    this._posiciones.setUsage(THREE.DynamicDrawUsage);
    this._reposo = Float32Array.from(this._posiciones.array);
    this._cuello = { x: aLocalX(anclas.cuello[0]), y: aLocalY(anclas.cuello[1]) };
    this._preparaPesos({ x: aLocalX(anclas.cabeza[0]), y: aLocalY(anclas.cabeza[1]), radio: anclas.cabeza[2] * alto });

    this._parpadeo = uniform(0);
    this._destello = uniform(0);
    const ojos = anclas.ojos.map(([u, v, ru, rv, pu, pv]) => ({ u: aTexturaU(u), v: aTexturaV(v), ru: ru * marco[2], rv: rv * marco[3], pu: aTexturaU(pu), pv: aTexturaV(pv) }));
    this.cuerpo = new THREE.Mesh(this.geometria, materialDeCuerpo(tex, ojos, this._parpadeo, this._destello));
    if (tex) this.cuerpo.userData.texturas = [tex]; // para que se libere con la escena si no es compartida

    // Silueta blanca detrás, un poco más grande: efecto de calcomanía recortada.
    this.borde = new THREE.Mesh(this.geometria, materialDeSilueta(tex));
    this.borde.scale.setScalar(1.06);
    this.borde.position.set(0, -alto * 0.03, -0.02);

    this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(alto * 0.9, alto * 0.45), new THREE.MeshBasicMaterial({ map: texturaDeMancha(), color: SOMBRA.color, transparent: true, depthWrite: false }));
    this.sombra.rotation.x = -Math.PI / 2;
    this.sombra.position.y = 0.02;

    // g: dónde está · pivote: lo que giran los juegos · gesto: lo que mueve el títere por su cuenta
    this.g = new THREE.Group();
    this.pivote = new THREE.Group();
    this.gesto = new THREE.Group();
    this.gesto.add(this.cuerpo, this.borde);
    this.pivote.add(this.gesto);
    this.g.add(this.pivote, this.sombra);
    motor.escena.add(this.g);

    // Lo que fijan los juegos
    this.alturaY = 0;        // altura sobre el suelo
    this.mira = 1;           // 1 mira a la derecha del dibujo, −1 lo voltea
    this.mirarCamara = true;
    this.ritmo = 0;          // 0 quieto … 1 corriendo a todo dar

    this.t = Math.random() * 10;
    this._cuerpo = new Resorte(RESORTE_DE_CUERPO);
    this._cabeza = new Resorte(RESORTE_DE_CABEZA);
    this._orejas = new Resorte(RESORTE_DE_OREJAS);
    this._aplaste = new Resorte(RESORTE_DE_APLASTE);
    this._giro = new Resorte(RESORTE_DE_GIRO, 1);
    this._antes = { x: 0, z: 0, altura: 0, listo: false };
    this._proximoParpadeo = 1 + Math.random() * 3;
    this._parpadeando = -1;
    this._fiesta = 0;
    this._susto = 0;
    this._pena = 0;
    this._titila = 0;
  }

  /** Cuánto pertenece cada vértice a la cabeza, a las orejas y al pecho; se calcula una vez. */
  _preparaPesos(cabeza) {
    const reposo = this._reposo, n = reposo.length / 3;
    this._cabezaPeso = new Float32Array(n);
    this._orejaPeso = new Float32Array(n);
    this._pechoPeso = new Float32Array(n);
    this._alturaPeso = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = reposo[i * 3], y = reposo[i * 3 + 1];
      const lejos = Math.hypot(x - cabeza.x, y - cabeza.y) / cabeza.radio;
      this._cabezaPeso[i] = 1 - suaviza(0.75, 1.35, lejos);
      this._orejaPeso[i] = this._cabezaPeso[i] * Math.pow(Math.max(0, (y - cabeza.y) / cabeza.radio), 1.5) * this.alto;
      const relativa = Math.max(0, Math.min(1, y / this.alto));
      this._pechoPeso[i] = Math.exp(-Math.pow((relativa - 0.36) / 0.22, 2));
      this._alturaPeso[i] = Math.pow(relativa, 1.4) * this.alto;
    }
  }

  // ------------------------------------------------------------ lo que piden los juegos

  /** Aplastón instantáneo (al atrapar, al saltar, al ritmo de la música). */
  apretar(fuerza = 1) { this._aplaste.x = Math.max(this._aplaste.x, fuerza); }

  /** Baile de victoria. */
  celebra(segundos = 3.2) { this._fiesta = segundos; this._pena = 0; }

  /** Reacción a un golpe: destello, encogida y temblor. */
  susto() { this._susto = 0.55; this._aplaste.x = Math.max(this._aplaste.x, 0.9); this._parpadeando = -1; }

  /** Titila durante `segundos`: así se ve que por un momento nada puede golpearla. */
  titila(segundos) { this._titila = segundos; }

  /** Se le caen las orejas (partida sin premio). */
  triste(segundos = 3) { this._pena = segundos; this._fiesta = 0; }

  // ------------------------------------------------------------ por cuadro

  update(dt) {
    if (dt <= 0) return;
    this.t += dt;
    const posicion = this.g.position, antes = this._antes;
    if (!antes.listo) { antes.x = posicion.x; antes.z = posicion.z; antes.altura = this.alturaY; antes.listo = true; }
    const vx = (posicion.x - antes.x) / dt, vAltura = (this.alturaY - antes.altura) / dt;
    const aterriza = this.alturaY <= 0.001 && antes.altura > 0.02 && vAltura < -1.5;
    antes.x = posicion.x; antes.z = posicion.z; antes.altura = this.alturaY;

    // Estados de ánimo: cada uno suma su gesto y se apaga solo.
    let saltito = 0, vaiven = 0, cabizbajo = 0;
    if (this._fiesta > 0) {
      this._fiesta -= dt;
      const compas = this.t * 7.5;
      saltito = Math.abs(Math.sin(compas)) * 0.32 * this.alto;
      vaiven = Math.sin(compas * 0.5) * 0.2;
      if (Math.sin(compas) * Math.sin(compas - 7.5 * dt) < 0) this._aplaste.x = 0.55; // cada vez que toca el suelo
    }
    if (this._susto > 0) {
      this._susto -= dt;
      vaiven += Math.sin(this.t * 62) * 0.07 * (this._susto / 0.55);
    }
    this._destello.value = Math.max(0, this._susto - 0.4) / 0.15;
    if (this._titila > 0) this._titila -= dt;
    this.cuerpo.material.opacity = this._titila > 0 && Math.sin(this.t * 40) > 0 ? 0.35 : 1;
    if (this._pena > 0) { this._pena -= dt; cabizbajo = 0.3; }
    if (aterriza) this._aplaste.x = Math.max(this._aplaste.x, Math.min(1, -vAltura * 0.09));

    // Trote: rebote y balanceo al ritmo de la carrera.
    const paso = this.t * (9 + this.ritmo * 5);
    const enSuelo = this.alturaY <= 0.001;
    const trote = enSuelo ? this.ritmo : 0;
    saltito += Math.abs(Math.sin(paso)) * 0.07 * this.alto * trote;
    vaiven += Math.sin(paso) * 0.05 * trote;

    // Resortes: el cuerpo se inclina hacia donde va; la cabeza y las orejas lo siguen con retraso.
    const haciaDonde = Math.max(-0.5, Math.min(0.5, vx * 0.035));
    const inclina = this._cuerpo.avanza(haciaDonde, dt);
    const cabeceo = this._cabeza.avanza(-inclina * 0.9 - cabizbajo * this.mira + Math.sin(this.t * 1.7) * 0.035 + Math.sin(paso * 2) * 0.05 * trote, dt);
    const orejas = this._orejas.avanza(-this._cuerpo.v * 0.012 - this._cabeza.v * 0.02, dt);
    const estira = Math.max(-0.35, Math.min(0.35, vAltura * 0.03));
    const aplaste = this._aplaste.avanza(0, dt) - estira;
    const respira = Math.sin(this.t * 2.6) * (1 - trote * 0.6);

    this._deforma({ inclina, cabeceo, orejas, aplaste, respira });
    this._parpadea(dt);

    // Acomodo general
    this.pivote.position.y = this.alturaY;
    this.gesto.position.y = saltito;
    this.gesto.rotation.z = vaiven;
    this.gesto.scale.x = this._giro.avanza(this.mira, dt);
    if (this.mirarCamara) {
      const vista = this.m.vista, dx = vista.position.x - posicion.x, dz = vista.position.z - posicion.z;
      const altura = Math.atan2(vista.position.y - posicion.y, Math.hypot(dx, dz));
      const deFrente = Math.min(1, Math.max(0, (altura - DE_FRENTE.desde) / DE_FRENTE.tramo));
      this.pivote.quaternion.setFromAxisAngle(_ejeY, Math.atan2(dx, dz)).slerp(vista.quaternion, deFrente);
    }
    const cerca = Math.max(0.3, 1 - (this.alturaY + saltito) * 0.25);
    this.sombra.scale.setScalar(cerca);
    this.sombra.material.opacity = cerca * SOMBRA.fuerza;
  }

  /** Mueve los vértices de la malla según los resortes. No crea memoria. */
  _deforma({ inclina, cabeceo, orejas, aplaste, respira }) {
    const reposo = this._reposo, destino = this._posiciones.array, n = reposo.length / 3;
    const ancho = 1 + aplaste * 0.22, largo = 1 - aplaste * 0.26;
    const cuelloX = this._cuello.x * ancho, cuelloY = this._cuello.y * largo;
    for (let i = 0; i < n; i++) {
      const a = i * 3;
      let x = reposo[a] * (1 + respira * 0.03 * this._pechoPeso[i]) * ancho;
      let y = reposo[a + 1] * largo;
      const enCabeza = this._cabezaPeso[i];
      if (enCabeza > 0) {
        const angulo = cabeceo * enCabeza, coseno = Math.cos(angulo), seno = Math.sin(angulo);
        const dx = x - cuelloX, dy = y - cuelloY;
        x = cuelloX + dx * coseno - dy * seno + orejas * this._orejaPeso[i];
        y = cuelloY + dx * seno + dy * coseno;
      }
      destino[a] = x + inclina * this._alturaPeso[i];
      destino[a + 1] = y;
    }
    this._posiciones.needsUpdate = true;
  }

  /** Parpadeo cada pocos segundos; de vez en cuando, doble. */
  _parpadea(dt) {
    const CERRAR = 0.07, ABRIR = 0.11;
    if (this._parpadeando < 0) {
      this._proximoParpadeo -= dt;
      if (this._proximoParpadeo <= 0 && this._susto <= 0) this._parpadeando = 0;
      this._parpadeo.value = this._fiesta > 0 ? 0.42 : 0; // ojitos entrecerrados de gusto al celebrar
      return;
    }
    this._parpadeando += dt;
    const t = this._parpadeando;
    this._parpadeo.value = t < CERRAR ? t / CERRAR : Math.max(0, 1 - (t - CERRAR) / ABRIR);
    if (t >= CERRAR + ABRIR) {
      this._parpadeando = -1;
      this._proximoParpadeo = Math.random() < 0.18 ? 0.12 : 2.2 + Math.random() * 3.2;
    }
  }
}
