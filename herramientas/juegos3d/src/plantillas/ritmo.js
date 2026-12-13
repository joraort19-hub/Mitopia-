// Plantilla: ritmo de 4 carriles (las notas llegan hasta la línea y se tocan a tiempo)
import { THREE } from '../nucleo.js';
import { ambiente, suelo, malla, toon, brillante, azar, elige, texCanvas } from '../kit.js';

export function ritmo(J, cfg) {
  const m = J.m, e = J.escena;
  ambiente(m, cfg.ambiente || {});
  if (cfg.extraEscena) cfg.extraEscena(J);
  const X = [-2.4, -0.8, 0.8, 2.4], COL = cfg.colores || ['#ff6fa5', '#ffd23f', '#7ee08a', '#4dabf7'];
  const VEL = cfg.vel || 9, BPM = cfg.bpm || 112, BEAT = 60 / BPM;
  const NOTAS = cfg.notas || [523, 587, 659, 784];
  m.camara.position.set(0, 5.2, 6.4); m.camara.lookAt(0, 0, -6);
  // pista
  const pista = malla('caja', toon(cfg.pista || '#ffffff'), [0, -0.1, -18], [7, 0.2, 44]); e.add(pista);
  X.forEach((x, i) => { const l = malla('caja', toon(COL[i], { transparente: true, opacidad: 0.25 }), [x, 0.01, -18], [1.3, 0.02, 44], false); e.add(l); });
  const pads = X.map((x, i) => { const p = malla('cil', toon(COL[i], { emisivo: COL[i], intensidad: 0.25, unico: true }), [x, 0.05, 0], [0.62, 0.12, 0.62]); e.add(p); const r = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.06, 8, 32), brillante('#ffffff', 1.4)); r.rotation.x = -Math.PI / 2; r.position.set(x, 0.14, 0); e.add(r); return { p, r, luz: 0 }; });
  const yo = J.criatura(J.texPet, 1.8); yo.g.position.set(-5, 0, -1.5);
  if (cfg.amigo) { const a = J.criatura(cfg.amigo, 1.6); a.g.position.set(5, 0, -1.5); J.extra.amigo = a; }
  // canción: patrón generado
  const notas = []; let tt = 2.0; const dur = (J.restante || 60) - 1;
  const patron = cfg.patron || [[0], [2], [1], [3], [0, 3], [1], [2], [1, 2]];
  let k = 0;
  while (tt < dur) {
    const dens = tt < 15 ? 1 : tt < 35 ? 0.5 : 0.5;
    const p = patron[k % patron.length];
    for (const c of (Math.random() < 0.15 ? [Math.floor(Math.random() * 4)] : p)) notas.push({ t: tt, c, o: null, ok: false, pasada: false });
    tt += BEAT * dens * (Math.random() < 0.15 && tt > 20 ? 0.5 : 1) * (tt < 15 ? 1 : 1);
    k++;
  }
  const crear = cfg.crearNota || ((c) => malla('esfera', toon(COL[c], { emisivo: COL[c], intensidad: 0.3 }), [0, 0, 0], 0.42));
  let t0 = null, combo = 0, sigBeat = 0, mejor = 0;
  const textoCal = (txt, cls) => J.hud.aviso(txt, cls);
  function toca(c) {
    if (!J.jugando || t0 == null) return;
    const ahora = m.tiempo - t0; pads[c].luz = 1;
    let mejorN = null, md = 9;
    for (const n of notas) { if (n.c !== c || n.ok || n.pasada) continue; const d = Math.abs(n.t - ahora); if (d < md) { md = d; mejorN = n; } }
    if (mejorN && md < 0.2) {
      mejorN.ok = true; if (mejorN.o) { e.remove(mejorN.o); }
      combo++; mejor = Math.max(mejor, combo);
      const perfecto = md < 0.085; const pts = (perfecto ? 30 : 15) + Math.min(20, combo);
      J.sumar(pts); J.son.nota(NOTAS[c], 0, 0.25, cfg.timbre || 'triangle', 0.12); if (cfg.golpeSonido) cfg.golpeSonido(J, c);
      J.part.emite(new THREE.Vector3(X[c], 0.5, 0), { color: [COL[c], '#ffffff'], n: perfecto ? 16 : 8, vel: 4, forma: 'estrella' });
      if (perfecto && combo % 4 === 0) textoCal('¡Perfecto!', 'oro'); else if (combo % 10 === 0) textoCal('Combo ×' + combo, 'oro');
      yo.apretar(1);
    } else { combo = 0; J.son.nota(180, 0, 0.12, 'square', 0.05); }
  }
  const TECLAS = { izq: 0, abajo: 1, arriba: 2, der: 3 };
  J.ent.on((ev) => { if (ev.tipo === 'tecla' && ev.k in TECLAS) toca(TECLAS[ev.k]); if (ev.tipo === 'toque') toca(Math.max(0, Math.min(3, Math.floor((ev.nx + 1) / 2 * 4)))); });
  J.hud.ayuda('Toca cada carril cuando la nota llegue al círculo (o usa ← ↓ ↑ →)'); setTimeout(() => J.hud.ayuda(''), 6000);
  return {
    empieza() { t0 = m.tiempo; },
    update(dt, t) {
      const ahora = t0 == null ? -99 : m.tiempo - t0;
      for (const n of notas) {
        if (n.ok) continue;
        const z = -(n.t - ahora) * VEL;
        if (z < -42) continue;
        if (!n.o) { n.o = crear(n.c, J); e.add(n.o); }
        n.o.position.set(X[n.c], 0.45, z); n.o.rotation.y += dt * 2;
        if (!n.pasada && ahora - n.t > 0.22) { n.pasada = true; combo = 0; if (n.o.material && n.o.material.transparent !== undefined) {} }
        if (z > 4) { e.remove(n.o); n.ok = true; }
      }
      if (t0 != null && ahora > sigBeat * BEAT + 2 - 0.001 && J.jugando) { if (cfg.bombo !== false) J.son.nota(sigBeat % 2 ? 98 : 65, 0, 0.18, 'sine', 0.16); if (sigBeat % 2 === 0) { yo.apretar(0.5); if (J.extra.amigo) J.extra.amigo.apretar(0.5); } sigBeat++; }
      pads.forEach((p, i) => { p.luz = Math.max(0, p.luz - dt * 5); p.p.material.emissiveIntensity = 0.25 + p.luz * 1.6; p.p.scale.set(0.62 + p.luz * 0.12, 0.12, 0.62 + p.luz * 0.12); });
      if (t0 != null && J.jugando && notas.every((n) => n.ok || n.pasada) && ahora > (notas.length ? notas[notas.length - 1].t + 1 : 0)) J.fin('meta');
      if (cfg.update) cfg.update(J, dt, t);
    },
  };
}
