// Mitopía · sonido sintetizado con Web Audio (sin archivos): efectos y un tema que crece con la racha.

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

/** Capas que se suman al tema según la racha (0 = solo melodía y bajo). */
export const CAPAS_MAXIMAS = 3;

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
    const oscilador = ctx.createOscillator(), ganancia = ctx.createGain(), t = ctx.currentTime + cuando;
    oscilador.type = onda;
    oscilador.frequency.setValueAtTime(frecuencia, t);
    if (desliza) oscilador.frequency.exponentialRampToValueAtTime(Math.max(30, frecuencia * desliza), t + dura);
    ganancia.gain.setValueAtTime(0.0001, t);
    ganancia.gain.exponentialRampToValueAtTime(volumen, t + 0.012);
    ganancia.gain.exponentialRampToValueAtTime(0.0001, t + dura);
    oscilador.connect(ganancia);
    ganancia.connect(this.master);
    oscilador.start(t);
    oscilador.stop(t + dura + 0.05);
  }

  /** El ruido de cada duración se genera una vez y se reutiliza. */
  _bufferDeRuido(ctx, dura) {
    const clave = Math.round(dura * 1000);
    let buffer = this._ruidos.get(clave);
    if (!buffer) {
      const n = Math.floor(ctx.sampleRate * dura);
      buffer = ctx.createBuffer(1, n, ctx.sampleRate);
      const datos = buffer.getChannelData(0);
      for (let i = 0; i < n; i++) datos[i] = (Math.random() * 2 - 1) * (1 - i / n);
      this._ruidos.set(clave, buffer);
    }
    return buffer;
  }

  ruido(dura = 0.2, volumen = 0.12, corte = 1200) {
    if (!this.on) return;
    const ctx = this._contexto();
    if (!ctx) return;
    const fuente = ctx.createBufferSource(), filtro = ctx.createBiquadFilter(), ganancia = ctx.createGain();
    fuente.buffer = this._bufferDeRuido(ctx, dura);
    filtro.type = 'lowpass';
    filtro.frequency.value = corte;
    ganancia.gain.value = volumen;
    fuente.connect(filtro);
    filtro.connect(ganancia);
    ganancia.connect(this.master);
    fuente.start();
  }

  fx(nombre) {
    const efecto = EFECTOS[nombre];
    if (efecto) efecto(this); else this.nota(660, 0, 0.1);
  }

  /** Arranca el tema del juego: una escala (en semitonos), su nota base y su tempo. */
  tema(escala = [0, 4, 7, 11, 12, 7, 4, 2], base = 262, bpm = 104) {
    this._tema = { escala, base, paso: 60 / bpm / 2, i: 0, falta: 0 };
  }

  alto() { this._tema = null; this.capas = 0; }

  /** Avanza el tema con el reloj del juego: en pausa calla y en cámara lenta se estira. */
  avanza(dt) {
    const tema = this._tema;
    if (!tema || !this.musica || !this.on) return;
    tema.falta -= dt;
    while (tema.falta <= 0) {
      this._tocaPaso(tema);
      tema.i++;
      tema.falta += tema.paso;
    }
  }

  _tocaPaso(tema) {
    const { escala, base, paso, i } = tema;
    const grado = (n) => Math.pow(2, escala[n % escala.length] / 12);
    this.nota(base * grado(i), 0, paso * 0.9, 'triangle', 0.035);
    if (i % 4 === 0) this.nota((base / 2) * grado(Math.floor(i / 4)), 0, paso * 3, 'sine', 0.045);
    if (this.capas >= 1 && i % 2 === 1) this.ruido(0.05, 0.03, 6000);
    if (this.capas >= 2 && i % 2 === 0) this.nota(base * 2 * grado(i + 2), 0, paso * 0.6, 'sine', 0.022);
    if (this.capas >= 3) this.nota(base * 1.5 * grado(i), 0, paso * 0.45, 'square', 0.012);
  }
}
