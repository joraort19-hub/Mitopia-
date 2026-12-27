// Mitopía · rendimiento: perfil de calidad, resolución que se ajusta sola y medidas para las pruebas.
//
// La meta es sostener 60 cuadros por segundo. En calidad «Automática» un gobernador mide cuánto tarda cada
// cuadro: si el equipo no alcanza, baja la resolución por pasos y, si aun así no llega, apaga primero el
// resplandor y después las sombras. Cuando el equipo va sobrado, la resolución vuelve a subir.

/** Lo que enciende cada nivel de calidad. `sombras` es el lado del mapa de sombras (0 = sin sombras). */
export const PERFILES = Object.freeze({
  alta: { nombre: 'alta', dprMax: 2, sombras: 2048, resplandor: true },
  media: { nombre: 'media', dprMax: 1.5, sombras: 1024, resplandor: true },
  baja: { nombre: 'baja', dprMax: 1, sombras: 0, resplandor: false },
});

const ESCALA_MINIMA = 0.6;
const PASO_AL_BAJAR = 0.14;
const PASO_AL_SUBIR = 0.08;
const CUADRO_LENTO = 1 / 48;   // por debajo de 48 cuadros por segundo hay que aflojar
const CUADRO_HOLGADO = 1 / 57; // por encima de 57 se puede volver a subir
const AGUANTE_LENTO = 1.2;     // segundos seguidos de lentitud antes de actuar
const AGUANTE_HOLGADO = 6;
const CUADRO_EN_AHORRO = 1 / 30;

/** Perfil con el que arranca la calidad «Automática», según lo que declara el equipo. */
function perfilInicial() {
  const nucleos = navigator.hardwareConcurrency || 4;
  const memoria = navigator.deviceMemory || 4;
  const densidad = window.devicePixelRatio || 1;
  if (nucleos >= 6 && memoria >= 6 && densidad >= 2) return 'alta';
  if (nucleos <= 2 || memoria <= 2) return 'baja';
  return 'media';
}

export class Rendimiento {
  /**
   * @param {object} ajustes preferencias del jugador ({calidad, ahorro})
   * @param {(perfil: object, escala: number) => void} alCambiar lo aplica el motor (resolución, sombras, resplandor)
   */
  constructor(ajustes, alCambiar) {
    this.ajustes = ajustes;
    this.alCambiar = alCambiar;
    this.escala = 1;
    this.mediaDeCuadro = 1 / 60;
    this._lento = 0;
    this._holgado = 0;
    this.perfil = { ...PERFILES.media };
    this.eligeCalidad(ajustes.calidad);
  }

  get automatica() { return this.ajustes.calidad === 'auto'; }

  /** Cambia el nivel de calidad (desde el menú de pausa) y lo aplica de inmediato. */
  eligeCalidad(calidad) {
    this.ajustes.calidad = calidad;
    this.perfil = { ...PERFILES[calidad === 'auto' ? perfilInicial() : calidad] };
    this.escala = 1;
    this._lento = this._holgado = 0;
    this.alCambiar(this.perfil, this.escala);
  }

  /**
   * En ahorro de batería se dibuja a 30 cuadros por segundo: dice si todavía no toca dibujar.
   * @param {number} desdeElUltimo segundos desde el último cuadro dibujado
   */
  saltaCuadro(desdeElUltimo) {
    return this.ajustes.ahorro && desdeElUltimo < CUADRO_EN_AHORRO - 0.004;
  }

  /** Anota lo que tardó un cuadro dibujado y, en calidad automática, ajusta resolución y efectos. */
  mide(dtCuadro) {
    this.mediaDeCuadro += (dtCuadro - this.mediaDeCuadro) * 0.08;
    if (!this.automatica || this.ajustes.ahorro) return;
    if (this.mediaDeCuadro > CUADRO_LENTO) { this._lento += dtCuadro; this._holgado = 0; }
    else if (this.mediaDeCuadro < CUADRO_HOLGADO) { this._holgado += dtCuadro; this._lento = 0; }
    else { this._lento = this._holgado = 0; }
    if (this._lento > AGUANTE_LENTO) this._afloja();
    else if (this._holgado > AGUANTE_HOLGADO && this.escala < 1) this._aprieta();
  }

  _afloja() {
    this._lento = 0;
    const perfil = this.perfil;
    if (this.escala > ESCALA_MINIMA) this.escala = Math.max(ESCALA_MINIMA, this.escala - PASO_AL_BAJAR);
    else if (perfil.resplandor) perfil.resplandor = false;
    else if (perfil.sombras > 0) perfil.sombras = 0;
    else return; // ya no queda nada que quitar
    this.alCambiar(perfil, this.escala);
  }

  _aprieta() {
    this._holgado = 0;
    this.escala = Math.min(1, this.escala + PASO_AL_SUBIR);
    this.alCambiar(this.perfil, this.escala);
  }

  get cuadrosPorSegundo() { return 1 / this.mediaDeCuadro; }
}
