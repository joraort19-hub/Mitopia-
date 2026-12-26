// Aldea Aurora · Trineo veloz
import { corredor } from '../plantillas/corredor.js';
import { arbol, roca, malla, toon, nube, azar, elige, estrellaGema, G } from '../kit.js';
import { THREE } from '../nucleo.js';
export const meta = { titulo: 'Trineo veloz', ayuda: 'Baja la colina nevada: esquiva pinos y muñecos, salta los troncos y junta estrellas.', tiempo: 70, vidas: 3, factor: 14, tope: 30000, musica: [[0, 4, 7, 12, 7, 4, 9, 7], 330, 132] };
function muneco() { const g = new THREE.Group(); g.add(malla('esfera', toon('#ffffff'), [0, 0.55, 0], 0.6)); g.add(malla('esfera', toon('#ffffff'), [0, 1.35, 0], 0.42)); g.add(malla('cono', toon('#ff9f1c'), [0, 1.38, 0.45], [0.08, 0.3, 0.08])); g.children[2].rotation.x = Math.PI / 2; g.add(malla('cil', toon('#4dabf7'), [0, 1.62, 0], [0.42, 0.1, 0.42])); g.add(malla('cil', toon('#ff6fa5'), [0, 1.1, 0], [0.45, 0.12, 0.45])); return g; }
/** El trineo: dos patines curvos, travesaños y asiento. Va pegado a la criatura. */
function trineo() {
  const g = new THREE.Group(), madera = toon('#c9713a'), patin = toon('#ffd23f');
  for (const lado of [-1, 1]) {
    g.add(malla('caja', patin, [lado * 0.42, 0.06, 0.05], [0.09, 0.09, 1.7]));
    const punta = malla('caja', patin, [lado * 0.42, 0.2, -0.86], [0.09, 0.09, 0.42]);
    punta.rotation.x = 0.85;
    g.add(punta);
  }
  for (const z of [-0.45, 0.1, 0.6]) g.add(malla('caja', madera, [0, 0.2, z], [0.98, 0.07, 0.3]));
  g.add(malla('caja', toon('#ff6fa5'), [0, 0.26, 0.1], [0.7, 0.06, 0.9]));
  return g;
}
const _rocio = new THREE.Vector3();
const NIEVE_AL_PASO = { color: '#ffffff', n: 1, vel: 2, dir: new THREE.Vector3(0, 0.6, 1), gravedad: 3, vida: 0.5, tam: 0.3, normal: true, brillo: 1 };
function tronco() { const t = malla('cil', toon('#a8703a'), [0, 0.35, 0], [0.35, 2, 0.35]); t.rotation.z = Math.PI / 2; const g = new THREE.Group(); g.add(t); return g; }
export function iniciar(J) {
  return corredor(J, {
    trote: false, montura: trineo,
    ambiente: { cielo: ['#8ec5ff', '#dcecff', '#ffffff'], niebla: '#e8f3ff', cerca: 25, lejos: 105, luzSuelo: 0xcfe3ff },
    suelo: '#f4f9ff', motas: ['#dcecff', '#ffffff', '#e7f0ff'], pista: '#eaf4ff', pistaMotas: ['#cfe3ff', '#ffffff'],
    obstaculos: [
      { crear: () => arbol('pino', '#3fae7a', '#7a4f2e', 0.9), salta: false },
      { crear: muneco, salta: false },
      { crear: tronco, alto: 0.7 },
      { crear: () => roca('#b8c6e0', 0.8), alto: 0.8 },
    ],
    premio: () => estrellaGema('#ffd23f', 0.32),
    decorar: () => (Math.random() < 0.8 ? arbol('pino', elige(['#3fae7a', '#5cc98a', '#2f9e6e']), '#7a4f2e', azar(0.9, 1.6)) : muneco()),
    extraEscena: (J) => { for (let i = 0; i < 6; i++) { const n = nube(azar(2, 3.5)); n.position.set(azar(-40, 40), azar(18, 30), azar(-120, -60)); J.escena.add(n); } },
    colorBrillo: ['#ffffff', '#bfe6ff', '#ffd23f'],
    update: (J, dt, t, s) => { if (J.jugando && s.y < 0.05 && Math.random() < dt * (20 + s.vel)) J.part.emite(_rocio.set(s.x + (Math.random() - 0.5) * 0.9, 0.12, 0.5), NIEVE_AL_PASO); },
  });
}
