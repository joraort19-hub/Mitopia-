// Mitopía · sonido sintetizado con Web Audio (sin archivos): efectos y el tema de la tierra, que crece con la racha.
//
// El tema no se escribe aquí: es el del paisaje sonoro del sitio (../../../paisaje-sonoro), el mismo que suena en el
// mapa y en los edificios de esa tierra. En un juego se oyen sus tres capas y la racha le suma adornos.
import { ruidoDe, suenaNota, suenaRuido } from '../../../paisaje-sonoro/src/bocina.js';
import { ADORNOS, PROFUNDIDAD, partituraDe, pasoDelReloj } from '../../../paisaje-sonoro/src/partitura.js';

const EFECTOS = {
  punto: (s) => { s.nota(1046, 0, 0.08, 'triangle', 0.12); s.nota(1568, 0.06, 0.12, 'triangle', 0.1); },
  brillo: (s) => [1319, 1568, 2093].forEach((f, i) => s.nota(f, i * 0.05, 0.12, 'sine', 0.08)),
  salto: (s) => s.nota(440, 0, 0.18, 'square', 0.06, 2.2),
  golpe: (s) => { s.nota(160, 0, 0.25, 'sawtooth', 0.12, 0.4); s.ruido(0.15, 0.1, 600); },
  mal: (s) => { s.nota(300, 0, 0.18, 'square', 0.08, 0.6); s.nota(200, 0.12, 0.25, 'square', 0.08, 0.6); },
  tic: (s) => s.nota(880, 0, 0.05, 'square', 0.05),
  go: (s) => s.nota(1320, 0, 0.3, 'triangle', 0.14),
  dado: (s) => { for (let i = 0; i < 6; i++) s.ruido(0.04, 0.08, 2500 - i * 200); },
  gana: (s) => [523, 659, 784, 1046, 1318].forEach((f, i) => s.nota(f, i * 0.09, 0.3, 'triangle', 0.12)),
  fanfarria: (s) => [523, 523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => s.nota(f, i * 0.11, 0.35, 'square', 0.07)),
  pop: (s) => s.nota(620, 0, 0.08, 'sine', 0.14, 1.8),
  fin: (s) => [784, 659, 523, 392].forEach((f, i) => s.nota(f, i * 0.12, 0.3, 'triangle', 0.1)),
  cerca: (s) => { s.nota(880, 0, 0.1, 'sine', 0.07, 1.5); s.ruido(0.12, 0.05, 3200); },
  racha: (s) => [784, 988, 1175].forEach((f, i) => s.nota(f, i * 0.06, 0.14, 'triangle', 0.09)),
};

/** Adornos que la racha le suma al tema (0 = el tema tal cual: base, melodía y ritmo). */
export const CAPAS_MAXIMAS = ADORNOS;

export class Sonido {
  constructor() {
    this.on = true;
    this.musica = true;
    this.capas = 0;
    this.ctx = null;
    this.master = null;
    this._tema = null;
    this._ruidos = new Map();
  }

  /** El contexto de audio se crea con el primer sonido (los navegadores piden un gesto del jugador antes). */
  _contexto() {
    if (!this.ctx) {
      try {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.5;
        this.master.connect(this.ctx.destination);
      } catch (error) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  nota(frecuencia, cuando = 0, dura = 0.15, onda = 'sine', volumen = 0.15, desliza = 0) {
    if (!this.on) return;
    const ctx = this._contexto();
    if (!ctx) return;
    suenaNota(ctx, this.master, ctx.currentTime + cuando, frecuencia, dura, onda, volumen, desliza);
  }

  ruido(dura = 0.2, volumen = 0.12, corte = 1200) {
    if (!this.on) return;
    const ctx = this._contexto();
    if (!ctx) return;
    suenaRuido(ctx, this.master, ctx.currentTime, ruidoDe(ctx, this._ruidos, dura), volumen, corte);
  }

  fx(nombre) {
    const efecto = EFECTOS[nombre];
    if (efecto) efecto(this); else this.nota(660, 0, 0.1);
  }

  /**
   * Arranca el tema de una tierra (el id que usa el sitio: 'isla', 'aurora'…). Entra en el paso que va sonando en
   * el mundo, así que al llegar del mapa la música sigue y no vuelve a empezar.
   */
  tema(tierra) {
    const partitura = partituraDe(tierra);
    this._tema = { tierra, partitura, i: pasoDelReloj(partitura, Date.now()), falta: 0 };
  }

  /** Lo que va sonando del tema ({ tierra, paso }), o null si el juego no lleva tema. Lo leen las pruebas. */
  get sonando() { return this._tema && { tierra: this._tema.tierra, paso: this._tema.i }; }

  alto() { this._tema = null; this.capas = 0; }

  /** Avanza el tema con el reloj del juego: en pausa calla y en cámara lenta se estira. */
  avanza(dt) {
    const tema = this._tema;
    if (!tema || !this.musica || !this.on) return;
    tema.falta -= dt;
    while (tema.falta <= 0) {
      this._tocaPaso(tema);
      tema.i = (tema.i + 1) % tema.partitura.pasos.length;
      tema.falta += tema.partitura.paso;
    }
  }

  _tocaPaso(tema) {
    const profundidad = PROFUNDIDAD.juego + this.capas;
    for (const sonido of tema.partitura.pasos[tema.i]) {
      if (sonido.capa >= profundidad) continue;
      if (sonido.ruido) this.ruido(sonido.dura, sonido.volumen, sonido.corte);
      else this.nota(sonido.frecuencia, 0, sonido.dura, sonido.onda, sonido.volumen, sonido.desliza);
    }
  }
}
