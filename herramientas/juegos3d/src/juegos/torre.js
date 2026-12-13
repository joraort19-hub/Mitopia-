// Villa Dulce · Torre de gelatina
import { ambiente, suelo, malla, toon, brillante, arbol, hongo, nube, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
export const meta = { titulo: 'Torre de gelatina', ayuda: 'Apila gelatinas lo más alto que puedas: toca para soltar cada una. Lo que sobresale, se cae. ¡Si atinas exacto, crece!', tiempo: 90, factor: 10, tope: 30000, musica: [[0, 4, 7, 9, 12, 9, 7, 4], 349, 112] };
const COL = ['#ff6fa5', '#ffd23f', '#7ee08a', '#4dabf7', '#b197fc', '#ff9f1c'];
export function iniciar(J) {
  const m = J.m, e = J.escena, H = 0.55;
  ambiente(m, { cielo: ['#ff9ad1', '#ffd6ec', '#fff3c4'], niebla: '#ffe0f0', cerca: 20, lejos: 70, luzSuelo: 0xffb6d5, sombraTam: 14 });
  suelo(m, '#ffd6ec');
  for (let i = 0; i < 14; i++) { const a = elige([() => arbol('dulce', elige(COL), '#fff', azar(1.2, 2)), () => hongo(elige(['#ff6fa5', '#ffb347', '#b197fc']), azar(1.2, 2.2))])(); const ang = azar(Math.PI + 0.35, 2 * Math.PI - 0.35), r = azar(7, 14); a.position.set(Math.cos(ang) * r, 0, Math.sin(ang) * r - 3); e.add(a); }
  for (let i = 0; i < 6; i++) { const n = nube(azar(1.5, 2.5), '#fff0f7'); n.position.set(azar(-14, 14), azar(9, 16), azar(-14, -6)); e.add(n); }
  const plato = malla('cil', toon('#ffffff'), [0, 0.15, 0], [2.6, 0.3, 2.6]); e.add(plato);
  const yo = J.criatura(J.texPet, 1.5); yo.g.position.set(-3.6, 0, 2);
  const pila = []; let w = 2.6, d = 2.6, cx = 0, cz = 0, actual = null, eje = 'x', dir = 1, vel = 2.6, nivel = 0, caidos = [], racha = 0;
  const bloque = (w, d, col) => { const b = malla('caja', toon(col, { emisivo: col, intensidad: 0.12, transparente: true, opacidad: 0.92, unico: true }), [0, 0, 0], [w, H, d]); const brillo = malla('caja', toon('#ffffff', { transparente: true, opacidad: 0.35 }), [0, H * 0.32, 0], [w * 0.92, H * 0.12, d * 0.92], false); b.add(brillo); brillo.scale.set(1 / w * w * 0.92 / 0.92, 1, 1); brillo.scale.set(1, 1, 1); brillo.position.y = 0.32; brillo.scale.set(0.92, 0.12, 0.92); e.add(b); return b; };
  const base = bloque(w, d, COL[0]); base.position.set(0, 0.3 + H / 2, 0); pila.push(base);
  const nuevo = () => { nivel++; eje = nivel % 2 ? 'x' : 'z'; const b = bloque(w, d, COL[nivel % COL.length]); b.position.set(eje === 'x' ? -4.5 : cx, 0.3 + H / 2 + nivel * H, eje === 'z' ? -4.5 : cz); if (eje === 'x') b.position.z = cz; else b.position.x = cx; actual = b; dir = 1; vel = Math.min(6, 2.6 + nivel * 0.12); };
  function suelta() {
    if (!actual || !J.jugando) return;
    const p = actual.position, off = eje === 'x' ? p.x - cx : p.z - cz, tam = eje === 'x' ? w : d, sobra = Math.abs(off);
    if (sobra >= tam) { // fallo total
      caidos.push({ o: actual, v: new THREE.Vector3(0, 0, 0), g: new THREE.Vector3(dir * 2, 0, 0) }); actual = null; J.son.fx('mal'); J.fin(); return;
    }
    const exacto = sobra < 0.08;
    if (exacto) { if (eje === 'x') p.x = cx; else p.z = cz; racha++; J.son.fx('brillo'); J.hud.aviso('¡Exacto!' + (racha > 1 ? ' ×' + racha : ''), 'oro'); if (racha >= 3) { if (eje === 'x') w = Math.min(2.6, w + 0.15); else d = Math.min(2.6, d + 0.15); } J.sumar(20 + racha * 5); }
    else {
      racha = 0; J.son.nota(392 + nivel * 20, 0, 0.15, 'triangle', 0.1);
      const nuevoT = tam - sobra; const resto = sobra; const signo = Math.sign(off);
      // trozo que cae
      const col = actual.material.color.getHex(); const caeW = eje === 'x' ? resto : w, caeD = eje === 'z' ? resto : d;
      const c = bloque(caeW, caeD, '#' + col.toString(16).padStart(6, '0'));
      c.position.copy(p); if (eje === 'x') c.position.x = cx + signo * (nuevoT / 2 + resto / 2) ; else c.position.z = cz + signo * (nuevoT / 2 + resto / 2);
      caidos.push({ o: c, v: new THREE.Vector3(signo * (eje === 'x' ? 1.5 : 0), 0, signo * (eje === 'z' ? 1.5 : 0)), r: azar(-2, 2) });
      if (eje === 'x') { w = nuevoT; cx = cx + off / 2; p.x = cx; } else { d = nuevoT; cz = cz + off / 2; p.z = cz; }
      actual.scale.set(w / actual.geometry.parameters.width * (eje === 'x' ? 1 : 1), 1, 1);
      actual.geometry.dispose(); actual.geometry = new THREE.BoxGeometry(w, H, d);
    }
    if (exacto) { actual.geometry.dispose(); actual.geometry = new THREE.BoxGeometry(w, H, d); if (eje === 'x') actual.position.x = cx; else actual.position.z = cz; }
    actual.scale.set(1, 1, 1);
    J.sumar(10 + nivel); yo.apretar(0.8); J.part.emite(actual.position.clone().setY(actual.position.y + H / 2), { color: [COL[nivel % COL.length], '#ffffff'], n: 10, vel: 3, forma: 'estrella' });
    pila.push(actual); actual = null; nuevo();
  }
  J.bot = () => { if (!actual) return null; const off = eje === 'x' ? actual.position.x - cx : actual.position.z - cz; return Math.abs(off) < 0.3 ? { k: 'accion' } : null; };
  J.ent.on((ev) => { if (ev.tipo === 'toque' || (ev.tipo === 'tecla' && (ev.k === 'accion' || ev.k === 'abajo'))) suelta(); });
  J.hud.ayuda('Toca para soltar la gelatina encima de la torre'); setTimeout(() => J.hud.ayuda(''), 5000);
  let camY = 3;
  return {
    empieza() { nuevo(); },
    update(dt, t) {
      if (actual && J.jugando) { const k = eje === 'x' ? 'x' : 'z'; actual.position[k] += dir * vel * dt; const c = eje === 'x' ? cx : cz; if (actual.position[k] > c + 4.5) dir = -1; if (actual.position[k] < c - 4.5) dir = 1; }
      for (let i = caidos.length - 1; i >= 0; i--) { const c = caidos[i]; c.v.y -= 14 * dt; c.o.position.addScaledVector(c.v, dt); c.o.rotation.z += (c.r || 1) * dt; if (c.o.position.y < -6) { e.remove(c.o); caidos.splice(i, 1); } }
      pila.forEach((b, i) => { const s = 1 + Math.sin(t * 6 - i * 0.6) * 0.012; b.scale.set(s, 1 / s, s); });
      camY += ((0.3 + nivel * H + 3) - camY) * Math.min(1, dt * 3);
      m.camara.position.set(Math.sin(t * 0.25) * 2 + 6, camY + 3.5, 9); m.camara.lookAt(0, camY - 1.5, 0);
      if (m.sol) { m.sol.position.set(6, camY + 16, 8); m.sol.target.position.set(0, camY - 2, 0); }
      J.hud.extra('<i>▲</i> ' + nivel + ' pisos');
    },
  };
}
