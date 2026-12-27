// Mitopía · motor de juegos 3D (WebGPU con respaldo WebGL2).
//
// El motor une las piezas de `motor/` y lleva el bucle del juego. Cada cuadro, en este orden:
//   1. tiempo de juego (pausa de impacto y cámara lenta)   4. matrices de la escena y lotes
//   2. lógica del juego y de sus actores                    5. dibujo
//   3. música, partículas y cámara de cine                  6. medida de rendimiento
import * as THREE from 'three/webgpu';
import { pass, screenUV } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { guardaAjustes, leeAjustes } from './motor/ajustes.js';
import { Cine } from './motor/cine.js';
import { Entrada } from './motor/entrada.js';
import { Hud, espera } from './motor/hud.js';
import { Lotes } from './motor/lotes.js';
import { ASPECTO_DE_DISENO } from './motor/pantalla.js';
import { Particulas } from './motor/particulas.js';
import { liberaEscena } from './motor/recursos.js';
import { creaRender, recuerdaSoloGL } from './motor/render.js';
import { Rendimiento } from './motor/rendimiento.js';
import { Sonido } from './motor/sonido.js';

export { THREE, espera };

const PASO_MAXIMO = 0.05; // segundos: si la pestaña se durmió, el juego no «salta»
const RESPLANDOR = { fuerza: 0.32, radio: 0.45, umbral: 0.96 }; // solo brilla lo que de verdad emite luz

const _proyectado = new THREE.Vector3();
const _enPantalla = { x: 0, y: 0 };
const _puntero = new THREE.Vector2();
const _deDiseno = new THREE.PerspectiveCamera();   // el trípode, visto en la pantalla para la que se compone
const _suelo = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

export class Motor {
  constructor() {
    this.canvas = document.getElementById('lienzo');
    this.ajustes = leeAjustes();
    this.hud = new Hud(document.getElementById('hud'));
    this.son = new Sonido();
    this.alPedirPausa = () => {};
    this.ent = new Entrada(this.canvas, () => this.alPedirPausa());
    this.escena = new THREE.Scene();
    this.escena.matrixWorldAutoUpdate = false; // el bucle actualiza las matrices una sola vez por cuadro
    this.camara = new THREE.PerspectiveCamera(55, 4 / 3, 0.1, 400);
    this.cine = new Cine(this.camara, this.ajustes);
    this.vista = this.cine.vista;
    this.lotes = new Lotes(this.escena);
    this.activos = [];
    this.tiempo = 0;
    this.tiempoReal = 0;
    this.ritmo = 1;         // cuánto más rápido corre el tiempo de juego (los pisos altos de la Escalada)
    this.pausa = false;
    this.sol = this.domo = this.hemi = null;
    this.post = null;       // pase de pantalla completa: { tuberia, escena, resplandor }
    this._deforma = null;   // ver ponDeformacion
    this._rayo = new THREE.Raycaster();
    this._rayo.layers.enableAll(); // también alcanza a las mallas que se dibujan por lote
    this._ultimoCuadro = 0;
    this._redibuja = true;
    /** Si se pone, se llama una vez justo después de dibujar el siguiente cuadro (para la foto final). */
    this.alDibujar = null;
    /** Si se pone, recibe el error cuando la lógica de un juego falla dentro del bucle. */
    this.alFallar = null;
  }

  async init() {
    this.render = await creaRender(this.canvas);
    this.backend = this.render.backend && this.render.backend.isWebGPUBackend ? 'webgpu' : 'webgl2';
    if (this.backend === 'webgpu') this.render.onDeviceLost = () => { recuerdaSoloGL(); location.reload(); };
    document.documentElement.dataset.backend = this.backend;
    this.render.toneMapping = THREE.NeutralToneMapping; // respeta los colores de las ilustraciones
    this.render.toneMappingExposure = 0.95;
    this.render.shadowMap.type = THREE.PCFSoftShadowMap;
    this.particulas = new Particulas(this);
    this.rendimiento = new Rendimiento(this.ajustes, (perfil, escala) => this._aplicaCalidad(perfil, escala));
    addEventListener('resize', () => this._ajustaTamano());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.alPedirPausa(); });
    return this;
  }

  // ------------------------------------------------------------ calidad y tamaño

  /** Nivel de calidad vigente como número, para quien solo necesita saber si hay sombras (0 = sin ellas). */
  get calidad() { return this.rendimiento.perfil.sombras > 0 ? (this.rendimiento.perfil.dprMax >= 2 ? 2 : 1) : 0; }

  _aplicaCalidad(perfil, escala) {
    this.render.shadowMap.enabled = perfil.sombras > 0;
    if (this.sol) this._ajustaSombraDelSol();
    this._preparaResplandor(perfil.resplandor);
    this._densidad = Math.min(window.devicePixelRatio || 1, perfil.dprMax) * escala;
    this._ajustaTamano();
  }

  _ajustaSombraDelSol() {
    const lado = this.rendimiento.perfil.sombras, sol = this.sol;
    sol.castShadow = lado > 0 && sol.userData.proyecta !== false;
    if (sol.castShadow && sol.shadow.mapSize.x !== lado) {
      sol.shadow.mapSize.set(lado, lado);
      if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; }
    }
  }

  /**
   * El pase de pantalla completa: el resplandor (bloom) y, si el juego la pidió, la imagen que tiembla.
   * Solo se arma si el perfil de calidad lo permite.
   */
  _preparaResplandor(encendido) {
    if (!encendido) { this._sueltaElPase(); return; }
    if (this.post) return;
    try {
      const tuberia = new THREE.RenderPipeline(this.render);
      const escena = pass(this.escena, this.vista);
      let color = escena.getTextureNode('output');
      if (this._deforma) color = color.sample(this._deforma(screenUV));
      const resplandor = bloom(color, RESPLANDOR.fuerza, RESPLANDOR.radio, RESPLANDOR.umbral);
      tuberia.outputNode = color.add(resplandor);
      this.post = { tuberia, escena, resplandor };
    } catch (error) {
      console.warn('Sin resplandor:', error);
      this.post = null;
    }
  }

  _sueltaElPase() {
    if (!this.post) return;
    const { tuberia, escena, resplandor } = this.post;
    resplandor.dispose();
    escena.dispose();
    tuberia.dispose();
    this.post = null;
  }

  _ajustaTamano() {
    const ancho = this.canvas.clientWidth || innerWidth, alto = this.canvas.clientHeight || innerHeight;
    this.render.setPixelRatio(this._densidad);
    this.render.setSize(ancho, alto, false);
    this.camara.aspect = ancho / alto;
    this.camara.updateProjectionMatrix();
    this.ancho = ancho;
    this.alto = alto;
    this._redibuja = true;
  }

  /** Aplica y guarda los ajustes que el jugador cambió en el menú de pausa. */
  cambiaAjustes(ajustes) {
    Object.assign(this.ajustes, ajustes);
    guardaAjustes(this.ajustes);
    this.rendimiento.eligeCalidad(this.ajustes.calidad);
  }

  // ------------------------------------------------------------ escena y utilidades para los juegos

  /** El sol de la escena lo pone cada juego (kit.ambiente); el motor le ajusta la sombra según la calidad. */
  ponSol(sol, domo, hemi) {
    this.sol = sol;
    this.domo = domo;
    this.hemi = hemi;
    this._ajustaSombraDelSol();
  }

  /**
   * Hace temblar la imagen final (aire caliente, agua, espejismo). `deforma` recibe el punto de la pantalla (nodo
   * de dos números, de 0 a 1) y devuelve de qué punto tomar el color; `null` la deja quieta.
   * Viaja en el pase de pantalla completa, así que en la calidad más baja no se ve: el juego sigue igual.
   */
  ponDeformacion(deforma) {
    if (deforma === this._deforma) return;
    this._deforma = deforma;
    this._sueltaElPase();
    this._preparaResplandor(this.rendimiento.perfil.resplandor);
    this._redibuja = true;
  }

  agrega(actor) { this.activos.push(actor); return actor; }

  quita(actor) {
    const i = this.activos.indexOf(actor);
    if (i >= 0) this.activos.splice(i, 1);
  }

  sacude(fuerza = 0.3) { this.cine.sacude(Math.min(1, fuerza * 2)); }

  /** Punto del mundo a píxeles del lienzo. Devuelve siempre el mismo objeto: léelo de inmediato. */
  aPantalla(punto) {
    _proyectado.copy(punto).project(this.vista);
    _enPantalla.x = ((_proyectado.x + 1) / 2) * this.ancho;
    _enPantalla.y = ((1 - _proyectado.y) / 2) * this.alto;
    return _enPantalla;
  }

  /** Rayo desde la cámara que se dibuja hacia un punto de la pantalla (−1 a 1). Se reutiliza: no lo guardes. */
  rayo(nx, ny) {
    this._rayo.setFromCamera(_puntero.set(nx, ny), this.vista);
    return this._rayo;
  }

  /**
   * El punto del suelo (y = 0) que se ve en ese lugar de la pantalla de diseño, con el trípode como está ahora.
   * `nx` y `ny` van de −1 a 1, de izquierda a derecha y de abajo a arriba. Sirve para componer por lo que se ve
   * («la mascota, abajo a la izquierda») y no por coordenadas del mundo: así nada queda fuera de cuadro.
   * Lo deja en `destino` y lo devuelve; si en ese lugar se ve el cielo, devuelve null.
   */
  sueloEn(nx, ny, destino) {
    this._rayo.setFromCamera(_puntero.set(nx, ny), this._camaraDeDiseno());
    return this._rayo.ray.intersectPlane(_suelo, destino);
  }

  /**
   * En qué lugar de la pantalla de diseño se ve ese punto del mundo, con el trípode como está ahora: `x` y `y` de
   * −1 a 1 (fuera de ese tramo, no se ve). Es la pregunta contraria a `sueloEn`. Lo deja en `destino` y lo devuelve.
   */
  enDiseno(punto, destino) {
    return destino.copy(punto).project(this._camaraDeDiseno());
  }

  /** El trípode, con la forma de la pantalla de diseño en vez de la del lienzo. Se reutiliza: no lo guardes. */
  _camaraDeDiseno() {
    const tripode = this.camara;
    _deDiseno.fov = tripode.fov; _deDiseno.aspect = ASPECTO_DE_DISENO; _deDiseno.near = tripode.near; _deDiseno.far = tripode.far;
    _deDiseno.updateProjectionMatrix();
    _deDiseno.position.copy(tripode.position);
    _deDiseno.quaternion.copy(tripode.quaternion);
    _deDiseno.updateMatrixWorld();
    return _deDiseno;
  }

  /** Entre partidas: escena vacía y recursos liberados; lo que es del motor se repone. */
  limpia() {
    this.activos.length = 0;
    this.ent.limpia();
    this.son.alto();
    this.hud.reinicia();
    liberaEscena(this.escena);
    this.ponDeformacion(null);
    this.sol = this.domo = this.hemi = null;
    this.lotes.reinicia();
    this.particulas.reinicia();
    this.cine.reinicia();
    this.camara.fov = 55;
    this.camara.position.set(0, 0, 0);
    this.camara.rotation.set(0, 0, 0);
    this.camara.updateProjectionMatrix();
    this.tiempo = 0;
    this.ritmo = 1;
    this.pausa = false;
    this._redibuja = true;
  }

  // ------------------------------------------------------------ bucle

  /** Arranca el bucle. `logica(dt, tiempo)` es la lógica del juego en curso; se puede cambiar con `this.logica`. */
  bucle(logica) {
    this.logica = logica;
    this._ultimoCuadro = performance.now();
    this.render.setAnimationLoop(() => this._cuadro());
  }

  _cuadro() {
    const ahora = performance.now();
    const dtReal = Math.min(0.25, (ahora - this._ultimoCuadro) / 1000);
    if (this.rendimiento.saltaCuadro(dtReal) && !this._redibuja) return;
    this._ultimoCuadro = ahora;
    if (this.pausa && !this._redibuja) return; // en pausa no se gasta batería dibujando lo mismo
    const dtCuadro = this.pausa ? 0 : Math.min(PASO_MAXIMO, dtReal);
    this.tiempoReal += dtCuadro;

    // Con ritmo, el paso sigue acotado: en un equipo lento el juego se acelera menos, pero nada atraviesa nada.
    const dt = Math.min(PASO_MAXIMO, this.cine.tiempoDeJuego(dtCuadro) * this.ritmo);
    this.tiempo += dt;
    if (dt > 0) {
      try { if (this.logica) this.logica(dt, this.tiempo); } catch (error) { console.error(error); if (this.alFallar) this.alFallar(error); }
      const activos = this.activos;
      for (let i = activos.length - 1; i >= 0; i--) {
        if (activos[i].update && activos[i].update(dt, this.tiempo) === false) activos.splice(i, 1);
      }
    }
    this.son.avanza(dt);
    this.particulas.update();
    this.cine.aplica(dtCuadro, this.tiempoReal);

    this.escena.updateMatrixWorld();
    this.lotes.sincroniza();
    if (this.post) this.post.tuberia.render(); else this.render.render(this.escena, this.vista);
    this._redibuja = false;
    if (this.alDibujar) { const avisa = this.alDibujar; this.alDibujar = null; avisa(this.canvas); }
    if (!this.pausa) this.rendimiento.mide(dtReal);
  }

  detiene() {
    this.render.setAnimationLoop(null);
    this.son.alto();
  }

  /** Medidas del último cuadro, para las pruebas de presupuesto. */
  medidas() {
    const info = this.render.info.render, rendimiento = this.rendimiento;
    return {
      llamadas: info.drawCalls,
      triangulos: info.triangles,
      cuadrosPorSegundo: Math.round(rendimiento.cuadrosPorSegundo),
      escala: rendimiento.escala,
      perfil: rendimiento.perfil.nombre,
      lotes: this.lotes.lista.length,
      geometrias: this.render.info.memory.geometries,
      texturas: this.render.info.memory.textures,
    };
  }
}
