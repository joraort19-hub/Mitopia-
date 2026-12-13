// Ciudad Coralina · Conchas saltarinas
import { ambiente, suelo, malla, toon, brillante, arbol, azar, elige, texCanvas } from '../kit.js';
import { THREE, espera } from '../nucleo.js';
export const meta = { titulo: 'Conchas saltarinas', ayuda: 'Lanza conchas planas sobre la laguna. Detén la barra de fuerza en la zona dorada para que reboten muchas veces.', tiempo: 60, factor: 11, tope: 30000, musica: [[0, 2, 4, 7, 9, 12, 9, 7], 262, 96] };
export function iniciar(J) {
  const m = J.m, e = J.escena;
  ambiente(m, { cielo: ['#57b8ff', '#bdeaff', '#fff4e0'], niebla: '#cdeeff', cerca: 30, lejos: 120 });
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshToonMaterial({ color: '#4fc3e8', emissive: new THREE.Color('#1a6f9a'), emissiveIntensity: 0.15 })); agua.rotation.x = -Math.PI / 2; agua.receiveShadow = true; e.add(agua);
  const playa = malla('caja', toon('#f3dca0'), [0, -0.3, 6], [40, 0.8, 8], false); playa.receiveShadow = true; e.add(playa);
  for (let i = 0; i < 10; i++) { const p = arbol('palmera', '#3fae7a', '#a8703a', azar(1.2, 1.8)); p.position.set(elige([-1, 1]) * azar(5, 16), 0.1, azar(3, 8)); e.add(p); }
  for (let i = 0; i < 6; i++) { const isla = malla('esfera', toon('#7fd17f'), [azar(-30, 30), -1, azar(-70, -40)], [azar(4, 8), 2.5, azar(3, 6)], false); e.add(isla); }
  m.camara.position.set(0, 3.2, 9); m.camara.lookAt(0, 0.5, -8);
  const yo = J.criatura(J.texPet, 1.6); yo.g.position.set(-1.2, 0.1, 4.2);
  const barra = document.createElement('div'); barra.style.cssText = 'position:absolute;left:50%;bottom:7%;transform:translateX(-50%);width:56%;height:4.5vmin;border-radius:99px;background:linear-gradient(90deg,#9ee39b 0 62%,#ffd23f 62% 78%,#ff8fc5 78% 100%);border:.6vmin solid #fff;box-shadow:0 .6vmin 0 rgba(74,53,82,.25)'; const aguja = document.createElement('i'); aguja.style.cssText = 'position:absolute;top:-1.2vmin;width:1.4vmin;height:6.5vmin;background:#5a4566;border-radius:99px;border:.4vmin solid #fff;left:0'; barra.appendChild(aguja); document.getElementById('hud').appendChild(barra);
  let f = 0, dir = 1, lanzando = false, tiros = 0;
  const ondas = [];
  const onda = (x, z) => { const o = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 32), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, side: THREE.DoubleSide })); o.rotation.x = -Math.PI / 2; o.position.set(x, 0.03, z); e.add(o); ondas.push({ o, t: 0 }); };
  async function lanza() {
    if (lanzando || !J.jugando) return; lanzando = true; tiros++;
    const fuerza = f; const dorado = fuerza >= 0.62 && fuerza <= 0.78; const exacto = Math.abs(fuerza - 0.70) < 0.03;
    const saltos = exacto ? 9 : dorado ? 6 + Math.round((0.08 - Math.abs(fuerza - 0.7)) * 25) : Math.max(1, Math.round(fuerza * 6));
    J.son.fx('salto'); yo.apretar(1);
    const c = malla('cil', toon(elige(['#ff8fc5', '#ffd23f', '#b197fc', '#ffffff'])), [-0.8, 1.2, 3.8], [0.32, 0.08, 0.26]); e.add(c);
    let x = -0.8, z = 3.8, y = 1.2, paso = 2.6 + fuerza * 2.2, alto = 1.2;
    for (let s = 0; s <= saltos; s++) {
      const z1 = z - paso, x1 = x + azar(-0.5, 0.5); const t0 = performance.now(), d = 260 + paso * 40;
      await new Promise((res) => { const fn = () => { const k = Math.min(1, (performance.now() - t0) / d); c.position.set(x + (x1 - x) * k, y * (1 - k) + Math.sin(k * Math.PI) * alto, z + (z1 - z) * k); c.rotation.y += 0.3; if (k < 1) requestAnimationFrame(fn); else res(); }; fn(); });
      x = x1; z = z1; y = 0.05;
      if (s < saltos) { onda(x, z); J.son.nota(660 + s * 60, 0, 0.12, 'sine', 0.1); J.part.emite(new THREE.Vector3(x, 0.1, z), { color: '#ffffff', n: 6, vel: 2, sube: 1, normal: true, brillo: 1 }); J.sumar(15 + s * 3, new THREE.Vector3(x, 0.6, z)); }
      paso *= 0.86; alto *= 0.7;
    }
    J.part.emite(c.position, { color: '#bfefff', n: 14, vel: 3, sube: 1, normal: true, brillo: 1 }); e.remove(c);
    J.hud.aviso(saltos + (saltos === 1 ? ' rebote' : ' rebotes') + (exacto ? ' · ¡perfecto!' : ''), exacto ? 'oro' : '');
    if (exacto) { J.sumar(60); J.son.fx('gana'); }
    await espera(500); lanzando = false;
  }
  J.ent.on((ev) => { if ((ev.tipo === 'toque' || (ev.tipo === 'tecla' && ev.k === 'accion'))) lanza(); });
  J.hud.ayuda('Toca para lanzar cuando la aguja esté en lo dorado'); setTimeout(() => J.hud.ayuda(''), 5000);
  return {
    update(dt, t) {
      if (!lanzando) { f += dir * dt * (0.9 + tiros * 0.04); if (f > 1) { f = 1; dir = -1; } if (f < 0) { f = 0; dir = 1; } }
      aguja.style.left = 'calc(' + (f * 100) + '% - .7vmin)';
      barra.style.opacity = J.jugando ? 1 : 0.3;
      for (let i = ondas.length - 1; i >= 0; i--) { const o = ondas[i]; o.t += dt; o.o.scale.setScalar(1 + o.t * 6); o.o.material.opacity = 1 - o.t; if (o.t > 1) { e.remove(o.o); ondas.splice(i, 1); } }
      agua.material.emissiveIntensity = 0.15 + Math.sin(t) * 0.03;
    },
  };
}
