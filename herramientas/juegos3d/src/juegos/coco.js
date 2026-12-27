// Ciudad de los Héroes · Ritmo de tambores
import { ritmo } from '../plantillas/ritmo.js';
import { malla, toon, brillante, azar, elige, texImagen } from '../kit.js';
import { THREE } from '../nucleo.js';
import { banderines, cieloDeHeroes } from '../firmas/heroes.js';
export const meta = { titulo: 'Ritmo de tambores', ayuda: 'El desfile de los héroes empieza: toca los tambores al compás para animar la plaza.', tiempo: 60, factor: 8, tope: 30000 };
const CIELO = ['#4f9dff', '#ffe9b8', '#fff7e0'];
/** Cordones de banderines que cruzan la avenida del desfile, de lado a lado. */
const TENDIDOS = [-4, -12, -20, -28, -36].map((z) => [[-7.5, 5.4, z], [7.5, 5.4, z]]);
function tambor(c) { const col = ['#ff6b6b', '#ffd23f', '#4dabf7', '#7ee08a'][c]; const g = new THREE.Group(); const b = malla('cil', toon(col), [0, 0, 0], [0.42, 0.42, 0.42]); g.add(b); g.add(malla('cil', toon('#fffaf0'), [0, 0.22, 0], [0.43, 0.04, 0.43])); g.add(malla('toro', toon('#c9a227'), [0, -0.18, 0], [0.42, 0.42, 0.3])); g.children[2].rotation.x = Math.PI / 2; return g; }
export async function iniciar(J) {
  const amigo = await texImagen('../img/especies/zarpon.webp');
  return ritmo(J, {
    bpm: 108, vel: 9.5, notas: [196, 262, 330, 392], timbre: 'square', crearNota: tambor, pista: '#f6e7c8', colores: ['#ff6b6b', '#ffd23f', '#4dabf7', '#7ee08a'], amigo,
    golpeSonido: (J) => J.son.ruido(0.08, 0.12, 900),
    ambiente: { cielo: CIELO, cieloVivo: cieloDeHeroes(CIELO), niebla: '#fff1d0', cerca: 18, lejos: 75, sol: 0xfff0c0 },
    extraEscena: (J) => { banderines(J, TENDIDOS); for (let i = 0; i < 10; i++) { const c = new THREE.Group(); c.add(malla('cil', toon('#f2e6d0'), [0, 2, 0], [0.45, 4, 0.45])); c.add(malla('caja', toon('#e0cfa8'), [0, 4.1, 0], [1.2, 0.3, 1.2])); c.add(malla('esfera', brillante(elige(['#ffd23f', '#ff6b6b', '#4dabf7']), 1.6), [0, 4.5, 0], 0.3, false)); c.position.set(elige([-1, 1]) * azar(5, 9), 0, -i * 4); J.escena.add(c); } const s = malla('caja', toon('#e8d6b0'), [0, -0.3, -15], [60, 0.4, 70], false); J.escena.add(s); },
  });
}
