// Villa Dulce · Ritmo de caramelo
import { ritmo } from '../plantillas/ritmo.js';
import { malla, toon, arbol, hongo, azar, elige, lerp, limita, nube } from '../kit.js';
import { THREE } from '../nucleo.js';
import { caramelo, gelatinas, sueloDeAzucar } from '../firmas/dulce.js';
export const meta = { titulo: 'Ritmo de caramelo', ayuda: 'Los dulces bailan al ritmo de Villa Dulce: tócalos justo cuando lleguen a su círculo. Algunos bajan por el carril de al lado y brincan al suyo: su color dice a cuál.', tiempo: 60, factor: 8, tope: 30000 };
function dulce(c) { const col = ['#ff6fa5', '#ffd23f', '#7ee08a', '#4dabf7'][c]; const g = new THREE.Group(); g.add(malla('esfera', caramelo(col), [0, 0, 0], 0.38)); for (const s of [-1, 1]) { const w = malla('cono', caramelo(col), [s * 0.5, 0, 0], [0.22, 0.35, 0.22]); w.rotation.z = s * Math.PI / 2; g.add(w); } g.add(malla('toro', toon('#ffffff'), [0, 0, 0], [0.3, 0.3, 0.3])); return g; }
/** Flanes de gelatina a los lados de la pista: [x, z, radio, color]. */
const FLANES = [[-11, -14, 3.6, '#ff8fc5'], [11.5, -20, 4.2, '#b197fc'], [-13, -32, 4.8, '#7ee08a'], [13, -38, 4.4, '#ffd23f']];
/**
 * La regla propia de Villa Dulce: dulces saltarines. Algunos bajan por el carril de al lado y, a medio camino,
 * brincan al suyo; su color dice desde el principio a qué círculo van, y atinarles vale un poco más.
 * `empieza` y `termina` son los segundos que le faltan al dulce para llegar cuando arranca y cuando acaba el brinco.
 */
const BRINCO = { desde: 8, deCada: 0.28, empieza: 1.5, termina: 0.9, alto: 1.3, bono: 10 };

/** Marca los dulces que brincan: solo los que bajan solos en su tiempo, para que no se encimen con otro. */
function eligeSaltarines(notas, sorteo) {
  const porTiempo = new Map();
  for (const nota of notas) porTiempo.set(nota.momento, (porTiempo.get(nota.momento) || 0) + 1);
  for (const nota of notas) {
    if (nota.momento < BRINCO.desde || porTiempo.get(nota.momento) > 1 || !sorteo.probable(BRINCO.deCada)) continue;
    const vecinos = [nota.carril - 1, nota.carril + 1].filter((carril) => carril >= 0 && carril <= 3);
    nota.vieneDe = sorteo.elige(vecinos);
  }
}

/** Lleva al dulce saltarín de su carril prestado al suyo, con un arco. */
function brinca(nota, falta, carriles) {
  if (nota.vieneDe == null) return;
  const avance = limita((BRINCO.empieza - falta) / (BRINCO.empieza - BRINCO.termina), 0, 1);   // 0 aún no brinca, 1 ya está en su carril
  nota.o.position.x = lerp(carriles[nota.vieneDe], carriles[nota.carril], avance);
  nota.o.position.y += Math.sin(avance * Math.PI) * BRINCO.alto;
}

/** La canción y su lugar, como los pide el molde de ritmo. Los comparte el duelo con el guardián de Villa Dulce. */
export function escenario(J) {
  const tarro = gelatinas();
  return {
    preparaCancion: (notas) => eligeSaltarines(notas, J.sorteo), mueveNota: brinca,
    alAcertar: (_, nota) => { if (nota.vieneDe != null) { J.sumar(BRINCO.bono); J.anotaRegla('saltarin'); } },
    bpm: 116, vel: 9, notas: [523, 659, 784, 988], pista: '#fff0f7', crearNota: dulce,
    ambiente: { cielo: ['#ff9ad1', '#ffd6ec', '#fff3c4'], niebla: '#ffe0f0', cerca: 18, lejos: 70, luzSuelo: 0xffb6d5 },
    update: (J, dt, t) => tarro.avanza(t),
    extraEscena: (J) => {
      for (const [x, z, radio, tinte] of FLANES) J.escena.add(malla('esfera', tarro.de(tinte), [x, 0, z], [radio, radio * 0.85, radio], false));
      for (let i = 0; i < 14; i++) { const a = elige([() => arbol('dulce', caramelo(elige(['#ff6fa5', '#7ee08a', '#ffd23f', '#b197fc'])), '#fff', azar(1, 1.8)), () => hongo(elige(['#ff6fa5', '#ffb347', '#b197fc']), azar(1, 2))])(); a.position.set(elige([-1, 1]) * azar(5, 12), 0, azar(-35, 2)); J.escena.add(a); } const s = malla('caja', sueloDeAzucar('#ffd6ec'), [0, -0.3, -15], [60, 0.4, 70], false); J.escena.add(s); for (let i = 0; i < 6; i++) { const n = nube(azar(2, 3), '#fff0f7'); n.position.set(azar(-30, 30), azar(10, 18), azar(-60, -30)); J.escena.add(n); } },
  };
}

export const iniciar = (J) => ritmo(J, escenario(J));
