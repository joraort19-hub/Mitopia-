// Isla Draco · Torre del castillo
import { ambiente, malla, toon, brillante, nube, estrellaGema, azar, elige, limita, suaviza } from '../kit.js';
import { THREE } from '../nucleo.js';
export const meta = { titulo: 'Torre del castillo', ayuda: 'Sube saltando por las plataformas de la torre de Isla Draco. Muévete a los lados y junta estrellas.', tiempo: 60, vidas: 3, factor: 11, tope: 30000, musica: [[0, 2, 4, 7, 9, 7, 4, 2], 294, 132] };
export function iniciar(J) {
  const m = J.m, e = J.escena, ANCHO = 4.6;
  const amb = ambiente(m, { cielo: ['#3a2d6b', '#9a7bd0', '#ffd6ec'], niebla: '#b8a0e0', cerca: 18, lejos: 60, sombras: false });
  const torre = malla('cil', toon('#a8a0c0'), [0, 50, -3.2], [3.4, 120, 3.4], false); e.add(torre);
  for (let i = 0; i < 40; i++) e.add(malla('caja', brillante('#ffd08a', 1.4), [azar(-2.5, 2.5), i * 3 + 2, -0.2], [0.4, 0.7, 0.05], false));
  for (let i = 0; i < 14; i++) { const n = nube(azar(1.4, 2.4)); n.position.set(elige([-1, 1]) * azar(6, 12), azar(0, 120), azar(-8, -4)); e.add(n); }
  m.camara.position.set(0, 3, 11); m.camara.lookAt(0, 3, 0);
  const yo = J.criatura(J.texPet, 1.3); yo.mirarCamara = false;
  const plats = [], estrellas = [];
  const pon = (y, x = azar(-ANCHO, ANCHO)) => { const tipo = y > 15 && Math.random() < 0.18 ? 'mueve' : (y > 25 && Math.random() < 0.12 ? 'rompe' : 'fija'); const col = tipo === 'mueve' ? '#7ee08a' : tipo === 'rompe' ? '#ffb347' : '#ff8fc5'; const p = malla('cil', toon(col), [x, y, 0], [1.1, 0.25, 0.8]); e.add(p); plats.push({ p, tipo, x0: x, f: azar(0, 6), roto: false }); if (Math.random() < 0.25) { const s = estrellaGema('#ffd23f', 0.32); s.position.set(x, y + 1.0, 0); e.add(s); estrellas.push(s); } };
  pon(0, 0); for (let y = 2.2; y < 20; y += azar(1.6, 2.3)) pon(y);
  let x = 0, y = 0.3, vy = 0, alto = 0, sigY = 20, camY = 3, meta = 0, maxY = 0;
  J.ent.on((ev) => { if (ev.tipo === 'toque' && J.jugando) meta = ev.nx * ANCHO * 1.2; });
  J.hud.ayuda('Mueve a tu criatura a los lados con el dedo o las flechas'); setTimeout(() => J.hud.ayuda(''), 5000);
  return {
    empieza() { vy = 11; },
    update(dt, t) {
      const k = J.ent.k; if (k.izq) meta -= 12 * dt; if (k.der) meta += 12 * dt; if (J.ent.puntero.abajo) meta = J.ent.puntero.nx * ANCHO * 1.2;
      meta = limita(meta, -ANCHO - 0.5, ANCHO + 0.5); const xa = x; x = suaviza(x, meta, 10, dt);
      if (J.jugando) { vy -= 22 * dt; const ya = y; y += vy * dt;
        if (vy < 0) for (const pl of plats) { if (pl.roto) continue; const py = pl.p.position.y + 0.13; if (ya >= py && y <= py && Math.abs(pl.p.position.x - x) < 1.25) { y = py; vy = 12.2; J.son.nota(523 + Math.min(12, alto / 5) * 30, 0, 0.12, 'triangle', 0.08); yo.apretar(1); if (pl.tipo === 'rompe') { pl.roto = true; J.part.emite(pl.p.position, { color: '#ffb347', n: 10, vel: 3 }); e.remove(pl.p); } break; } }
        if (y > maxY) { J.sumar((y - maxY) * 6); maxY = y; }
      }
      for (const pl of plats) if (pl.tipo === 'mueve') pl.p.position.x = limita(pl.x0 + Math.sin(t * 1.4 + pl.f) * 2, -ANCHO, ANCHO);
      while (sigY < camY + 22) { pon(sigY); sigY += azar(1.7, 2.5) + Math.min(0.9, sigY / 120); }
      for (let i = estrellas.length - 1; i >= 0; i--) { const s = estrellas[i]; s.rotation.y += dt * 2; if (J.jugando && s.position.distanceTo(new THREE.Vector3(x, y + 0.6, 0)) < 0.9) { e.remove(s); estrellas.splice(i, 1); J.sumar(25, s.position.clone()); J.son.fx('brillo'); J.part.emite(s.position, { color: ['#ffd23f', '#fff'], n: 14, vel: 3.5, forma: 'estrella' }); } }
      camY = Math.max(camY, y + 1.5);
      if (J.jugando && y < camY - 9) { J.golpe(new THREE.Vector3(x, y + 1, 0)); if (J.jugando) { const pl = plats.filter((p) => !p.roto && p.p.position.y > camY - 6).sort((a, b) => a.p.position.y - b.p.position.y)[0]; if (pl) { x = meta = pl.p.position.x; y = pl.p.position.y + 0.2; vy = 12; } } }
      for (let i = plats.length - 1; i >= 0; i--) if (plats[i].p.position.y < camY - 14) { e.remove(plats[i].p); plats.splice(i, 1); }
      yo.g.position.set(x, y, 0.4); yo.mira = x < xa - 0.01 ? -1 : x > xa + 0.01 ? 1 : yo.mira;
      m.camara.position.set(0, camY + 1, 11); m.camara.lookAt(0, camY, 0);
      if (m.domo) m.domo.position.y = camY; if (m.sol) { m.sol.position.set(8, camY + 18, 10); m.sol.target.position.set(0, camY, 0); }
      alto = Math.floor(maxY); J.hud.extra('<i>▲</i> ' + alto + ' m');
    },
  };
}
