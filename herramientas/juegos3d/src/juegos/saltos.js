// Ciudad de los Héroes · Saltos de héroe
import { ambiente, suelo, malla, toon, brillante, nube, estrellaGema, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
export const meta = { titulo: 'Saltos de héroe', ayuda: 'Mantén presionado para cargar el salto y suelta para brincar a la siguiente columna. Caer en el centro da puntos dobles.', tiempo: 60, vidas: 3, factor: 11, tope: 30000, musica: [[0, 4, 7, 11, 12, 7, 4, 2], 294, 110] };
export function iniciar(J) {
  const m = J.m, e = J.escena;
  ambiente(m, { cielo: ['#4f9dff', '#d6ecff', '#fff7e0'], niebla: '#e6f2ff', cerca: 18, lejos: 70, sombraTam: 16 });
  suelo(m, '#7fd17f', { y: -6 });
  for (let i = 0; i < 10; i++) { const n = nube(azar(2, 3.5)); n.position.set(azar(-10, 40), azar(-4, 6), azar(-20, -8)); e.add(n); }
  const cols = [];
  const columna = (x) => { const r = azar(0.75, 1.15); const g = new THREE.Group(); g.add(malla('cil', toon('#f2ead8'), [0, -3, 0], [r, 6, r])); g.add(malla('cil', toon(elige(['#ffd23f', '#ff8fc5', '#8fd3ff', '#b197fc'])), [0, 0.06, 0], [r + 0.15, 0.25, r + 0.15])); g.add(malla('cil', brillante('#ffffff', 1.3), [0, 0.2, 0], [0.22, 0.02, 0.22], false)); g.position.set(x, 0, 0); e.add(g); cols.push({ g, r, x }); if (Math.random() < 0.35) { const s = estrellaGema('#ffd23f', 0.3); s.position.set(x, 1.1, 0); e.add(s); cols[cols.length - 1].est = s; } };
  columna(0); let sig = 0; for (let i = 0; i < 4; i++) { sig += azar(2.6, 4.2); columna(sig); }
  const yo = J.criatura(J.texPet, 1.4); yo.mirarCamara = false;
  let actual = 0, carga = 0, cargando = false, volando = false, px = 0, py = 0.2, camX = 0;
  const barra = document.createElement('div'); barra.style.cssText = 'position:absolute;left:50%;bottom:6%;transform:translateX(-50%);width:40%;height:3.4vmin;border-radius:99px;background:rgba(255,255,255,.85);border:.5vmin solid #fff;overflow:hidden;box-shadow:0 .6vmin 0 rgba(74,53,82,.25)'; const lleno = document.createElement('i'); lleno.style.cssText = 'display:block;height:100%;width:0;background:linear-gradient(90deg,#7ee08a,#ffd23f,#ff6b6b)'; barra.appendChild(lleno); document.getElementById('hud').appendChild(barra);
  const empieza = () => { if (!J.jugando || volando) return; cargando = true; carga = 0; };
  const suelta = () => {
    if (!cargando) return; cargando = false; volando = true; J.son.fx('salto');
    const dist = carga * 7.2, x0 = px, x1 = px + dist, t0 = performance.now(), dur = 520 + dist * 40;
    const fn = () => {
      const k = Math.min(1, (performance.now() - t0) / dur); px = x0 + (x1 - x0) * k; py = 0.2 + Math.sin(k * Math.PI) * (1.2 + dist * 0.35);
      if (k < 1) { requestAnimationFrame(fn); return; }
      const destino = cols.find((c) => Math.abs(c.x - x1) < c.r + 0.15 && c !== cols[actual]);
      if (destino) {
        actual = cols.indexOf(destino); px = x1; py = 0.2; volando = false; yo.apretar(1);
        const centro = Math.abs(destino.x - x1) < 0.28; const pts = centro ? 40 : 20; J.sumar(pts, new THREE.Vector3(px, 1.6, 0)); J.son.fx(centro ? 'brillo' : 'punto'); if (centro) J.hud.aviso('¡Al centro!', 'oro');
        J.part.emite(new THREE.Vector3(px, 0.3, 0), { color: centro ? ['#ffd23f', '#fff'] : ['#ffffff'], n: centro ? 18 : 8, vel: 3, forma: 'estrella' });
        if (destino.est) { e.remove(destino.est); destino.est = null; J.sumar(25); J.son.fx('brillo'); }
        sig += azar(2.4, 4.4) + Math.min(1.2, actual * 0.05); columna(sig);
      } else {
        // cae y vuelve a la columna anterior
        const t1 = performance.now(); const cae = () => { const kk = Math.min(1, (performance.now() - t1) / 500); py = 0.2 - kk * 6; if (kk < 1) { requestAnimationFrame(cae); return; } J.golpe(new THREE.Vector3(px, 0, 0)); px = cols[actual].x; py = 0.2; volando = false; }; cae();
      }
    };
    fn();
  };
  J.bot = () => { if (volando) return null; const sig = cols[actual + 1]; if (!sig) return null; if (!cargando) return { baja: true }; return carga * 7.2 >= sig.x - px - 0.05 ? { sube: true } : null; };
  J.ent.on((ev) => { if (ev.tipo === 'toque' || (ev.tipo === 'tecla' && ev.k === 'accion')) empieza(); if (ev.tipo === 'suelta') suelta(); });
  addEventListener('keyup', (ev) => { if (ev.code === 'Space') suelta(); });
  J.hud.ayuda('Mantén presionado para cargar el salto y suelta para brincar'); setTimeout(() => J.hud.ayuda(''), 5500);
  return {
    update(dt, t) {
      if (cargando) { carga = Math.min(1, carga + dt * 0.75); yo.estira = carga * 0.8; }
      lleno.style.width = (carga * 100) + '%'; barra.style.opacity = cargando ? 1 : 0.5;
      yo.g.position.set(px, py, 0); camX += (px + 3 - camX) * Math.min(1, dt * 3);
      m.camara.position.set(camX - 1, 3.2, 9.5); m.camara.lookAt(camX, 0.4, 0);
      if (m.sol) { m.sol.position.set(camX + 6, 18, 10); m.sol.target.position.set(camX, 0, 0); }
      cols.forEach((c) => { if (c.est) c.est.rotation.y += dt * 2; });
      for (let i = cols.length - 1; i >= 0; i--) if (cols[i].x < camX - 16 && i < actual) { e.remove(cols[i].g); if (cols[i].est) e.remove(cols[i].est); cols.splice(i, 1); actual--; }
    },
  };
}
