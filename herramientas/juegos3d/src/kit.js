// Mitopía · piezas compartidas: materiales, decorados, partículas y criaturas
import { THREE } from './nucleo.js';

// ---------------------------------------------------------------- materiales con sombreado de caricatura
let _grad = null;
function gradiente() {
  if (_grad) return _grad;
  const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 235, 235, 235, 255, 255, 255, 255, 255]);
  _grad = new THREE.DataTexture(d, 4, 1, THREE.RGBAFormat);
  _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true;
  return _grad;
}
const _mats = new Map();
export function toon(color, op = {}) {
  const k = color + JSON.stringify(op);
  if (!op.unico && _mats.has(k)) return _mats.get(k);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: gradiente(), ...op.extra });
  if (op.emisivo) { m.emissive = new THREE.Color(op.emisivo); m.emissiveIntensity = op.intensidad ?? 1; }
  if (op.transparente) { m.transparent = true; m.opacity = op.opacidad ?? 0.7; }
  if (!op.unico) _mats.set(k, m);
  return m;
}
export function brillante(color, intensidad = 2.2) {
  return new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensidad), toneMapped: false });
}

// ---------------------------------------------------------------- texturas pintadas en canvas
export function texCanvas(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  pinta(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
let _suave = null;
export function texSuave() {
  return _suave || (_suave = texCanvas(64, 64, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  }));
}
let _estrella = null;
export function texEstrella() {
  return _estrella || (_estrella = texCanvas(64, 64, (g) => {
    g.translate(32, 32); g.fillStyle = '#fff'; g.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 30, a = (i / 10) * Math.PI * 2 - Math.PI / 2; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); g.shadowColor = '#fff'; g.shadowBlur = 8; g.fill();
  }));
}
let _corazon = null;
export function texCorazon() {
  return _corazon || (_corazon = texCanvas(64, 64, (g) => {
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 54); g.bezierCurveTo(4, 34, 8, 8, 32, 20); g.bezierCurveTo(56, 8, 60, 34, 32, 54); g.fill();
  }));
}
export function texCielo(arriba, medio, abajo) {
  return texCanvas(16, 256, (g, w, h) => {
    const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, arriba); l.addColorStop(0.55, medio); l.addColorStop(1, abajo);
    g.fillStyle = l; g.fillRect(0, 0, w, h);
  });
}
export function texPatron(base, puntos, tam = 256, n = 40, r = 8, forma = 'circulo') {
  const t = texCanvas(tam, tam, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, tam, tam);
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      g.fillStyle = Array.isArray(puntos) ? puntos[i % puntos.length] : puntos;
      const x = rnd() * tam, y = rnd() * tam, rr = r * (0.5 + rnd());
      g.beginPath();
      if (forma === 'circulo') g.arc(x, y, rr, 0, 7); else { g.ellipse(x, y, rr * 1.8, rr * 0.6, rnd() * 3, 0, 7); }
      g.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// ---------------------------------------------------------------- escena base: cielo, luces, niebla
export function ambiente(m, op = {}) {
  const e = m.escena;
  const cielo = op.cielo || ['#7ec8ff', '#cdeaff', '#fff2fa'];
  const domo = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.MeshBasicMaterial({ map: texCielo(...cielo), side: THREE.BackSide, fog: false, depthWrite: false }));
  domo.renderOrder = -1; e.add(domo);
  e.fog = new THREE.Fog(op.niebla || cielo[1], op.cerca ?? 30, op.lejos ?? 120);
  const hemi = new THREE.HemisphereLight(op.luzCielo || 0xffffff, op.luzSuelo || 0xb9a3d6, (op.hemi ?? 1.6) * 0.75); e.add(hemi);
  const sol = new THREE.DirectionalLight(op.sol || 0xfff1dd, (op.solFuerza ?? 2.2) * 0.8);
  sol.position.set(...(op.solPos || [8, 18, 10]));
  if (m.calidad > 0 && op.sombras !== false) {
    sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); const s = op.sombraTam || 22;
    Object.assign(sol.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 80 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.02;
  }
  e.add(sol); e.add(sol.target);
  m.sol = sol; m.domo = domo; m.hemi = hemi;
  return { domo, sol, hemi };
}

export function suelo(m, color, op = {}) {
  const g = new THREE.PlaneGeometry(op.ancho || 200, op.largo || 200, 1, 1);
  const mat = op.map ? new THREE.MeshToonMaterial({ color, map: op.map, gradientMap: gradiente() }) : toon(color);
  const s = new THREE.Mesh(g, mat); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; s.position.y = op.y || 0;
  m.escena.add(s); return s;
}

// ---------------------------------------------------------------- decorados de figuras simples
const G = {
  esfera: new THREE.SphereGeometry(1, 20, 14), esferaB: new THREE.IcosahedronGeometry(1, 1), cono: new THREE.ConeGeometry(1, 1, 14), conoB: new THREE.ConeGeometry(1, 1, 7),
  cil: new THREE.CylinderGeometry(1, 1, 1, 16), caja: new THREE.BoxGeometry(1, 1, 1), toro: new THREE.TorusGeometry(1, 0.28, 12, 32), cap: new THREE.CapsuleGeometry(0.5, 1, 6, 12),
  dodeca: new THREE.DodecahedronGeometry(1, 0), octa: new THREE.OctahedronGeometry(1, 0), plano: new THREE.PlaneGeometry(1, 1),
};
export { G };
export function malla(geo, mat, pos = [0, 0, 0], esc = 1, sombra = true) {
  const o = new THREE.Mesh(typeof geo === 'string' ? G[geo] : geo, mat);
  o.position.set(...pos); if (Array.isArray(esc)) o.scale.set(...esc); else o.scale.setScalar(esc);
  o.castShadow = sombra; o.receiveShadow = sombra; return o;
}
export function arbol(tipo = 'pino', c1 = '#5cc98a', c2 = '#8a5a3c', s = 1) {
  const g = new THREE.Group();
  g.add(malla('cil', toon(c2), [0, 0.5 * s, 0], [0.18 * s, 1 * s, 0.18 * s]));
  if (tipo === 'pino') { for (let i = 0; i < 3; i++) g.add(malla('cono', toon(c1), [0, (1.1 + i * 0.7) * s, 0], [(1.1 - i * 0.28) * s, 1.1 * s, (1.1 - i * 0.28) * s])); }
  else if (tipo === 'bola') { g.add(malla('esferaB', toon(c1), [0, 1.6 * s, 0], 0.9 * s)); g.add(malla('esferaB', toon(c1), [0.5 * s, 1.3 * s, 0.2 * s], 0.6 * s)); g.add(malla('esferaB', toon(c1), [-0.45 * s, 1.35 * s, -0.1 * s], 0.55 * s)); }
  else if (tipo === 'palmera') { g.children[0].scale.set(0.14 * s, 2.4 * s, 0.14 * s); g.children[0].position.y = 1.2 * s; for (let i = 0; i < 6; i++) { const h = malla('esfera', toon(c1), [0, 2.4 * s, 0], [1.2 * s, 0.12 * s, 0.35 * s]); h.rotation.y = (i / 6) * Math.PI * 2; h.rotation.z = -0.35; h.geometry = G.esfera; h.position.x = Math.cos(h.rotation.y) * 0.6 * s; h.position.z = -Math.sin(h.rotation.y) * 0.6 * s; g.add(h); } }
  else if (tipo === 'dulce') { g.children[0].material = toon('#fff'); g.add(malla('esfera', toon(c1), [0, 1.5 * s, 0], [0.9 * s, 0.9 * s, 0.25 * s])); g.add(malla('toro', toon('#fff'), [0, 1.5 * s, 0.05 * s], [0.6 * s, 0.6 * s, 0.6 * s])); }
  return g;
}
export function roca(color = '#a99bb8', s = 1) { const r = malla('dodeca', toon(color), [0, 0.4 * s, 0], [s, 0.75 * s, s * 0.9]); r.rotation.set(Math.random(), Math.random() * 3, 0); return r; }
export function cristal(color = '#8fd3ff', s = 1, brilla = 0.6) {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) { const c = malla('octa', toon(color, { emisivo: color, intensidad: brilla }), [(Math.random() - 0.5) * s, 0.6 * s, (Math.random() - 0.5) * s], [0.3 * s, (0.8 + Math.random() * 0.8) * s, 0.3 * s]); c.rotation.z = (Math.random() - 0.5) * 0.7; g.add(c); }
  return g;
}
export function nube(s = 1, color = '#ffffff') {
  const g = new THREE.Group(); const m = toon(color);
  [[0, 0, 0, 1.2], [1.1, -0.2, 0, 0.9], [-1.1, -0.25, 0.1, 0.85], [0.4, 0.5, -0.2, 0.8], [-0.5, 0.35, 0.2, 0.75]].forEach(([x, y, z, r]) => g.add(malla('esfera', m, [x * s, y * s, z * s], r * s, false)));
  return g;
}
export function hongo(c = '#ff6fa5', s = 1) {
  const g = new THREE.Group(); g.add(malla('cil', toon('#fff4e6'), [0, 0.35 * s, 0], [0.2 * s, 0.7 * s, 0.2 * s]));
  const t = malla('esfera', toon(c), [0, 0.75 * s, 0], [0.6 * s, 0.4 * s, 0.6 * s]); g.add(t);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28; g.add(malla('esfera', toon('#fff'), [Math.cos(a) * 0.35 * s, 0.98 * s, Math.sin(a) * 0.35 * s], 0.09 * s, false)); }
  return g;
}
export function linterna(color = '#ffb347', s = 1) {
  const g = new THREE.Group(); g.add(malla('cil', toon('#5a3d2b'), [0, 0.8 * s, 0], [0.05 * s, 1.6 * s, 0.05 * s]));
  const l = malla('esfera', brillante(color, 2.4), [0, 1.7 * s, 0], [0.28 * s, 0.34 * s, 0.28 * s], false); g.add(l);
  return g;
}

// ---------------------------------------------------------------- Mitopunto (ficha brillante)
let _texM = null;
export function texMitopunto() {
  return _texM || (_texM = texCanvas(128, 128, (g) => {
    const r = g.createRadialGradient(54, 50, 6, 64, 64, 62); r.addColorStop(0, '#fff7b0'); r.addColorStop(0.5, '#ffd23f'); r.addColorStop(1, '#e8a317');
    g.fillStyle = r; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff3c4'; g.beginPath(); g.arc(64, 64, 48, 0, 7); g.stroke();
    g.fillStyle = '#c47a00'; g.font = '700 64px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M', 64, 68);
  }));
}
export function ficha(s = 0.5) {
  const g = new THREE.Group();
  const caras = new THREE.MeshToonMaterial({ map: texMitopunto(), gradientMap: gradiente(), emissive: new THREE.Color('#ffb000'), emissiveIntensity: 0.35 });
  const canto = toon('#e8a317', { emisivo: '#ffb000', intensidad: 0.3 });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(s, s, s * 0.22, 28), [canto, caras, caras]);
  c.rotation.x = Math.PI / 2; c.castShadow = true; g.add(c);
  return g;
}
export function estrellaGema(color = '#ffd23f', s = 0.5) {
  const forma = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.42 : 1, a = (i / 10) * Math.PI * 2 + Math.PI / 2; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i) forma.lineTo(x, y); else forma.moveTo(x, y); }
  const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.35, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 }); geo.center();
  const o = new THREE.Mesh(geo, toon(color, { emisivo: color, intensidad: 0.55 })); o.scale.setScalar(s); o.castShadow = true;
  return o;
}

// ---------------------------------------------------------------- partículas
export class Particulas {
  constructor(m, max = 260) {
    this.m = m; this.lista = [];
    this.libre = [];
    for (let i = 0; i < max; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texSuave(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.visible = false; m.escena.add(s); this.libre.push(s); }
    m.agrega(this);
  }
  emite(pos, op = {}) {
    const n = op.n || 14;
    for (let i = 0; i < n; i++) {
      const s = this.libre.pop(); if (!s) return;
      const col = new THREE.Color(Array.isArray(op.color) ? op.color[i % op.color.length] : (op.color || '#ffd23f'));
      s.material.color.copy(col).multiplyScalar(op.brillo ?? 1.6); s.material.map = op.forma === 'estrella' ? texEstrella() : op.forma === 'corazon' ? texCorazon() : texSuave();
      s.material.blending = op.normal ? THREE.NormalBlending : THREE.AdditiveBlending;
      s.position.copy(pos); s.visible = true;
      const v = op.dir ? op.dir.clone().multiplyScalar(op.vel ?? 4).add(new THREE.Vector3((Math.random() - 0.5) * (op.abre ?? 2), (Math.random() - 0.5) * (op.abre ?? 2), (Math.random() - 0.5) * (op.abre ?? 2)))
        : new THREE.Vector3(Math.random() - 0.5, Math.random() * (op.sube ?? 1) - (op.sube != null ? 0 : 0.5), Math.random() - 0.5).normalize().multiplyScalar((op.vel ?? 4) * (0.4 + Math.random() * 0.8));
      this.lista.push({ s, v, vida: 0, max: (op.vida ?? 0.8) * (0.6 + Math.random() * 0.6), tam: (op.tam ?? 0.35) * (0.6 + Math.random() * 0.8), g: op.gravedad ?? 4 });
    }
  }
  update(dt) {
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const p = this.lista[i]; p.vida += dt; const k = p.vida / p.max;
      if (k >= 1) { p.s.visible = false; this.libre.push(p.s); this.lista.splice(i, 1); continue; }
      p.v.y -= p.g * dt; p.s.position.addScaledVector(p.v, dt);
      const t = p.tam * (k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85 * 0.9); p.s.scale.set(t, t, t); p.s.material.opacity = 1 - k * k;
    }
  }
}

// ---------------------------------------------------------------- criaturas como recortes de papel (la ilustración real de la mascota)
const _cargador = new THREE.TextureLoader();
export function texImagen(url) {
  return new Promise((res) => {
    _cargador.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, () => res(null));
  });
}
let _sombra = null;
function texSombra() {
  return _sombra || (_sombra = texCanvas(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, 'rgba(40,20,60,.45)'); r.addColorStop(1, 'rgba(40,20,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }));
}
export class Criatura {
  constructor(m, tex, alto = 1.6) {
    this.g = new THREE.Group(); this.alto = alto;
    const asp = tex && tex.image ? tex.image.width / tex.image.height : 1;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide });
    this.cuerpo = new THREE.Mesh(new THREE.PlaneGeometry(alto * asp, alto), mat);
    this.cuerpo.geometry.translate(0, alto / 2, 0);
    this.pivote = new THREE.Group(); this.pivote.add(this.cuerpo); this.g.add(this.pivote);
    // silueta: misma imagen un poco más grande y blanca detrás (efecto calcomanía)
    const borde = new THREE.Mesh(this.cuerpo.geometry, new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.2, color: 0xffffff, side: THREE.DoubleSide }));
    borde.material.color.setScalar(4); borde.scale.setScalar(1.06); borde.position.set(0, -alto * 0.03, -0.02); this.pivote.add(borde);
    this.sombra = new THREE.Mesh(new THREE.PlaneGeometry(alto * 0.9, alto * 0.45), new THREE.MeshBasicMaterial({ map: texSombra(), transparent: true, depthWrite: false }));
    this.sombra.rotation.x = -Math.PI / 2; this.sombra.position.y = 0.02; this.g.add(this.sombra);
    this.t = Math.random() * 10; this.salto = 0; this.estira = 0; this.mira = 1; this.alturaY = 0; this.mirarCamara = true;
    m.escena.add(this.g); this.m = m;
  }
  apretar(f = 1) { this.estira = f; }
  update(dt) {
    this.t += dt;
    this.estira *= Math.pow(0.0001, dt);
    const sy = 1 + Math.sin(this.t * 8) * 0.025 - this.estira * 0.25, sx = 1 - Math.sin(this.t * 8) * 0.02 + this.estira * 0.2;
    this.cuerpo.scale.set(sx * this.mira, sy, 1);
    this.pivote.position.y = this.alturaY;
    if (this.mirarCamara) { const c = this.m.camara.position; this.pivote.rotation.y = Math.atan2(c.x - this.g.position.x, c.z - this.g.position.z); }
    const k = Math.max(0.3, 1 - this.alturaY * 0.25); this.sombra.scale.set(k, k, k); this.sombra.material.opacity = k;
  }
}
export async function texCriatura(datos, especie) {
  let t = null;
  if (datos && datos.img) t = await texImagen(datos.img);
  if (!t) t = await texImagen('../img/especies/' + (especie || (datos && datos.pet && datos.pet.species) || 'pelusi') + '.webp');
  return t;
}
export const NOMBRES = {"aeris": "Aeris", "ardita": "Ardita", "aria": "Aria", "aullo": "Aullo", "boti": "Boti", "brinco": "Brinco", "brotin": "Brotín", "burbu": "Burbu", "celeste": "Celeste", "chispita": "Chispita", "croac": "Croac", "draco": "Draco", "flamas": "Flamas", "ignis": "Ignis", "jabato": "Jabato", "keta": "Keta", "kipo": "Kipo", "krok": "Krok", "lanitas": "Lanitas", "melenas": "Melenas", "mono": "Mono", "nebulo": "Nebulo", "nutro": "Nutro", "peco": "Peco", "pelusa": "Pelusa", "pelusi": "Pelusi", "pintas": "Pintas", "pip": "Pip", "pipin": "Pipín", "plumas": "Plumas", "pogu": "Pogu", "pompon": "Pompón", "rino": "Rino", "ruge": "Ruge", "ruko": "Ruko", "rulito": "Rulito", "siseo": "Siseo", "tilo": "Tilo", "trompo": "Trompo", "velo": "Velo", "zafir": "Zafir", "zarpon": "Zarpón", "zen": "Zen", "zig": "Zig", "zumbis": "Zumbis"};
// v24.8: sin Aria, Lanitas ni Tilo (retiradas en v24.4; sus imágenes ya no existen y salían rotas como rivales)
export const ESPECIES = Object.keys(NOMBRES).filter((k) => !["aria", "lanitas", "tilo"].includes(k));

// ---------------------------------------------------------------- utilidades
export const azar = (a, b) => a + Math.random() * (b - a);
export const elige = (l) => l[Math.floor(Math.random() * l.length)];
export const lerp = (a, b, t) => a + (b - a) * t;
export const limita = (v, a, b) => Math.max(a, Math.min(b, v));
export function suaviza(actual, meta, vel, dt) { return actual + (meta - actual) * (1 - Math.exp(-vel * dt)); }
export function etiqueta(texto, color = '#5a3d2b', fondo = 'rgba(255,255,255,.92)', alto = 0.6) {
  const t = texCanvas(512, 128, (g) => {
    let f = 64; g.font = '700 ' + f + 'px Fredoka, sans-serif';
    while (g.measureText(texto).width > 440 && f > 30) { f -= 2; g.font = '700 ' + f + 'px Fredoka, sans-serif'; }
    const w = Math.min(504, g.measureText(texto).width + 60);
    g.fillStyle = fondo; const x = (512 - w) / 2; g.beginPath(); g.roundRect(x, 14, w, 100, 50); g.fill();
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 256, 68);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(alto * 4, alto, 1);
  return s;
}
