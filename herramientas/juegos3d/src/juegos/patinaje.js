// Aldea Aurora · Patinaje en la laguna
import { ambiente, suelo, malla, toon, arbol, estrellaGema, texCanvas, azar, elige, limita } from '../kit.js';
import { THREE } from '../nucleo.js';
import { retira } from '../motor/recursos.js';
import { hieloPulido, huella, nevada, nieveQueBrilla } from '../firmas/aurora.js';

const _punto = new THREE.Vector3(), _empuje = new THREE.Vector2(), _borde = new THREE.Vector2();
/** La raya que dejan los patines: dos líneas finas y blancas. */
const RAYA_DE_PATIN = { separacion: 0.24, ancho: 0.07, color: '#ffffff', fuerza: 0.9, altura: 0.04, puntos: 64, paso: 0.22 };
/** Nevada ligera sobre la laguna y el bosque que la rodea. */
const NEVADA_LIGERA = { copos: 22, viento: -0.8, caida: -2.2, ancho: 14, alturas: [5, 11], fondo: [-12, 8] };
const HIELO_RASPADO = { color: '#ffffff', n: 1, vel: 0.5, gravedad: 0, vida: 0.6, tam: 0.25, normal: true, brillo: 1 };
// Cómo se desliza la criatura. Con el talento Aletas controla mejor: los valores van por grado, [sin talento, activo, mejorado].
const EMPUJE = [14, 19, 23];          // aceleración hacia donde se le pide ir
const DESLIZ = [0.55, 0.4, 0.3];      // fracción de la velocidad que conserva cada segundo: menos es más agarre
const RAPIDEZ_MAXIMA = [8, 8, 9.5];
export const meta = { titulo: 'Patinaje en la laguna', ayuda: 'Patina sobre la laguna congelada: junta las estrellas y no caigas en las grietas del hielo.', tiempo: 60, vidas: 3, factor: 12, tope: 30000, musica: [[0, 4, 7, 11, 12, 11, 7, 4], 392, 104] };
export function iniciar(J) {
  const m = J.m, e = J.escena, R = 8.5;
  ambiente(m, { cielo: ['#8ec5ff', '#dcecff', '#ffffff'], niebla: '#e8f3ff', cerca: 25, lejos: 80, luzSuelo: 0xcfe3ff });
  suelo(m, '#f4f9ff', { material: nieveQueBrilla({ tinte: '#f4f9ff' }).material });
  const raya = huella(J, RAYA_DE_PATIN), nieva = nevada(J, NEVADA_LIGERA);
  const tex = texCanvas(512, 512, (g) => { const r = g.createRadialGradient(256, 256, 40, 256, 256, 256); r.addColorStop(0, '#d8f1ff'); r.addColorStop(1, '#9fd8f5'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; for (let i = 0; i < 40; i++) { g.beginPath(); const x = Math.random() * 512, y = Math.random() * 512; g.moveTo(x, y); g.lineTo(x + Math.random() * 80 - 40, y + Math.random() * 30 - 15); g.stroke(); } });
  const hielo = new THREE.Mesh(new THREE.CircleGeometry(R + 0.6, 64), hieloPulido(tex)); hielo.rotation.x = -Math.PI / 2; hielo.position.y = 0.02; hielo.receiveShadow = true; e.add(hielo);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; const p = arbol('pino', elige(['#3fae7a', '#5cc98a', '#2f9e6e']), '#7a4f2e', azar(1, 1.7)); p.position.set(Math.cos(a) * azar(R + 2, R + 6), 0, Math.sin(a) * azar(R + 2, R + 6)); e.add(p); }
  m.camara.position.set(0, 13, 10.5); m.camara.lookAt(0, 0, 0.5);
  const yo = J.criatura(J.texPet, 1.5);
  const pos = new THREE.Vector2(0, 0), vel = new THREE.Vector2();
  const estrellas = [], grietas = [];
  const aletas = J.talento.de('aletas');
  let prox = 0, gProx = 4, t0 = 0;
  const ponEstrella = () => { const s = estrellaGema(elige(['#ffd23f', '#ff8fc5', '#8fd3ff']), 0.45); const a = azar(0, 6.28), r = azar(0, R - 1); s.position.set(Math.cos(a) * r, 0.7, Math.sin(a) * r); e.add(s); estrellas.push(s); };
  const ponGrieta = () => { const g = new THREE.Group(); const c = malla('cil', toon('#2f6f9f'), [0, 0.03, 0], [1, 0.02, 1], false); g.add(c); for (let i = 0; i < 6; i++) { const l = malla('caja', toon('#ffffff'), [0, 0.04, 0], [0.06, 0.02, azar(0.8, 1.6)], false); l.rotation.y = i; g.add(l); } let a, r, ok = false, k = 0; while (!ok && k++ < 20) { a = azar(0, 6.28); r = azar(1.5, R - 1.2); ok = Math.hypot(Math.cos(a) * r - pos.x, Math.sin(a) * r - pos.y) > 3; } g.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.scale.setScalar(0.01); e.add(g); grietas.push({ g, t: 0, vida: azar(7, 11) }); };
  for (let i = 0; i < 4; i++) ponEstrella();
  J.ayuda('Mantén el dedo donde quieras ir, o usa las flechas');
  J.bot = () => estrellas[0] && { p: estrellas[0].position, manten: true };   // para las pruebas: patinar hacia una estrella
  const plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), tmp = new THREE.Vector3();
  return {
    update(dt, t) {
      if (J.jugando) t0 += dt;
      const acc = _empuje.set(0, 0);
      if (J.jugando) {
        const k = J.ent.k; if (k.izq) acc.x -= 1; if (k.der) acc.x += 1; if (k.arriba) acc.y -= 1; if (k.abajo) acc.y += 1;
        if (J.ent.puntero.abajo) { if (m.rayo(J.ent.puntero.nx, J.ent.puntero.ny).ray.intersectPlane(plano, tmp)) { acc.set(tmp.x - pos.x, tmp.z - pos.y); if (acc.length() > 1) acc.normalize(); } }
      }
      vel.addScaledVector(acc, EMPUJE[aletas] * dt); vel.multiplyScalar(Math.pow(DESLIZ[aletas], dt)); if (vel.length() > RAPIDEZ_MAXIMA[aletas]) vel.setLength(RAPIDEZ_MAXIMA[aletas]);
      pos.addScaledVector(vel, dt);
      if (pos.length() > R) { pos.setLength(R); const n = _borde.copy(pos).normalize(); vel.sub(n.multiplyScalar(2 * vel.dot(n))).multiplyScalar(0.6); J.son.fx('tic'); }
      raya.pisa(pos.x, pos.y); nieva(dt);
      yo.g.position.set(pos.x, 0, pos.y); yo.pivote.rotation.z = limita(-vel.x * 0.05, -0.3, 0.3); if (Math.abs(vel.x) > 0.3) yo.mira = vel.x < 0 ? -1 : 1;
      yo.ritmo = Math.min(1, vel.length() / 8);
      if (vel.length() > 2 && Math.random() < dt * 20) J.part.emite(_punto.set(pos.x, 0.1, pos.y), HIELO_RASPADO);
      for (let i = estrellas.length - 1; i >= 0; i--) { const s = estrellas[i]; s.rotation.y += dt * 2; s.position.y = 0.7 + Math.sin(t * 3 + i) * 0.12; if (J.jugando && Math.hypot(s.position.x - pos.x, s.position.z - pos.y) < 0.9) { estrellas.splice(i, 1); J.acierto(); J.sumar(15, s.position); J.son.fx('punto'); yo.apretar(0.7); J.part.emite(s.position, { color: ['#ffd23f', '#fff'], n: 12, vel: 3.5, forma: 'estrella' }); retira(s); } }
      if (J.jugando) { prox -= dt; if (prox <= 0 && estrellas.length < 6) { ponEstrella(); prox = 0.9; } gProx -= dt; if (gProx <= 0 && grietas.length < 2 + t0 / 15) { ponGrieta(); gProx = Math.max(1.5, 4 - t0 / 20); } }
      for (let i = grietas.length - 1; i >= 0; i--) { const g = grietas[i]; g.t += dt; const s = g.t < 0.5 ? g.t * 2 : g.t > g.vida - 0.5 ? (g.vida - g.t) * 2 : 1; g.g.scale.setScalar(Math.max(0.01, s * 1.1)); if (g.t > g.vida) { retira(g.g); grietas.splice(i, 1); continue; } if (J.jugando && s > 0.8 && Math.hypot(g.g.position.x - pos.x, g.g.position.z - pos.y) < 1.0) { if (J.golpe(_punto.set(pos.x, 0.5, pos.y))) { vel.set(-pos.x, -pos.y).setLength(6); J.part.emite(_punto.setY(0.3), { color: ['#9fd8f5', '#ffffff'], n: 16, vel: 4, normal: true }); } } }
      m.camara.position.x = pos.x * 0.25; m.camara.lookAt(pos.x * 0.3, 0, 0.5 + pos.y * 0.2);
    },
  };
}
