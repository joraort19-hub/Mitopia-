// Plantilla: memorama de cartas en 3D
import { THREE } from '../nucleo.js';
import { ambiente, suelo, malla, toon, texCanvas, azar } from '../kit.js';
import { espera as esp } from '../nucleo.js';

export function memoria(J, cfg) {
  const m = J.m, e = J.escena;
  ambiente(m, cfg.ambiente || {});
  if (cfg.extraEscena) cfg.extraEscena(J);
  const COL = cfg.columnas || 4, FIL = cfg.filas || 4, W = 1.5, H = 1.9, GAP = 0.28;
  m.camara.position.set(0, 9.5, 5.2); m.camara.lookAt(0, 0, 0.3);
  const mesa = malla('caja', toon(cfg.mesa || '#ffe3f1'), [0, -0.25, 0], [COL * (W + GAP) + 1.2, 0.4, FIL * (H + GAP) + 1.2]); e.add(mesa);
  const dorso = cfg.dorso || texCanvas(256, 320, (g) => { g.fillStyle = '#b197fc'; g.fillRect(0, 0, 256, 320); g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) { g.beginPath(); g.arc(i * 32 + (j % 2) * 16, j * 32, 7, 0, 7); g.fill(); } g.strokeStyle = '#fff'; g.lineWidth = 14; g.strokeRect(10, 10, 236, 300); g.fillStyle = '#fff'; g.font = '700 120px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M', 128, 168); });
  const pares = cfg.caras.slice(0, (COL * FIL) / 2);
  const mazo = [...pares, ...pares].map((c, i) => ({ c, k: pares.indexOf(c) })).sort(() => Math.random() - 0.5);
  const geo = new THREE.BoxGeometry(W, 0.08, H);
  const cartas = mazo.map((d, i) => {
    const matCara = new THREE.MeshToonMaterial({ map: d.c, color: '#ffffff' });
    const matDorso = new THREE.MeshToonMaterial({ map: dorso });
    const lado = toon('#ffffff');
    const o = new THREE.Mesh(geo, [lado, lado, matDorso, matCara, lado, lado]);
    // cara 2 (+y) = dorso visible al inicio; cara 3 (−y) = imagen
    const cx = (i % COL - (COL - 1) / 2) * (W + GAP), cz = (Math.floor(i / COL) - (FIL - 1) / 2) * (H + GAP);
    o.position.set(cx, 0.05, cz); o.castShadow = true; o.receiveShadow = true; e.add(o);
    return { o, k: d.k, abierta: false, hecha: false, giro: 0, meta: 0, salto: 0 };
  });
  let sel = [], bloqueo = false, hechas = 0, errores = 0, combo = 0;
  const rc = new THREE.Raycaster();
  J.ent.on(async (ev) => {
    if (ev.tipo !== 'toque' || !J.jugando || bloqueo) return;
    rc.setFromCamera(new THREE.Vector2(ev.nx, ev.ny), m.camara);
    const hit = rc.intersectObjects(cartas.map((c) => c.o))[0]; if (!hit) return;
    const c = cartas.find((k) => k.o === hit.object); if (!c || c.abierta || c.hecha) return;
    c.abierta = true; c.meta = Math.PI; c.salto = 1; J.son.fx('pop'); sel.push(c);
    if (sel.length === 2) {
      bloqueo = true; await esp(520);
      const [a, b] = sel; sel = [];
      if (a.k === b.k) {
        a.hecha = b.hecha = true; hechas++; combo++; const pts = 100 + combo * 20; J.sumar(pts, a.o.position.clone().add(b.o.position).multiplyScalar(0.5));
        J.son.fx('brillo'); [a, b].forEach((c) => J.part.emite(c.o.position.clone().setY(0.6), { color: cfg.chispas || ['#ffd23f', '#ff8fc5', '#fff'], n: 16, vel: 4, forma: 'estrella' }));
        if (hechas === pares.length) { J.sumar(Math.max(0, Math.round((J.restante || 0) * 8)), null); J.hud.aviso('¡Tablero completo!', 'oro'); setTimeout(() => J.fin('meta'), 500); }
      } else { errores++; combo = 0; J.son.fx('mal'); a.abierta = b.abierta = false; a.meta = b.meta = 0; }
      bloqueo = false;
    }
  });
  J.bot = () => { if (bloqueo) return null; const libres = cartas.filter((c) => !c.hecha && !c.abierta); const c = sel.length ? libres.find((c) => c.k === sel[0].k) : libres[0]; return c && { p: c.o.position.clone() }; };
  J.hud.ayuda('Toca dos cartas: si son iguales, se quedan abiertas'); setTimeout(() => J.hud.ayuda(''), 5000);
  return {
    empieza() { // vistazo inicial
      cartas.forEach((c) => (c.meta = Math.PI)); bloqueo = true;
      setTimeout(() => { cartas.forEach((c) => (c.meta = 0)); bloqueo = false; }, cfg.vistazo ?? 1400);
    },
    update(dt, t) {
      for (const c of cartas) {
        c.giro += (c.meta - c.giro) * Math.min(1, dt * 12); c.o.rotation.z = c.giro;
        c.salto = Math.max(0, c.salto - dt * 3); c.o.position.y = 0.05 + Math.sin(c.salto * Math.PI) * 0.6 + (c.hecha ? Math.sin(t * 3 + c.o.position.x) * 0.04 : 0);
      }
      m.camara.position.x = Math.sin(t * 0.3) * 0.4;
      m.camara.lookAt(0, 0, 0.3);
    },
  };
}

// cara de carta con una imagen (criatura) o un dibujo
export function caraImagen(img, fondo = '#fff6fb', borde = '#ff8fc5') {
  return texCanvas(256, 320, (g) => {
    g.fillStyle = fondo; g.fillRect(0, 0, 256, 320); g.strokeStyle = borde; g.lineWidth = 14; g.strokeRect(10, 10, 236, 300);
    if (img) { const r = Math.min(200 / img.width, 240 / img.height); const w = img.width * r, h = img.height * r; g.drawImage(img, (256 - w) / 2, (320 - h) / 2, w, h); }
  });
}
export function caraDibujo(pinta, fondo = '#fffaf0', borde = '#ffb347') {
  const t = texCanvas(256, 320, (g) => { g.fillStyle = fondo; g.fillRect(0, 0, 256, 320); g.strokeStyle = borde; g.lineWidth = 14; g.strokeRect(10, 10, 236, 300); g.save(); g.translate(128, 160); pinta(g); g.restore(); });
  return t;
}
