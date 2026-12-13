// Plantilla: atrapar lo bueno que cae y esquivar lo malo
import { THREE } from '../nucleo.js';
import { ambiente, suelo, malla, toon, azar, elige, suaviza, limita } from '../kit.js';

export function atrapar(J, cfg) {
  const m = J.m, e = J.escena, ANCHO = cfg.ancho || 7;
  ambiente(m, cfg.ambiente || {});
  if (cfg.suelo !== false) suelo(m, cfg.colorSuelo || '#9ee39b', { map: cfg.texSuelo });
  if (cfg.extraEscena) cfg.extraEscena(J);
  m.camara.position.set(0, 4.2, 11); m.camara.lookAt(0, 3.2, 0);
  const yo = J.criatura(J.texPet, 1.7); yo.mirarCamara = false;
  const cesta = cfg.cesta ? cfg.cesta(J) : null; if (cesta) { yo.g.add(cesta); }
  let x = 0, meta = 0, prox = 0.6, combo = 0, t0 = 0;
  const caen = [];
  J.ent.on((ev) => { if (ev.tipo === 'toque' && J.jugando) meta = ev.nx * ANCHO; });
  J.hud.ayuda('Mueve a tu criatura con el dedo, el ratón o las flechas'); setTimeout(() => J.hud.ayuda(''), 5000);
  function suelta() {
    const malo = Math.random() < Math.min(cfg.maxMalos ?? 0.42, (cfg.malos0 ?? 0.18) + t0 / 160);
    const def = malo ? elige(cfg.malos) : (Math.random() < (cfg.probEspecial ?? 0.08) && cfg.especial ? cfg.especial : elige(cfg.buenos));
    const o = def.crear(J); o.position.set(azar(-ANCHO, ANCHO), 12, azar(-0.3, 0.3)); e.add(o);
    caen.push({ o, def, malo, v: (cfg.vel0 ?? 3.2) + t0 / 22 + azar(0, 1.2), giro: azar(-2, 2) });
  }
  return {
    update(dt, t) {
      if (J.jugando) t0 += dt;
      const k = J.ent.k; if (k.izq) meta -= 12 * dt; if (k.der) meta += 12 * dt;
      if (J.ent.puntero.abajo) meta = J.ent.puntero.nx * ANCHO;
      meta = limita(meta, -ANCHO, ANCHO);
      const xa = x; x = suaviza(x, meta, 12, dt);
      yo.g.position.set(x, 0, 0); yo.pivote.rotation.z = limita((xa - x) * 2.5, -0.35, 0.35); yo.mira = x < xa - 0.01 ? -1 : (x > xa + 0.01 ? 1 : yo.mira);
      if (J.jugando) { prox -= dt; if (prox <= 0) { suelta(); prox = Math.max(cfg.sepMin ?? 0.32, (cfg.sep ?? 0.9) - t0 / 90); } }
      for (let i = caen.length - 1; i >= 0; i--) {
        const c = caen[i]; c.o.position.y -= c.v * dt; c.o.rotation.y += c.giro * dt; c.o.rotation.z += c.giro * 0.5 * dt;
        if (c.def.anima) c.def.anima(c.o, t, dt);
        const p = c.o.position;
        if (J.jugando && p.y < 2.2 && p.y > 0.4 && Math.abs(p.x - x) < (cfg.radio ?? 1.15)) {
          e.remove(c.o); caen.splice(i, 1);
          if (c.malo) { combo = 0; J.golpe(p.clone()); if (c.def.efecto) c.def.efecto(J); }
          else { combo++; const pts = (c.def.pts ?? 10) + Math.min(10, combo); J.sumar(pts, p.clone()); J.son.fx(c.def === cfg.especial ? 'brillo' : 'punto'); yo.apretar(0.8); J.part.emite(p, { color: c.def.color || ['#ffd23f', '#fff'], n: 10, vel: 3.5, forma: 'estrella' }); if (combo % 10 === 0) J.hud.aviso('¡Combo ×' + combo + '!', 'oro'); }
          continue;
        }
        if (p.y < -0.5) { e.remove(c.o); caen.splice(i, 1); if (!c.malo) { combo = 0; if (cfg.alSuelo) cfg.alSuelo(J, p); } else J.part.emite(p.setY(0.2), { color: c.def.color || ['#a99bb8'], n: 6, vel: 2 }); }
      }
      if (cfg.update) cfg.update(J, dt, t);
    },
  };
}
