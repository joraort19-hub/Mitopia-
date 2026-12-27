// Villa Dulce · Ritmo de caramelo
import { ritmo } from '../plantillas/ritmo.js';
import { malla, toon, arbol, hongo, azar, elige, nube } from '../kit.js';
import { THREE } from '../nucleo.js';
import { caramelo, gelatinas, sueloDeAzucar } from '../firmas/dulce.js';
export const meta = { titulo: 'Ritmo de caramelo', ayuda: 'Los dulces bailan al ritmo de Villa Dulce: tócalos justo cuando lleguen a su círculo.', tiempo: 60, factor: 8, tope: 30000 };
function dulce(c) { const col = ['#ff6fa5', '#ffd23f', '#7ee08a', '#4dabf7'][c]; const g = new THREE.Group(); g.add(malla('esfera', caramelo(col), [0, 0, 0], 0.38)); for (const s of [-1, 1]) { const w = malla('cono', caramelo(col), [s * 0.5, 0, 0], [0.22, 0.35, 0.22]); w.rotation.z = s * Math.PI / 2; g.add(w); } g.add(malla('toro', toon('#ffffff'), [0, 0, 0], [0.3, 0.3, 0.3])); return g; }
/** Flanes de gelatina a los lados de la pista: [x, z, radio, color]. */
const FLANES = [[-11, -14, 3.6, '#ff8fc5'], [11.5, -20, 4.2, '#b197fc'], [-13, -32, 4.8, '#7ee08a'], [13, -38, 4.4, '#ffd23f']];
export function iniciar(J) {
  const tarro = gelatinas();
  return ritmo(J, {
    bpm: 116, vel: 9, notas: [523, 659, 784, 988], pista: '#fff0f7', crearNota: dulce,
    ambiente: { cielo: ['#ff9ad1', '#ffd6ec', '#fff3c4'], niebla: '#ffe0f0', cerca: 18, lejos: 70, luzSuelo: 0xffb6d5 },
    update: (J, dt, t) => tarro.avanza(t),
    extraEscena: (J) => {
      for (const [x, z, radio, tinte] of FLANES) J.escena.add(malla('esfera', tarro.de(tinte), [x, 0, z], [radio, radio * 0.85, radio], false));
      for (let i = 0; i < 14; i++) { const a = elige([() => arbol('dulce', caramelo(elige(['#ff6fa5', '#7ee08a', '#ffd23f', '#b197fc'])), '#fff', azar(1, 1.8)), () => hongo(elige(['#ff6fa5', '#ffb347', '#b197fc']), azar(1, 2))])(); a.position.set(elige([-1, 1]) * azar(5, 12), 0, azar(-35, 2)); J.escena.add(a); } const s = malla('caja', sueloDeAzucar('#ffd6ec'), [0, -0.3, -15], [60, 0.4, 70], false); J.escena.add(s); for (let i = 0; i < 6; i++) { const n = nube(azar(2, 3), '#fff0f7'); n.position.set(azar(-30, 30), azar(10, 18), azar(-60, -30)); J.escena.add(n); } },
  });
}
