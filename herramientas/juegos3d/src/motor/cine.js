// Mitopía · dirección de cine: la cámara que se dibuja y los efectos de tiempo.
//
// Cada juego mueve su cámara de siempre (el «trípode»). Lo que se dibuja es la «vista»: sigue al trípode con
// inercia y le suma portada viva, apertura al acelerar, golpe de impacto, sacudida amortiguada y acercamiento.
// El director también maneja el tiempo del juego: pausa de impacto y cámara lenta.
import * as THREE from 'three/webgpu';
import { campoParaPantalla } from './pantalla.js';

const RIGIDEZ_DE_POSICION = 16; // qué tan pronto alcanza la vista al trípode (más alto = más pegada)
const RIGIDEZ_DE_GIRO = 20;
const SALTO_DE_CORTE = 12;      // si el trípode salta más que esto en un cuadro es un corte, no un movimiento
const APERTURA_AL_ACELERAR = 9; // grados de campo de visión que se abren a toda velocidad
const SACUDIDA_MAXIMA = 0.38;   // unidades de mundo
const SACUDIDA_DE_GIRO = 0.035; // radianes
const CAIDA_DE_SACUDIDA = 1.7;  // por segundo
const PESO_DE_ORBITA = 3.4;     // rapidez con que entra y sale la órbita

const _adelante = new THREE.Vector3();
const _posicionEnOrbita = new THREE.Vector3();
const _giroEnOrbita = new THREE.Quaternion();
const _mira = new THREE.Matrix4();
const _arriba = new THREE.Vector3(0, 1, 0);
const _derecha = new THREE.Vector3();
const _alto = new THREE.Vector3();
const _balanceo = new THREE.Quaternion();
const _ejeZ = new THREE.Vector3(0, 0, 1);

const amortigua = (rigidez, dt) => 1 - Math.exp(-rigidez * dt);

export class Cine {
  /**
   * @param {THREE.PerspectiveCamera} tripode la cámara que mueven los juegos
   * @param {{vibrar: boolean}} ajustes preferencias del jugador
   */
  constructor(tripode, ajustes) {
    this.tripode = tripode;
    this.ajustes = ajustes;
    this.vista = tripode.clone();
    this._posicion = new THREE.Vector3();
    this._giro = new THREE.Quaternion();
    this.orbita = { centro: new THREE.Vector3(), radio: 8, altura: 3, vaiven: 0.5, ritmo: 0.45, azimut: 0, peso: 0, meta: 0, reloj: 0 };
    this.reinicia();
  }

  /** Entre partidas: sin efectos pendientes y con la vista lista para cortar al trípode. */
  reinicia() {
    this._cortar = true;
    this.trauma = 0;
    this._golpe = 0;
    this._velocidad = 0;
    this._velocidadMeta = 0;
    this._acerca = 0;
    this._acercaMeta = 0;
    this._acercaResto = 0;
    this._congelado = 0;
    this._lentaFactor = 1;
    this._lentaResto = 0;
    this._escalaDeTiempo = 1;
    this.orbita.peso = this.orbita.meta = 0;
  }

  // ------------------------------------------------------------ lo que piden los juegos

  /** Qué tan rápido va el jugador, de 0 a 1: abre el campo de visión. */
  velocidad(k) { this._velocidadMeta = Math.max(0, Math.min(1, k)); }

  /** Sacudida amortiguada. La fuerza va de 0 a 1. */
  sacude(fuerza) { this.trauma = Math.min(1, Math.max(this.trauma, fuerza)); }

  /** Golpe: sacudida, cierre brusco del campo de visión, un instante congelado y vibración del teléfono. */
  impacto(fuerza = 0.6) {
    this.sacude(fuerza);
    this._golpe = Math.max(this._golpe, 3.2 * fuerza);
    this.congela(0.05 + 0.07 * fuerza);
    this.vibra(Math.round(30 + 70 * fuerza));
  }

  /** Pausa de impacto: el juego se detiene `segundos` y sigue. */
  congela(segundos) { this._congelado = Math.max(this._congelado, segundos); }

  /** Cámara lenta: el juego corre a `factor` de su velocidad durante `segundos` reales. */
  lenta(factor = 0.35, segundos = 0.5) { this._lentaFactor = factor; this._lentaResto = segundos; }

  /** Acercamiento dramático de `grados` de campo de visión durante `segundos`. */
  acerca(grados = 8, segundos = 0.6) { this._acercaMeta = grados; this._acercaResto = segundos; }

  vibra(milisegundos) {
    if (!this.ajustes.vibrar || !navigator.vibrate) return;
    try { navigator.vibrate(milisegundos); } catch (error) { /* sin permiso para vibrar */ }
  }

  /**
   * Portada viva y celebración: la vista se mece alrededor de `centro` en vez de quedarse en el trípode.
   * Sin `centro`, toma el punto al que mira el trípode.
   */
  enfoca({ centro = null, radio = null, altura = null, vaiven = 0.5, ritmo = 0.45 } = {}) {
    const o = this.orbita, t = this.tripode;
    t.getWorldDirection(_adelante);
    if (centro) o.centro.copy(centro);
    else {
      // Donde la mirada del trípode toca el suelo; si mira al horizonte, un punto al frente.
      const alSuelo = _adelante.y < -0.05 ? (t.position.y - 1) / -_adelante.y : 12;
      o.centro.copy(t.position).addScaledVector(_adelante, Math.min(alSuelo, 30));
    }
    const dx = t.position.x - o.centro.x, dz = t.position.z - o.centro.z;
    o.azimut = Math.atan2(dx, dz);
    o.radio = radio ?? Math.max(4, Math.hypot(dx, dz) * 1.18);
    o.altura = altura ?? Math.max(1.2, t.position.y - o.centro.y + 1.2);
    o.vaiven = vaiven;
    o.ritmo = ritmo;
    o.reloj = 0;
    o.meta = 1;
  }

  /** La vista vuelve, con suavidad, a la cámara del juego. */
  suelta() { this.orbita.meta = 0; }

  // ------------------------------------------------------------ por cuadro

  /** Convierte el tiempo real en tiempo de juego (pausa de impacto y cámara lenta). */
  tiempoDeJuego(dtReal) {
    if (this._congelado > 0) { this._congelado -= dtReal; return 0; }
    let meta = 1;
    if (this._lentaResto > 0) { this._lentaResto -= dtReal; meta = this._lentaFactor; }
    this._escalaDeTiempo += (meta - this._escalaDeTiempo) * amortigua(14, dtReal);
    return dtReal * this._escalaDeTiempo;
  }

  /** Calcula la vista de este cuadro a partir del trípode y de los efectos vivos. */
  aplica(dtReal, tiempoReal) {
    const t = this.tripode, vista = this.vista, o = this.orbita;
    const corte = this._cortar || this._posicion.distanceTo(t.position) > SALTO_DE_CORTE;
    if (corte) {
      this._posicion.copy(t.position);
      this._giro.copy(t.quaternion);
      this._cortar = false;
    } else {
      this._posicion.lerp(t.position, amortigua(RIGIDEZ_DE_POSICION, dtReal));
      this._giro.slerp(t.quaternion, amortigua(RIGIDEZ_DE_GIRO, dtReal));
    }
    vista.position.copy(this._posicion);
    vista.quaternion.copy(this._giro);

    o.peso += (o.meta - o.peso) * amortigua(PESO_DE_ORBITA, dtReal);
    if (o.peso > 0.002) {
      o.reloj += dtReal;
      const angulo = o.azimut + Math.sin(o.reloj * o.ritmo) * o.vaiven;
      _posicionEnOrbita.set(o.centro.x + Math.sin(angulo) * o.radio, o.centro.y + o.altura, o.centro.z + Math.cos(angulo) * o.radio);
      _mira.lookAt(_posicionEnOrbita, o.centro, _arriba);
      _giroEnOrbita.setFromRotationMatrix(_mira);
      const peso = o.peso * o.peso * (3 - 2 * o.peso); // entra y sale sin tirones
      vista.position.lerp(_posicionEnOrbita, peso);
      vista.quaternion.slerp(_giroEnOrbita, peso);
    }

    // Campo de visión: se abre con la velocidad y se cierra con el golpe o el acercamiento.
    this._velocidad += (this._velocidadMeta - this._velocidad) * amortigua(3.5, dtReal);
    this._golpe *= Math.exp(-9 * dtReal);
    if (this._acercaResto > 0) this._acercaResto -= dtReal; else this._acercaMeta = 0;
    this._acerca += (this._acercaMeta - this._acerca) * amortigua(6, dtReal);
    const campo = campoParaPantalla(t.fov, t.aspect) + this._velocidad * APERTURA_AL_ACELERAR - this._golpe - this._acerca;
    if (Math.abs(campo - vista.fov) > 0.01 || vista.aspect !== t.aspect || vista.near !== t.near || vista.far !== t.far) {
      vista.fov = campo; vista.aspect = t.aspect; vista.near = t.near; vista.far = t.far;
      vista.updateProjectionMatrix();
    }

    // Sacudida: ondas suaves (no saltos al azar) que se apagan solas.
    if (this.trauma > 0.001) {
      const fuerza = this.trauma * this.trauma;
      _derecha.set(1, 0, 0).applyQuaternion(vista.quaternion);
      _alto.set(0, 1, 0).applyQuaternion(vista.quaternion);
      vista.position.addScaledVector(_derecha, Math.sin(tiempoReal * 47 + 1.3) * fuerza * SACUDIDA_MAXIMA);
      vista.position.addScaledVector(_alto, Math.sin(tiempoReal * 53 + 4.1) * fuerza * SACUDIDA_MAXIMA);
      vista.quaternion.multiply(_balanceo.setFromAxisAngle(_ejeZ, Math.sin(tiempoReal * 41) * fuerza * SACUDIDA_DE_GIRO));
      this.trauma = Math.max(0, this.trauma - CAIDA_DE_SACUDIDA * dtReal);
    }
    vista.updateMatrixWorld();
  }
}
