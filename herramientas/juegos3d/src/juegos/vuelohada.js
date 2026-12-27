// Isla del Gran Árbol · Vuelo de hadas
import { corredor } from '../plantillas/corredor.js';
import { arbol, hongo, nube, malla, toon, brillante, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { comparte } from '../motor/recursos.js';
import { follaje, hojasQueCaen, pradera } from '../firmas/granarbol.js';
export const meta = { titulo: 'Vuelo de hadas', ayuda: 'Vuela entre las flores del Gran Árbol: junta Mitopuntos y esquiva las abejas y los dientes de león. Cada aro de luz seguido, sin dejar pasar ninguno, vale más que el anterior.', tiempo: 70, vidas: 3, factor: 13, tope: 30000, musica: [[0, 4, 7, 9, 12, 9, 7, 4], 392, 116] };
function abeja() { const g = new THREE.Group(); g.add(malla('esfera', toon('#ffd23f'), [0, 0, 0], [0.45, 0.38, 0.55])); for (const z of [-0.15, 0.15]) g.add(malla('cil', toon('#3a2a2a'), [0, 0, z], [0.46, 0.1, 0.46])); g.children[1].rotation.x = g.children[2].rotation.x = Math.PI / 2; for (const x of [-0.35, 0.35]) { const a = malla('esfera', toon('#ffffff', { transparente: true, opacidad: 0.8 }), [x, 0.35, 0], [0.32, 0.12, 0.22], false); g.add(a); } return g; }
function diente() { const g = new THREE.Group(); g.add(malla('esfera', toon('#ffffff', { emisivo: '#ffffff', intensidad: 0.2 }), [0, 0, 0], 0.55)); for (let i = 0; i < 8; i++) { const p = malla('cil', toon('#f0e6ff'), [0, 0, 0], [0.03, 1.4, 0.03], false); p.rotation.set(Math.random() * 3, Math.random() * 3, 0); g.add(p); } return g; }
const GEOMETRIA_DE_ARO = comparte(new THREE.TorusGeometry(0.85, 0.11, 10, 36));
function aro() { const g = new THREE.Group(); g.add(malla(GEOMETRIA_DE_ARO, brillante('#ff8fc5', 2.4), [0, 0, 0], 1, false)); return g; }
function flor() { const g = new THREE.Group(); g.add(malla('cil', toon('#5cc98a'), [0, 1, 0], [0.08, 2, 0.08])); const c = elige(['#ff6fa5', '#b197fc', '#ffd23f', '#ff9f1c']); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; g.add(malla('esfera', toon(c), [Math.cos(a) * 0.45, 2.1, Math.sin(a) * 0.45], [0.35, 0.12, 0.35])); } g.add(malla('esfera', toon('#ffd23f'), [0, 2.15, 0], 0.22)); return g; }
const _estela = new THREE.Vector3();
const POLVO_DE_HADA = { color: ['#ff8fc5', '#ffd23f', '#b197fc'], n: 1, vel: 1.5, dir: new THREE.Vector3(0, 0, 1), gravedad: 0.5, vida: 0.7, tam: 0.22, forma: 'estrella' };
const ANCHO_DEL_PASO = 4; // a los lados del centro: ahí no crece pasto, para que se vea lo que viene
/** El paisaje del vuelo, como lo pide el molde de carrera. Lo comparte el duelo con el guardián de la Isla. */
export function paisaje(J) {
  const pasto = pradera(J, { libre: (x) => Math.abs(x) < ANCHO_DEL_PASO }), caen = hojasQueCaen(J, { z: [-30, 0], x: [-16, 14] });
  return {
    modo: 'volar', pistaVisible: false,
    ambiente: { cielo: ['#7ec8ff', '#ffd6ec', '#fff6d6'], niebla: '#ffe6f2', cerca: 25, lejos: 110 },
    suelo: '#9ee39b', motas: ['#7fd17f', '#ff8fc5', '#ffffff', '#ffd23f'],
    obstaculos: [ { crear: abeja, anima: (o, t) => { o.position.y += Math.sin(t * 6 + o.id) * 0.01; } }, { crear: diente, anima: (o, t, dt) => { o.rotation.y += dt; } } ],
    aro, decorar: () => { const r = Math.random(); if (r < 0.45) return flor(); if (r < 0.75) return arbol('bola', follaje(elige(['#5cc98a', '#7fd17f', '#ff8fc5'])), '#8a5a3c', azar(1, 2)); return hongo(elige(['#ff6fa5', '#b197fc', '#ffb347']), azar(1, 2.2)); },
    extraEscena: (J) => { for (let i = 0; i < 8; i++) { const n = nube(azar(2, 4)); n.position.set(azar(-50, 50), azar(14, 28), azar(-130, -50)); J.escena.add(n); } },
    update: (J, dt, t, s) => {
      pasto.avanza(s.vel * dt);
      caen(dt);
      if (J.jugando && Math.random() < dt * 25) J.part.emite(_estela.set(s.x, s.y + 0.7, 0.3), POLVO_DE_HADA);
    },
  };
}
/** La regla propia del vuelo: los aros seguidos. Cada aro que se pasa sin haber dejado ir ninguno vale más que el anterior. */
const AROS_SEGUIDOS = { porAro: 10, tope: 5 };

/** La cuenta de aros seguidos, como ganchos del molde de carrera. */
function arosSeguidos(J) {
  let seguidos = 0;
  return {
    alRecoger(_, tipo) {
      if (tipo !== 'aro') return;
      seguidos++;
      if (seguidos < 2) return;
      const bono = AROS_SEGUIDOS.porAro * Math.min(seguidos - 1, AROS_SEGUIDOS.tope);
      J.sumar(bono);
      J.hud.aviso('¡' + seguidos + ' aros seguidos! +' + bono, 'oro');
      J.anotaRegla('aros seguidos');
    },
    alDejarPasar(_, tipo) { if (tipo === 'aro') seguidos = 0; },
  };
}

export function iniciar(J) {
  return corredor(J, { ...paisaje(J), ...arosSeguidos(J) });
}
