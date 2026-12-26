// Isla Draco · Luciérnagas del castillo
import { blancos } from '../plantillas/blancos.js';
import { malla, toon, brillante, arbol, cristal, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { brumaEncantada, cieloDeDraco } from '../firmas/draco.js';
export const meta = { titulo: 'Luciérnagas del castillo', ayuda: 'Cae la noche en Isla Draco: atrapa las luciérnagas que revolotean. Las doradas valen mucho más.', tiempo: 60, factor: 10, tope: 30000, musica: [[0, 2, 3, 7, 8, 7, 3, 2], 247, 96] };
const luz = (col, s = 0.22) => () => { const g = new THREE.Group(); g.add(malla('esfera', brillante(col, 3), [0, 0, 0], s, false)); g.add(malla('esfera', toon('#4a3a2a'), [0, 0.05, -0.12], [s * 0.8, s * 0.7, s * 0.9], false)); for (const x of [-1, 1]) g.add(malla('esfera', toon('#ffffff', { transparente: true, opacidad: 0.6 }), [x * s * 1.1, s * 0.6, -0.1], [s * 0.9, s * 0.25, s * 0.6], false)); return g; };
const polilla = () => { const g = new THREE.Group(); g.add(malla('cap', toon('#5a4a6a'), [0, 0, 0], [0.18, 0.3, 0.18], false)); for (const x of [-1, 1]) g.add(malla('esfera', toon('#7a6a8a'), [x * 0.35, 0.05, 0], [0.38, 0.08, 0.3], false)); return g; };
const anima = (v, dt, t, k) => { v.o.position.set(v.base.x + Math.sin(t * v.fx + v.f) * 1.4, v.base.y + Math.sin(t * v.fy + v.f * 2) * 0.8, v.base.z + Math.cos(t * v.fx * 0.7 + v.f) * 0.6); v.o.scale.setScalar(Math.max(0.001, k)); };
const datos = () => ({ fx: azar(1, 2.4), fy: azar(1.5, 3), f: azar(0, 6) });
const CIELO = ['#141a44', '#34447a', '#7a5aa8'];
export function iniciar(J) {
  return blancos(J, {
    colorSuelo: '#2b3a4a', camara: [0, 4, 10], mira: [0, 2.2, 0], posMascota: [-5, 0, 4], sep: 0.7, vida: 2.6, tolerancia: 1.0, probMalo: 0.15, sonido: 'brillo',
    lugares: () => [azar(-6, 6), azar(1, 4.5), azar(-4, 2)],
    ambiente: { cielo: CIELO, cieloVivo: cieloDeDraco(CIELO), niebla: '#26305e', cerca: 14, lejos: 50, luzCielo: 0xa8b4ff, luzSuelo: 0x4a3a78, hemi: 1.5, solFuerza: 0.9, sol: 0xa0b0ff },
    buenos: [ { crear: luz('#c6ff7a'), anima, datos, alturaClic: 0 }, { crear: luz('#7affd8'), anima, datos, alturaClic: 0 } ],
    malos: [ { crear: polilla, anima, datos, alturaClic: 0, alTocar: (J) => J.sumar(-20) } ],
    especial: { crear: luz('#ffd23f', 0.3), anima, datos, pts: 40, color: ['#ffd23f', '#fff'] },
    extraEscena: (J) => {
      brumaEncantada(J, { color: '#aab8ff' });
      const c = new THREE.Group(); const p = toon('#5a5470');
      c.add(malla('caja', p, [0, 3, 0], [6, 6, 3])); for (const x of [-3.3, 3.3]) { c.add(malla('cil', p, [x, 4, 0], [1.1, 8, 1.1])); c.add(malla('cono', toon('#7a4fd8'), [x, 8.8, 0], [1.4, 1.8, 1.4])); }
      for (let i = 0; i < 6; i++) c.add(malla('caja', brillante('#ffd08a', 1.6), [-2 + i * 0.8, 4 + (i % 2), 1.55], [0.35, 0.6, 0.05], false));
      c.position.set(0, 0, -14); J.escena.add(c);
      for (let i = 0; i < 10; i++) { const a = arbol('pino', elige(['#2f5a4a', '#3a6a5a']), '#3a2a2a', azar(1.4, 2.4)); a.position.set(elige([-1, 1]) * azar(6, 12), 0, azar(-12, 2)); J.escena.add(a); }
      for (let i = 0; i < 4; i++) { const k = cristal('#b197fc', azar(1, 1.6), 1.2); k.position.set(azar(-8, 8), 0, azar(-9, -5)); J.escena.add(k); }
      const luna = malla('esfera', brillante('#fff6d6', 1.6), [12, 18, -60], 4, false); J.escena.add(luna);
    },
  });
}
