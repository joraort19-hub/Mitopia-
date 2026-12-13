// Ciudad Coralina · Coro de caracolas
import { ambiente, suelo, malla, toon, brillante, azar, elige, texPatron } from '../kit.js';
import { THREE, espera } from '../nucleo.js';
export const meta = { titulo: 'Coro de caracolas', ayuda: 'Las caracolas cantan una melodía: escucha, mira cuáles brillan y repítela en el mismo orden.', tiempo: 120, vidas: 3, factor: 9, tope: 30000 };
export function iniciar(J) {
  const m = J.m, e = J.escena;
  ambiente(m, { cielo: ['#0a6b9c', '#2fb3d9', '#9ff0ff'], niebla: '#3fb8d9', cerca: 12, lejos: 50, luzCielo: 0xc8f6ff, luzSuelo: 0x2a6f8f, sol: 0xc8f6ff, hemi: 1.8 });
  suelo(m, '#f0d9a8', { map: texPatron('#f0d9a8', ['#e6c98f', '#ffffff', '#ffb3c1'], 256, 70, 6) });
  m.camara.position.set(0, 6.5, 8.5); m.camara.lookAt(0, 0.6, 0);
  const COL = ['#ff8fc5', '#ffd23f', '#7ee08a', '#b197fc'], NOT = [392, 494, 587, 698];
  const POS = [[-3, 0, 0.6], [-1, 0, -1.2], [1, 0, -1.2], [3, 0, 0.6]];
  // conchas de abanico (de pie, mirando a la cámara): costillas que salen de la bisagra
  const conchas = POS.map((p, i) => {
    const g = new THREE.Group(); const mat = toon(COL[i], { emisivo: COL[i], intensidad: 0.1, unico: true }); const claro = toon('#fff7ee');
    const abanico = new THREE.Group(); abanico.position.y = 0.2; abanico.rotation.x = -0.35; g.add(abanico);
    for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.3; const c = malla('cap', mat, [Math.sin(a) * 0.55, Math.cos(a) * 0.55, 0], [0.26, 0.9, 0.16]); c.rotation.z = -a; abanico.add(c); }
    abanico.add(malla('esfera', mat, [0, 0.62, -0.06], [1.05, 0.95, 0.12]));
    abanico.add(malla('caja', mat, [0, 0.02, 0], [0.42, 0.22, 0.16]));
    abanico.add(malla('esfera', claro, [0, 0.1, 0.12], [0.12, 0.1, 0.06], false));
    g.add(malla('cil', toon('#f6e7c8'), [0, 0.05, 0], [1, 0.1, 1]));
    g.position.set(...p); e.add(g); return { g, mat, luz: 0, abanico };
  });
  for (let i = 0; i < 12; i++) { const c = new THREE.Group(); const col = elige(['#ff7a8a', '#ffb347', '#b197fc', '#ff8fc5', '#4fd1c5']); for (let k = 0; k < 4; k++) { const b = malla('cap', toon(col), [azar(-0.4, 0.4), azar(0.6, 1.4), azar(-0.4, 0.4)], [0.25, azar(1, 2), 0.25]); b.rotation.set(azar(-0.5, 0.5), 0, azar(-0.5, 0.5)); c.add(b); } c.position.set(elige([-1, 1]) * azar(5, 10), 0, azar(-10, 1)); e.add(c); }
  const yo = J.criatura(J.texPet, 1.6); yo.g.position.set(0, 0, 2.6);
  let sec = [], paso = 0, turno = false, ronda = 0;
  const ilumina = (i, d = 0.35) => { conchas[i].luz = 1; J.son.nota(NOT[i], 0, d, 'sine', 0.16); J.son.nota(NOT[i] * 2, 0, d, 'triangle', 0.04); J.part.emite(conchas[i].g.position.clone().setY(1.6), { color: [COL[i], '#ffffff'], n: 8, vel: 2.5, sube: 1, forma: 'estrella' }); };
  async function toca() {
    turno = false; J.hud.ayuda('Escucha…'); await espera(700);
    for (const i of sec) { if (!J.jugando) return; ilumina(i, 0.4); await espera(Math.max(260, 560 - ronda * 18)); }
    paso = 0; turno = true; J.hud.ayuda('¡Tu turno!');
  }
  function nuevaRonda() { ronda++; sec.push(Math.floor(Math.random() * 4)); J.hud.extra('<i>♫</i> Ronda ' + ronda); toca(); }
  const rc = new THREE.Raycaster();
  async function elige_(i) {
    if (!turno || !J.jugando) return; ilumina(i);
    if (i === sec[paso]) { paso++; J.sumar(10); if (paso === sec.length) { turno = false; J.sumar(25 * ronda, conchas[i].g.position.clone().setY(2)); J.son.fx('gana'); yo.apretar(1); await espera(800); nuevaRonda(); } }
    else { turno = false; J.son.fx('mal'); J.golpe(conchas[i].g.position.clone().setY(1)); if (J.jugando) { J.hud.aviso('Otra vez la misma melodía', 'mal'); await espera(900); toca(); } }
  }
  J.bot = () => (turno ? { p: conchas[sec[paso]].g.position.clone().setY(0.7) } : null);
  const TEC = { izq: 0, arriba: 1, der: 3, abajo: 2 };
  J.ent.on((ev) => {
    if (ev.tipo === 'tecla' && ev.k in TEC) elige_(TEC[ev.k]);
    if (ev.tipo === 'toque') { rc.setFromCamera(new THREE.Vector2(ev.nx, ev.ny), m.camara); let mejor = -1, md = 1.4; conchas.forEach((c, i) => { const d = rc.ray.distanceToPoint(c.g.position.clone().setY(0.7)); if (d < md) { md = d; mejor = i; } }); if (mejor >= 0) elige_(mejor); }
  });
  return {
    empieza() { nuevaRonda(); },
    update(dt, t) {
      conchas.forEach((c, i) => { c.luz = Math.max(0, c.luz - dt * 3); c.mat.emissiveIntensity = 0.1 + c.luz * 1.8; c.g.scale.setScalar(1 + c.luz * 0.12); c.g.rotation.y = Math.sin(t + i) * 0.1; });
      if (Math.random() < dt * 6) J.part.emite(new THREE.Vector3(azar(-6, 6), 0.2, azar(-6, 2)), { color: '#ffffff', n: 1, vel: 0.6, sube: 1, gravedad: -1.5, vida: 2, tam: 0.14 });
    },
  };
}
