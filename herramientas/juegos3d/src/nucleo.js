// Mitopía · motor de juegos 3D (WebGPU con respaldo WebGL2)
import * as THREE from 'three/webgpu';
import { pass } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';

export { THREE };

const LS = (() => { try { return window.localStorage; } catch (e) { return null; } })();
const qs = new URLSearchParams(location.search);

// ---------------------------------------------------------------- renderizador
async function prueba(r) {
  // Dibuja un cuadrito rojo y lo vuelve a leer: si no sale rojo, la tarjeta no sirve.
  const rt = new THREE.RenderTarget(4, 4);
  const sc = new THREE.Scene(); sc.background = new THREE.Color(1, 0, 0);
  r.setRenderTarget(rt); r.render(sc, new THREE.PerspectiveCamera()); r.setRenderTarget(null);
  const px = await Promise.race([
    r.readRenderTargetPixelsAsync(rt, 0, 0, 1, 1),
    new Promise((res) => setTimeout(() => res(null), 2500)),
  ]);
  rt.dispose();
  return !!(px && px[0] > 200 && px[1] < 60);
}

async function crearRender(canvas) {
  const quiereGL = qs.has('gl') || (LS && LS.getItem('mj_gl') === '1') || !navigator.gpu;
  const intenta = async (forceWebGL) => {
    const r = new THREE.WebGPURenderer({ canvas, antialias: true, alpha: false, forceWebGL, powerPreference: 'high-performance' });
    await r.init();
    if (!(await prueba(r))) { r.dispose(); throw new Error('prueba'); }
    return r;
  };
  if (!quiereGL) {
    try { return await intenta(false); } catch (e) { try { LS && LS.setItem('mj_gl', '1'); } catch (x) {} }
  }
  return intenta(true);
}

// ---------------------------------------------------------------- sonido (sintetizado, sin archivos)
export class Sonido {
  constructor() { this.on = true; this.musica = true; this.ctx = null; this.mus = null; }
  _c() {
    if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.master = this.ctx.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ctx.destination); } catch (e) { this.ctx = null; } }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  nota(f, t0 = 0, d = 0.15, tipo = 'sine', v = 0.15, desliza = 0) {
    if (!this.on) return; const c = this._c(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (desliza) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * desliza), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + d + 0.05);
  }
  ruido(d = 0.2, v = 0.12, filtro = 1200) {
    if (!this.on) return; const c = this._c(); if (!c) return;
    const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = 'lowpass'; f.frequency.value = filtro; g.gain.value = v;
    s.connect(f); f.connect(g); g.connect(this.master); s.start();
  }
  fx(k) {
    switch (k) {
      case 'punto': this.nota(1046, 0, 0.08, 'triangle', 0.12); this.nota(1568, 0.06, 0.12, 'triangle', 0.1); break;
      case 'brillo': [1319, 1568, 2093].forEach((f, i) => this.nota(f, i * 0.05, 0.12, 'sine', 0.08)); break;
      case 'salto': this.nota(440, 0, 0.18, 'square', 0.06, 2.2); break;
      case 'golpe': this.nota(160, 0, 0.25, 'sawtooth', 0.12, 0.4); this.ruido(0.15, 0.1, 600); break;
      case 'mal': this.nota(300, 0, 0.18, 'square', 0.08, 0.6); this.nota(200, 0.12, 0.25, 'square', 0.08, 0.6); break;
      case 'tic': this.nota(880, 0, 0.05, 'square', 0.05); break;
      case 'go': this.nota(1320, 0, 0.3, 'triangle', 0.14); break;
      case 'dado': for (let i = 0; i < 6; i++) this.ruido(0.04, 0.08, 2500 - i * 200); break;
      case 'gana': [523, 659, 784, 1046, 1318].forEach((f, i) => this.nota(f, i * 0.09, 0.3, 'triangle', 0.12)); break;
      case 'fanfarria': [523, 523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.nota(f, i * 0.11, 0.35, 'square', 0.07)); break;
      case 'pop': this.nota(620, 0, 0.08, 'sine', 0.14, 1.8); break;
      case 'fin': [784, 659, 523, 392].forEach((f, i) => this.nota(f, i * 0.12, 0.3, 'triangle', 0.1)); break;
      default: this.nota(660, 0, 0.1);
    }
  }
  tema(escala = [0, 4, 7, 11, 12, 7, 4, 2], base = 262, bpm = 104) {
    if (!this.musica || !this.on) return; const c = this._c(); if (!c) return;
    this.alto();
    const paso = 60 / bpm / 2; let i = 0; const self = this;
    const toca = () => {
      const f = base * Math.pow(2, escala[i % escala.length] / 12);
      self.nota(f, 0, paso * 0.9, 'triangle', 0.035);
      if (i % 4 === 0) self.nota(base / 2 * Math.pow(2, escala[(i / 4 | 0) % escala.length] / 12), 0, paso * 3, 'sine', 0.045);
      i++;
    };
    this.mus = setInterval(toca, paso * 1000);
  }
  alto() { if (this.mus) { clearInterval(this.mus); this.mus = null; } }
}

// ---------------------------------------------------------------- entrada
export class Entrada {
  constructor(el) {
    this.k = {}; this.toques = []; this.puntero = { x: 0, y: 0, abajo: false, nx: 0, ny: 0 };
    this.dedo0 = null; this.deslizo = null; this._cb = [];
    const map = { ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', ArrowUp: 'arriba', KeyW: 'arriba', ArrowDown: 'abajo', KeyS: 'abajo', Space: 'accion', Enter: 'accion' };
    addEventListener('keydown', (e) => { const m = map[e.code]; if (m) { if (!this.k[m]) this._emite({ tipo: 'tecla', k: m }); this.k[m] = true; e.preventDefault(); } });
    addEventListener('keyup', (e) => { const m = map[e.code]; if (m) { this.k[m] = false; e.preventDefault(); } });
    const pos = (e) => { const r = el.getBoundingClientRect(); this.puntero.x = e.clientX - r.left; this.puntero.y = e.clientY - r.top; this.puntero.nx = (this.puntero.x / r.width) * 2 - 1; this.puntero.ny = -(this.puntero.y / r.height) * 2 + 1; };
    el.addEventListener('pointerdown', (e) => { pos(e); this.puntero.abajo = true; this.dedo0 = { x: e.clientX, y: e.clientY, t: performance.now() }; this._emite({ tipo: 'toque', nx: this.puntero.nx, ny: this.puntero.ny, x: this.puntero.x, y: this.puntero.y }); try { el.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
    el.addEventListener('pointermove', (e) => { pos(e); });
    const suelta = (e) => {
      pos(e); this.puntero.abajo = false;
      if (this.dedo0) { const dx = e.clientX - this.dedo0.x, dy = e.clientY - this.dedo0.y; if (Math.hypot(dx, dy) > 40 && performance.now() - this.dedo0.t < 600) { const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'der' : 'izq') : (dy > 0 ? 'abajo' : 'arriba'); this._emite({ tipo: 'desliza', d }); } }
      this.dedo0 = null; this._emite({ tipo: 'suelta' });
    };
    el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta);
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  on(cb) { this._cb.push(cb); }
  _emite(ev) { for (const cb of this._cb) try { cb(ev); } catch (e) { console.error(e); } }
  limpia() { this._cb = []; }
}

// ---------------------------------------------------------------- interfaz (HUD)
export class Hud {
  constructor(raiz) {
    this.raiz = raiz;
    raiz.innerHTML = '<div class="hud-sup"><div class="chip" id="h-pts"><i>★</i><b>0</b></div><div class="chip" id="h-extra" hidden></div><div class="chip" id="h-tiempo" hidden><i>⏱</i><b>0</b></div><div class="chip" id="h-vidas" hidden></div></div><div id="h-centro"></div><div id="h-aviso"></div><div id="h-ayuda"></div><button id="h-pant" title="Pantalla completa" aria-label="Pantalla completa">⛶</button><button id="h-son" title="Sonido" aria-label="Sonido">♪</button>';
    this.$ = (s) => raiz.querySelector(s);
    this.$('#h-pant').onclick = () => { const d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen().catch(() => {}); };
  }
  puntos(n) { const v = Math.floor(n); if (v === this._pv) return; this._pv = v; this.$('#h-pts b').textContent = v.toLocaleString('es-MX'); const c = this.$('#h-pts'); c.classList.remove('late'); void c.offsetWidth; c.classList.add('late'); }
  tiempo(s) { const e = this.$('#h-tiempo'); e.hidden = s == null; if (s != null) { e.querySelector('b').textContent = Math.max(0, Math.ceil(s)); e.classList.toggle('urge', s < 6); } }
  vidas(n, max = 3) { const e = this.$('#h-vidas'); e.hidden = n == null; if (n != null) e.innerHTML = '<i>' + '♥'.repeat(Math.max(0, n)) + '<s>' + '♥'.repeat(Math.max(0, max - n)) + '</s></i>'; }
  extra(html) { const e = this.$('#h-extra'); e.hidden = !html; e.innerHTML = html || ''; }
  ayuda(t) { const e = this.$('#h-ayuda'); e.textContent = t || ''; e.classList.toggle('ver', !!t); }
  aviso(t, cls = '') { const e = this.$('#h-aviso'); const d = document.createElement('div'); d.className = 'flota ' + cls; d.textContent = t; e.appendChild(d); setTimeout(() => d.remove(), 1300); }
  flotaEn(t, x, y, cls = '') { const d = document.createElement('div'); d.className = 'flota-xy ' + cls; d.textContent = t; d.style.left = x + 'px'; d.style.top = y + 'px'; this.raiz.appendChild(d); setTimeout(() => d.remove(), 1000); }
  centro(html) { this.$('#h-centro').innerHTML = html || ''; this.$('#h-centro').classList.toggle('ver', !!html); }
  async cuenta(son) {
    for (const n of ['3', '2', '1']) { this.centro('<div class="cuenta">' + n + '</div>'); son.fx('tic'); await espera(650); }
    this.centro('<div class="cuenta go">¡Ya!</div>'); son.fx('go'); await espera(500); this.centro('');
  }
}

export const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- motor
export class Motor {
  constructor() {
    this.canvas = document.getElementById('lienzo');
    this.hud = new Hud(document.getElementById('hud'));
    this.son = new Sonido();
    this.ent = new Entrada(this.canvas);
    this.escena = new THREE.Scene();
    this.camara = new THREE.PerspectiveCamera(55, 4 / 3, 0.1, 400);
    this.reloj = new THREE.Clock();
    this.activos = []; this.tiempo = 0; this.pausa = false; this.temblor = 0;
    this.calidad = Math.min(2, window.devicePixelRatio || 1) >= 2 && navigator.hardwareConcurrency >= 6 ? 2 : 1;
    if (qs.has('baja')) this.calidad = 0;
  }
  async init() {
    this.render = await crearRender(this.canvas);
    this.backend = this.render.backend && this.render.backend.isWebGPUBackend ? 'webgpu' : 'webgl2';
    if (this.backend === 'webgpu') this.render.onDeviceLost = () => { try { LS && LS.setItem('mj_gl', '1'); } catch (e) {} if (!qs.has('nogl')) location.reload(); };
    document.documentElement.dataset.backend = this.backend;
    this.render.toneMapping = THREE.NeutralToneMapping;
    this.render.toneMappingExposure = 0.95;
    this.render.shadowMap.enabled = this.calidad > 0;
    this.render.shadowMap.type = THREE.PCFSoftShadowMap;
    this._tam();
    addEventListener('resize', () => this._tam());
    this.ponerPost(true);
    document.addEventListener('visibilitychange', () => { this.pausa = document.hidden; if (document.hidden) this.son.alto(); });
    return this;
  }
  ponerPost(bloomOn = true, fuerza = 0.32, umbral = 0.96) {
    this.post = null;
    if (!bloomOn || this.calidad === 0) return;
    try {
      const p = new THREE.RenderPipeline(this.render);
      const sp = pass(this.escena, this.camara);
      const col = sp.getTextureNode('output');
      p.outputNode = col.add(bloom(col, fuerza, 0.45, umbral));
      this.post = p;
    } catch (e) { console.warn('sin post', e); this.post = null; }
  }
  _tam() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, this.calidad === 2 ? 2 : 1.5);
    this.render.setPixelRatio(dpr);
    this.render.setSize(w, h, false);
    this.camara.aspect = w / h; this.camara.updateProjectionMatrix();
    this.ancho = w; this.alto = h;
  }
  agrega(o) { this.activos.push(o); return o; }
  quita(o) { const i = this.activos.indexOf(o); if (i >= 0) this.activos.splice(i, 1); }
  sacude(f = 0.3) { this.temblor = Math.max(this.temblor, f); }
  aPantalla(v3) { const v = v3.clone().project(this.camara); return { x: (v.x + 1) / 2 * this.ancho, y: (1 - v.y) / 2 * this.alto }; }
  rayo(nx, ny) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(nx, ny), this.camara); return r; }
  bucle(cb) {
    this.cb = cb;
    this.render.setAnimationLoop(() => {
      let dt = Math.min(0.05, this.reloj.getDelta());
      if (this.pausa) dt = 0;
      this.tiempo += dt;
      if (dt > 0) {
        try { this.cb && this.cb(dt, this.tiempo); } catch (e) { console.error(e); this.error && this.error(e); }
        for (let i = this.activos.length - 1; i >= 0; i--) { const a = this.activos[i]; if (a.update && a.update(dt, this.tiempo) === false) this.activos.splice(i, 1); }
      }
      let off = null;
      if (this.temblor > 0.001) { off = new THREE.Vector3((Math.random() - 0.5) * this.temblor, (Math.random() - 0.5) * this.temblor, 0); this.camara.position.add(off); this.temblor *= 0.88; }
      if (this.post) this.post.render(); else this.render.render(this.escena, this.camara);
      if (off) this.camara.position.sub(off);
    });
  }
  alto() { this.render.setAnimationLoop(null); this.son.alto(); }
}
