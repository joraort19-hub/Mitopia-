// Ciudad de los Héroes · Gol de héroe
import { ambiente, suelo, malla, toon, brillante, texImagen, Criatura, ESPECIES, azar, elige, texCanvas } from '../kit.js';
import { THREE, espera } from '../nucleo.js';
export const meta = { titulo: 'Gol de héroe', ayuda: 'Toca dentro de la portería para patear. Al portero le cuesta llegar a las esquinas, y los aros dorados dan puntos extra.', tiempo: 60, factor: 10, tope: 30000, musica: [[0, 4, 7, 4, 9, 7, 4, 2], 262, 120] };
export async function iniciar(J) {
  const m = J.m, e = J.escena;
  ambiente(m, { cielo: ['#4f9dff', '#cfe8ff', '#fff7e0'], niebla: '#e6f2ff', cerca: 30, lejos: 100, solPos: [6, 20, 14] });
  const pasto = texCanvas(256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#7fd17f' : '#6cc56c'; g.fillRect(0, i * 32, 256, 32); } }); pasto.wrapS = pasto.wrapT = THREE.RepeatWrapping;
  suelo(m, '#ffffff', { map: pasto }); pasto.repeat.set(10, 10);
  const PW = 7, PH = 2.8, PZ = -8;
  const marco = toon('#ffffff'); e.add(malla('cil', marco, [-PW / 2, PH / 2, PZ], [0.12, PH, 0.12])); e.add(malla('cil', marco, [PW / 2, PH / 2, PZ], [0.12, PH, 0.12])); const trav = malla('cil', marco, [0, PH, PZ], [0.12, PW, 0.12]); trav.rotation.z = Math.PI / 2; e.add(trav);
  const red = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH, 14, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.5 })); red.position.set(0, PH / 2, PZ - 1); e.add(red);
  for (let i = 0; i < 14; i++) { const c = new THREE.Group(); c.add(malla('caja', toon(elige(['#ff6b6b', '#4dabf7', '#ffd23f', '#7ee08a'])), [0, 1.5, 0], [1.6, 3, 1.6])); c.position.set(-13 + i * 2, 0, -16); e.add(c); }
  m.camara.position.set(0, 2.4, 6.5); m.camara.lookAt(0, 1.3, PZ);
  const tp = await texImagen('../img/especies/' + elige(['zarpon', 'rino', 'trompo', 'krok', 'jabato']) + '.webp');
  const portero = new Criatura(m, tp, 1.9); m.agrega(portero); portero.g.position.set(0, 0, PZ + 0.4);
  const yo = J.criatura(J.texPet, 1.4); yo.g.position.set(-1.4, 0, 4.2);
  const balon = new THREE.Group(); const bm = malla('esfera', toon('#ffffff'), [0, 0, 0], 0.28); balon.add(bm); for (let i = 0; i < 6; i++) { const p = malla('esfera', toon('#3a2a52'), [0, 0, 0], 0.09, false); const d = new THREE.Vector3().randomDirection().multiplyScalar(0.25); p.position.copy(d); balon.add(p); } e.add(balon);
  const aros = [];
  const ponAro = () => { const a = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 8, 28), brillante('#ffd23f', 2.2)); a.position.set(elige([-1, 1]) * azar(2.2, 3.0), azar(0.6, 2.2), PZ + 0.1); e.add(a); aros.push(a); };
  ponAro();
  let tirando = false, porteroX = 0, porteroMeta = 0, goles = 0;
  const inicio = new THREE.Vector3(0, 0.28, 3.6); balon.position.copy(inicio);
  const rc = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), -PZ);
  async function tira(nx, ny) {
    if (tirando || !J.jugando) return; rc.setFromCamera(new THREE.Vector2(nx, ny), m.camara); const obj = new THREE.Vector3(); if (!rc.ray.intersectPlane(plano, obj)) return;
    obj.x = Math.max(-PW / 2 - 1, Math.min(PW / 2 + 1, obj.x)); obj.y = Math.max(0.3, Math.min(PH + 1, obj.y));
    tirando = true; J.son.fx('golpe'); yo.apretar(1);
    // el portero adivina: va hacia el tiro con retraso y error
    const err = azar(-1.4, 1.4) * (1 - Math.min(0.6, goles * 0.04)); porteroMeta = Math.max(-PW / 2 + 0.6, Math.min(PW / 2 - 0.6, obj.x + err));
    const t0 = performance.now(), dur = 620, curva = azar(-0.8, 0.8);
    await new Promise((res) => { const fn = () => { const k = Math.min(1, (performance.now() - t0) / dur); balon.position.set(inicio.x + (obj.x - inicio.x) * k + Math.sin(k * Math.PI) * curva, inicio.y + (obj.y - inicio.y) * k + Math.sin(k * Math.PI) * 0.8, inicio.z + (obj.z - inicio.z) * k); balon.rotation.x -= 0.4; if (k < 1) requestAnimationFrame(fn); else res(); }; fn(); });
    const dentro = Math.abs(obj.x) < PW / 2 - 0.15 && obj.y < PH - 0.1;
    const atajada = Math.abs(porteroX - obj.x) < 1.05 && obj.y < 2.3;
    if (!dentro) { J.hud.aviso('¡Afuera!', 'mal'); J.son.fx('mal'); }
    else if (atajada) { J.hud.aviso('¡Atajada!', 'mal'); J.son.fx('mal'); portero.apretar(1); }
    else {
      goles++; let pts = 30 + Math.round(Math.abs(obj.x) * 6); J.son.fx('gana'); m.sacude(0.15);
      for (let i = aros.length - 1; i >= 0; i--) if (aros[i].position.distanceTo(obj) < 0.7) { pts += 50; J.hud.aviso('¡Por el aro!', 'oro'); e.remove(aros[i]); aros.splice(i, 1); setTimeout(ponAro, 600); }
      J.sumar(pts, obj.clone()); J.hud.aviso('¡GOL!', 'oro'); J.part.emite(obj, { color: ['#ffd23f', '#ff6b6b', '#4dabf7', '#7ee08a'], n: 30, vel: 6, forma: 'estrella' });
      red.position.z = PZ - 1.4; setTimeout(() => (red.position.z = PZ - 1), 200);
    }
    J.hud.extra('<i>⚽</i> ' + goles + ' goles');
    await espera(650); balon.position.copy(inicio); porteroMeta = 0; tirando = false;
  }
  J.bot = () => (tirando ? null : { p: new THREE.Vector3(porteroX > 0 ? -PW / 2 + 0.6 : PW / 2 - 0.6, 1.2, PZ) });
  J.ent.on((ev) => { if (ev.tipo === 'toque') tira(ev.nx, ev.ny); });
  J.hud.ayuda('Toca la portería donde quieras patear'); setTimeout(() => J.hud.ayuda(''), 5000);
  return {
    update(dt, t) {
      if (!tirando) porteroMeta = Math.sin(t * (1.2 + goles * 0.05)) * 1.6;
      porteroX += (porteroMeta - porteroX) * Math.min(1, dt * (tirando ? 4.2 : 3));
      portero.g.position.x = porteroX; portero.alturaY = tirando ? Math.max(0, Math.sin(t * 10)) * 0.3 : 0;
      aros.forEach((a, i) => { a.rotation.y = Math.sin(t * 2 + i) * 0.5; });
    },
  };
}
