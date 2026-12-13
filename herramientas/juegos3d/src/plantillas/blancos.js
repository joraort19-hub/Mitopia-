// Plantilla: blancos que aparecen y se tocan (puede ser «pegarle», «iluminar» o «atrapar»)
import { THREE } from '../nucleo.js';
import { ambiente, suelo, malla, toon, azar, elige } from '../kit.js';

export function blancos(J, cfg) {
  const m = J.m, e = J.escena;
  ambiente(m, cfg.ambiente || {});
  if (cfg.suelo !== false) suelo(m, cfg.colorSuelo || '#9ee39b', { map: cfg.texSuelo });
  if (cfg.extraEscena) cfg.extraEscena(J);
  const cam = cfg.camara || [0, 5.5, 10], mira = cfg.mira || [0, 1.5, 0];
  m.camara.position.set(...cam); m.camara.lookAt(...mira);
  const lugares = cfg.lugares; // [[x,y,z],...] o función que devuelve una posición
  const vivos = []; let prox = 0.8, t0 = 0, combo = 0;
  const rc = new THREE.Raycaster();
  if (cfg.mascota !== false) { const yo = J.criatura(J.texPet, 1.6); yo.g.position.set(...(cfg.posMascota || [-5.5, 0, 3])); J.extra.yo = yo; }
  function nace() {
    const malo = cfg.malos && Math.random() < (cfg.probMalo ?? 0.2);
    const def = malo ? elige(cfg.malos) : (cfg.especial && Math.random() < (cfg.probEspecial ?? 0.08) ? cfg.especial : elige(cfg.buenos));
    let pos;
    if (typeof lugares === 'function') pos = lugares(J);
    else { const libres = lugares.filter((l) => !vivos.some((v) => v.lugar === l)); if (!libres.length) return; pos = elige(libres); }
    const o = def.crear(J); o.position.set(...pos); e.add(o);
    const vida = (def.vida ?? cfg.vida ?? 1.6) * Math.max(0.55, 1 - t0 / 120);
    vivos.push({ o, def, malo, lugar: pos, t: 0, vida, base: new THREE.Vector3(...pos), muerto: false, ...(def.datos ? def.datos(J) : {}) });
  }
  function toca(nx, ny) {
    rc.setFromCamera(new THREE.Vector2(nx, ny), m.camara);
    let mejor = null, md = cfg.tolerancia ?? 0.9;
    for (const v of vivos) { if (v.muerto) continue; const d = rc.ray.distanceToPoint(v.o.position.clone().add(new THREE.Vector3(0, v.def.alturaClic ?? 0.5, 0))); if (d < md * (v.def.radio ?? 1)) { md = d; mejor = v; } }
    if (!mejor) { combo = 0; if (cfg.alFallar) cfg.alFallar(J, rc); return; }
    mejor.muerto = true; mejor.tm = 0;
    if (mejor.malo) { combo = 0; J.golpe(mejor.o.position.clone()); if (mejor.def.alTocar) mejor.def.alTocar(J, mejor); }
    else {
      combo++; const pts = (mejor.def.pts ?? 10) + Math.min(15, combo * 2); J.sumar(pts, mejor.o.position.clone().add(new THREE.Vector3(0, 1, 0)));
      J.son.fx(mejor.def === cfg.especial ? 'brillo' : (cfg.sonido || 'pop'));
      J.part.emite(mejor.o.position.clone().add(new THREE.Vector3(0, 0.6, 0)), { color: mejor.def.color || ['#ffd23f', '#fff'], n: 14, vel: 4, forma: cfg.forma || 'estrella' });
      if (mejor.def.alTocar) mejor.def.alTocar(J, mejor);
      if (J.extra.yo) J.extra.yo.apretar(0.7);
      if (combo > 0 && combo % 8 === 0) J.hud.aviso('¡Racha ×' + combo + '!', 'oro');
    }
  }
  J.ent.on((ev) => { if (ev.tipo === 'toque' && J.jugando) { toca(ev.nx, ev.ny); if (cfg.alTocar) cfg.alTocar(J, ev); } });
  J.bot = () => { const v = vivos.find((v) => !v.muerto && !v.malo && v.t > 0.12 && v.t < v.vida); return v && { p: v.o.position.clone().add(new THREE.Vector3(0, v.def.alturaClic ?? 0.5, 0)) }; };
  if (cfg.ayuda) { J.hud.ayuda(cfg.ayuda); setTimeout(() => J.hud.ayuda(''), 5500); }
  return {
    vivos,
    update(dt, t) {
      if (J.jugando) { t0 += dt; prox -= dt; if (prox <= 0) { const n = cfg.multiples && t0 > 15 && Math.random() < 0.3 ? 2 : 1; for (let i = 0; i < n; i++) nace(); prox = Math.max(cfg.sepMin ?? 0.35, (cfg.sep ?? 1.0) - t0 / 70); } }
      for (let i = vivos.length - 1; i >= 0; i--) {
        const v = vivos[i]; v.t += dt;
        if (v.muerto) { v.tm += dt; const k = Math.max(0, 1 - v.tm * 5); v.o.scale.setScalar(Math.max(0.001, k * (v.def.escala ?? 1))); if (k <= 0) { e.remove(v.o); vivos.splice(i, 1); } continue; }
        const ap = Math.min(1, v.t * 6), des = v.t > v.vida ? Math.max(0, 1 - (v.t - v.vida) * 6) : 1;
        if (v.def.anima) v.def.anima(v, dt, t, ap * des); else v.o.scale.setScalar(Math.max(0.001, ap * des * (v.def.escala ?? 1)));
        if (v.t > v.vida + 0.17) { e.remove(v.o); vivos.splice(i, 1); if (!v.malo && cfg.alEscapar) cfg.alEscapar(J, v); }
      }
      if (cfg.update) cfg.update(J, dt, t);
    },
  };
}
