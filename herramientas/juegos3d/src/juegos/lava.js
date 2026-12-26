// Caldera de Engranes · Carrera de lava
import { corredor } from '../plantillas/corredor.js';
import { roca, malla, toon, brillante, cristal, azar, elige, ficha, texPatron } from '../kit.js';
import { THREE } from '../nucleo.js';
export const meta = { titulo: 'Carrera de lava', ayuda: 'Corre por la Caldera: salta los charcos de lava y las rocas, cambia de carril ante las chimeneas.', tiempo: 70, vidas: 3, factor: 14, tope: 30000, musica: [[0, 3, 7, 10, 12, 10, 7, 3], 196, 140] };
function charco() { const g = new THREE.Group(); const c = malla('cil', brillante('#ff7a1a', 2.6), [0, 0.03, 0], [1, 0.06, 0.9], false); g.add(c); for (let i = 0; i < 3; i++) g.add(malla('esfera', brillante('#ffd23f', 3), [azar(-0.5, 0.5), 0.1, azar(-0.4, 0.4)], 0.12, false)); return g; }
function chimenea() { const g = new THREE.Group(); g.add(malla('cil', toon('#7a5c4a'), [0, 1.1, 0], [0.55, 2.2, 0.55])); g.add(malla('cil', toon('#c9a227', { emisivo: '#ff9f1c', intensidad: 0.3 }), [0, 2.25, 0], [0.7, 0.2, 0.7])); g.add(malla('toro', toon('#c9a227'), [0, 1.1, 0], [0.6, 0.6, 0.6])); g.children[2].rotation.x = Math.PI / 2; return g; }
function engrane(r = 1, color = '#c9a227') { const g = new THREE.Group(); g.add(malla('cil', toon(color), [0, 0, 0], [r, 0.25, r])); for (let i = 0; i < 8; i++) { const d = malla('caja', toon(color), [Math.cos(i / 8 * 6.28) * r, 0, Math.sin(i / 8 * 6.28) * r], [0.35 * r, 0.25, 0.35 * r]); d.rotation.y = -i / 8 * 6.28; g.add(d); } g.rotation.x = Math.PI / 2; return g; }
const _brasa = new THREE.Vector3();
const BRASA = { color: ['#ff7a1a', '#ffd23f'], n: 1, vel: 3, sube: 1, gravedad: -1, vida: 1.6, tam: 0.25 };
export function iniciar(J) {
  const engranes = []; // los del decorado, que giran
  return corredor(J, {
    ambiente: { cielo: ['#3b1e3f', '#c4553a', '#ffb36b'], niebla: '#a8483a', cerca: 20, lejos: 95, luzCielo: 0xffd0a0, luzSuelo: 0x803030, hemi: 1.4, sol: 0xffb36b },
    suelo: '#6b4a45', motas: ['#8a5f55', '#ff7a1a', '#5a3d3a'], pista: '#9c7a6a', pistaMotas: ['#b38b78', '#7a5c4a'],
    obstaculos: [
      { crear: charco, alto: 0.25, largo: 1.1 },
      { crear: () => roca('#5a4040', 0.75), alto: 0.75 },
      { crear: chimenea, salta: false },
    ],
    premio: () => cristal('#ffb347', 0.5, 1.2),
    decorar: () => { const r = Math.random(); if (r < 0.35) { const g = engrane(azar(1.2, 2.4), elige(['#c9a227', '#b08d57', '#8f8f99'])); g.position.y = azar(2, 4); g.userData.gira = azar(-1, 1); engranes.push(g); return g; } if (r < 0.7) return roca(elige(['#5a4040', '#6b4a45']), azar(1, 2.5)); return cristal('#ff7a1a', azar(1, 2), 1.4); },
    update: (J, dt) => {
      for (let i = engranes.length - 1; i >= 0; i--) {
        if (!engranes[i].parent) { engranes.splice(i, 1); continue; } // ya quedó atrás
        engranes[i].rotation.y += engranes[i].userData.gira * dt;
      }
      if (Math.random() < dt * 12) J.part.emite(_brasa.set(azar(-12, 12), 0.2, azar(-60, 0)), BRASA);
    },
    colorBrillo: ['#ffb347', '#ffd23f'], ptsPremio: 12,
  });
}
