// Caldera de Engranes · Vagoneta de engranes
import { corredor } from '../plantillas/corredor.js';
import { roca, malla, toon, brillante, cristal, azar, elige, texCanvas } from '../kit.js';
import { THREE } from '../nucleo.js';
import { aireCaliente, brasas, campoDeLava } from '../firmas/caldera.js';
export const meta = { titulo: 'Vagoneta de engranes', ayuda: 'Viaja en vagoneta por las minas: cambia de riel, salta las vallas y junta cristales brillantes.', tiempo: 70, vidas: 3, factor: 14, tope: 30000, musica: [[0, 7, 3, 7, 5, 7, 3, 10], 220, 150] };
function valla() { const g = new THREE.Group(); const m = toon('#c9a227'); g.add(malla('caja', toon('#ff6b6b'), [0, 0.55, 0], [1.6, 0.25, 0.15])); g.add(malla('caja', m, [-0.7, 0.35, 0], [0.12, 0.7, 0.12])); g.add(malla('caja', m, [0.7, 0.35, 0], [0.12, 0.7, 0.12])); return g; }
function carro() { const g = new THREE.Group(); g.add(malla('caja', toon('#7a5c4a'), [0, 0.8, 0], [1.6, 1.1, 1.6])); g.add(malla('caja', toon('#c9a227'), [0, 1.38, 0], [1.7, 0.1, 1.7])); for (const x of [-0.6, 0.6]) for (const z of [-0.6, 0.6]) { const r = malla('cil', toon('#3a3a44'), [x, 0.25, z], [0.25, 0.1, 0.25]); r.rotation.z = Math.PI / 2; g.add(r); } return g; }
/** La vagoneta del jugador: caja de madera con aro dorado y cuatro ruedas. */
function vagoneta() {
  const g = new THREE.Group();
  g.add(malla('caja', toon('#8a5f45'), [0, 0.42, 0.1], [1.15, 0.55, 1.5]));
  g.add(malla('caja', toon('#c9a227'), [0, 0.72, 0.1], [1.25, 0.09, 1.6]));
  for (const x of [-0.6, 0.6]) for (const z of [-0.4, 0.6]) { const rueda = malla('cil', toon('#3a3a44'), [x, 0.18, z], [0.18, 0.1, 0.18]); rueda.rotation.z = Math.PI / 2; g.add(rueda); }
  return g;
}
function texRiel() { return texCanvas(256, 256, (g) => { g.fillStyle = '#5a4545'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8a5f45'; for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 14); g.fillStyle = '#c9c9d6'; for (const x of [20, 70, 106, 150, 186, 236]) g.fillRect(x - 4, 0, 8, 256); }); }
export function iniciar(J) {
  const tr = texRiel(); tr.wrapS = tr.wrapT = THREE.RepeatWrapping;
  const campo = campoDeLava({ corteza: '#3b2f3f', abierta: 0.02 }), suelta = brasas(J, { porSegundo: 6 });
  aireCaliente(J);
  return corredor(J, {
    trote: false, montura: vagoneta,
    ambiente: { cielo: ['#1c1530', '#4b3266', '#8a5a7a'], niebla: '#3b2b4a', cerca: 15, lejos: 80, luzCielo: 0xffe0b0, luzSuelo: 0x403050, hemi: 1.2, sol: 0xffc890, solFuerza: 1.8 },
    materialDelSuelo: () => campo.material, texPista: tr,
    obstaculos: [ { crear: valla, alto: 0.8 }, { crear: carro, salta: false }, { crear: () => roca('#6b5a6b', 0.7), alto: 0.75 } ],
    premio: () => cristal(elige(['#8fd3ff', '#b197fc', '#7ee08a', '#ff8fc5']), 0.45, 1.3),
    decorar: () => { const r = Math.random(); if (r < 0.5) return cristal(elige(['#8fd3ff', '#b197fc', '#ff8fc5', '#7ee08a']), azar(1, 2.4), 1.5); if (r < 0.8) { const g = new THREE.Group(); g.add(malla('caja', toon('#8a5f45'), [0, 2, 0], [0.4, 4, 0.4])); g.add(malla('caja', toon('#8a5f45'), [0, 4, 2], [0.4, 0.4, 4.4])); g.add(malla('esfera', brillante('#ffd08a', 2.5), [0, 3.6, 1.5], 0.25, false)); return g; } return roca('#4b3b4f', azar(1.5, 3)); },
    colorBrillo: ['#8fd3ff', '#b197fc', '#ffffff'], ptsPremio: 12,
    update: (J, dt, t, s) => { campo.avanza(s.vel * dt); suelta(dt); },
  });
}
