// Isla Draco · Guardianes del castillo
//
// Qué nubecitas llegan y por dónde lo decide `J.sorteo`; un nivel de Aventura puede ajustar las reglas de `ASEDIO`.
import { ambiente, suelo, malla, toon, brillante, arbol, cristal, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { retira } from '../motor/recursos.js';
import { brumaEncantada, cieloDeDraco } from '../firmas/draco.js';

const _punto = new THREE.Vector3();
const CIELO = ['#3a2d6b', '#8a6bc0', '#ffc7a0'];
// Segundos entre una nubecita y la siguiente, y lo aprisa que avanza la más lenta. Con el tiempo, más seguido y más aprisa.
const ASEDIO = { cada: 1.3, rapidez: 1.6 };
const CADA_MINIMO = 0.45;
const LLEGAN_DE_A_DOS = { desde: 25, probabilidad: 0.3 };   // pasados esos segundos, a veces llegan dos juntas
const PROBABILIDAD_DE_DORADA = 0.08;
export const meta = { titulo: 'Guardianes del castillo', ayuda: 'Unas nubecitas traviesas quieren apagar las antorchas del castillo: tócalas antes de que lleguen a la muralla.', tiempo: 60, vidas: 3, factor: 10, tope: 30000, musica: 'draco' };
export function iniciar(J) {
  const m = J.m, e = J.escena;
  ambiente(m, { cielo: CIELO, cieloVivo: cieloDeDraco(CIELO, { desde: 0.56 }), niebla: '#7a5ca8', cerca: 18, lejos: 60, luzCielo: 0xffe0f0, luzSuelo: 0x5a4080, hemi: 1.3 });
  suelo(m, '#6a8a6a');
  brumaEncantada(J, { alturas: [0.1], fuerza: 0.3, centro: [0, -6] }); // una sola capa, baja: no tapa a las nubecitas
  m.camara.position.set(0, 11, 12); m.camara.lookAt(0, 0, -2);
  const muro = new THREE.Group(); const p = toon('#a8a0c0');
  muro.add(malla('caja', p, [0, 0.9, 0], [14, 1.8, 1])); for (let i = -6; i <= 6; i += 1.5) muro.add(malla('caja', p, [i, 2, 0], [0.8, 0.6, 1.1]));
  for (const x of [-7.4, 7.4]) { muro.add(malla('cil', p, [x, 1.6, 0], [1, 3.2, 1])); muro.add(malla('cono', toon('#7a4fd8'), [x, 3.9, 0], [1.3, 1.6, 1.3])); }
  const antorchas = []; for (const x of [-4.5, -1.5, 1.5, 4.5]) { const a = malla('esfera', brillante('#ffb347', 2.6), [x, 2.6, 0.6], [0.2, 0.32, 0.2], false); muro.add(a); muro.add(malla('cil', toon('#5a3d2b'), [x, 2.15, 0.6], [0.06, 0.6, 0.06])); antorchas.push(a); }
  muro.position.z = 4; e.add(muro);
  for (let i = 0; i < 12; i++) { const a = arbol('pino', elige(['#2f6a4a', '#3a7a5a']), '#4a3a2a', azar(1.3, 2.2)); a.position.set(elige([-1, 1]) * azar(8, 13), 0, azar(-14, 3)); e.add(a); }
  for (let i = 0; i < 5; i++) { const c = cristal('#b197fc', azar(0.8, 1.4), 1); c.position.set(azar(-7, 7), 0, azar(-14, -8)); e.add(c); }
  const yo = J.criatura(J.texPet, 1.6); yo.g.position.set(0, 2.3, 4.4);
  const { sorteo } = J, reglas = J.ajusta(ASEDIO);
  const bichos = []; let prox = 1, t0 = 0;
  const nace = () => { const dorado = sorteo.probable(PROBABILIDAD_DE_DORADA); const g = new THREE.Group(); const col = dorado ? '#ffd23f' : elige(['#5a5470', '#6a5a8a', '#4a4a6a']); const mt = toon(col, { emisivo: dorado ? '#ffd23f' : '#000000', intensidad: dorado ? 0.6 : 0 }); [[0, 0.6, 0, 0.55], [0.45, 0.5, 0, 0.4], [-0.45, 0.5, 0, 0.4], [0, 0.95, 0, 0.38]].forEach(([x, y, z, r]) => g.add(malla('esfera', mt, [x, y, z], r))); for (const s of [-1, 1]) g.add(malla('esfera', toon('#ffffff'), [s * 0.17, 0.75, 0.45], 0.12, false)); for (const s of [-1, 1]) g.add(malla('esfera', toon('#2b1d3a'), [s * 0.17, 0.74, 0.55], 0.06, false)); g.position.set(sorteo.azar(-6, 6), 0, -15); e.add(g); bichos.push({ g, v: reglas.rapidez + sorteo.azar(0, 0.8) + t0 / 30, f: sorteo.azar(0, 6), dorado }); };
  J.bot = () => bichos[0] && { p: bichos[0].g.position.clone().setY(0.7) };
  J.ent.on((ev) => {
    if (ev.tipo !== 'toque' || !J.jugando) return;
    const rayo = m.rayo(ev.nx, ev.ny).ray;
    let mej = -1, md = 1.1; bichos.forEach((b, i) => { const d = rayo.distanceToPoint(_punto.copy(b.g.position).setY(0.7)); if (d < md) { md = d; mej = i; } }); if (mej < 0) { J.fallo(); return; }
    const b = bichos[mej]; bichos.splice(mej, 1);
    J.acierto(); J.sumar(b.dorado ? 40 : 12, _punto.copy(b.g.position).setY(1.2)); J.son.fx(b.dorado ? 'brillo' : 'pop'); yo.apretar(0.6);
    J.part.emite(_punto.setY(0.7), { color: b.dorado ? ['#ffd23f', '#fff'] : ['#ffffff', '#d0bfff'], n: 16, vel: 4, forma: 'estrella' });
    retira(b.g);
  });
  J.ayuda('Toca las nubecitas antes de que lleguen a la muralla');
  return {
    update(dt, t) {
      if (J.jugando) { t0 += dt; prox -= dt; if (prox <= 0) { nace(); if (t0 > LLEGAN_DE_A_DOS.desde && sorteo.probable(LLEGAN_DE_A_DOS.probabilidad)) nace(); prox = Math.max(CADA_MINIMO, reglas.cada - t0 / 50); } }
      for (let i = bichos.length - 1; i >= 0; i--) { const b = bichos[i]; b.g.position.z += b.v * dt; b.g.position.x += Math.sin(t * 2 + b.f) * dt; b.g.position.y = Math.abs(Math.sin(t * 6 + b.f)) * 0.3; if (b.g.position.z > 3) { bichos.splice(i, 1); if (J.jugando && !b.dorado && J.golpe(_punto.copy(b.g.position).setY(1))) { const a = antorchas[Math.floor(Math.random() * antorchas.length)]; a.scale.setScalar(0.5); J.luego(1.5, () => a.scale.set(0.2, 0.32, 0.2)); } retira(b.g); } } // con el talento Fuerza, `golpe` no cuenta: la muralla aguanta y la antorcha sigue encendida
      for (let i = 0; i < antorchas.length; i++) antorchas[i].scale.y = 0.32 + Math.sin(t * 18 + i) * 0.04;
    },
  };
}
