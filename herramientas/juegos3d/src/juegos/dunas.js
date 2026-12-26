// Oasis Espejismo · Carrera de dunas
import { corredor } from '../plantillas/corredor.js';
import { arbol, malla, toon, azar } from '../kit.js';
import { THREE } from '../nucleo.js';
import { arenaConViento, espejismo, polvoAlViento } from '../firmas/oasis.js';
export const meta = { titulo: 'Carrera de dunas', ayuda: 'Corre entre las dunas del oasis: salta cactus y vasijas, esquiva las columnas y junta Mitopuntos.', tiempo: 70, vidas: 3, factor: 14, tope: 30000, musica: [[0, 1, 4, 5, 7, 8, 7, 4], 247, 128] };
function cactus() { const g = new THREE.Group(); const m = toon('#4caf6a'); g.add(malla('cap', m, [0, 0.75, 0], [0.5, 0.9, 0.5])); const b = malla('cap', m, [0.42, 0.9, 0], [0.3, 0.35, 0.3]); b.rotation.z = -0.4; g.add(b); g.add(malla('esfera', toon('#ff6fa5'), [0, 1.45, 0], 0.14, false)); return g; }
function vasija() { const g = new THREE.Group(); g.add(malla('esfera', toon('#d9824b'), [0, 0.45, 0], [0.45, 0.5, 0.45])); g.add(malla('cil', toon('#d9824b'), [0, 0.95, 0], [0.22, 0.25, 0.22])); g.add(malla('toro', toon('#3ec1c9'), [0, 0.55, 0], [0.43, 0.43, 0.43])); g.children[2].rotation.x = Math.PI / 2; return g; }
function columna() { const g = new THREE.Group(); g.add(malla('cil', toon('#f2d7a0'), [0, 1.2, 0], [0.4, 2.4, 0.4])); g.add(malla('caja', toon('#e8c27e'), [0, 2.45, 0], [1, 0.2, 1])); g.add(malla('caja', toon('#e8c27e'), [0, 0.1, 0], [1, 0.2, 1])); return g; }
function duna(s) { const d = malla('esfera', toon('#f3cf86'), [0, -s * 0.6, 0], [s * 2.2, s, s * 1.6], false); return d; }
const _polvo = new THREE.Vector3();
const POLVO_DE_ARENA = { color: '#f3cf86', n: 1, vel: 2, dir: new THREE.Vector3(0, 0.5, 1), gravedad: 3, vida: 0.4, tam: 0.3, normal: true, brillo: 1 };
const HORIZONTE = 0.36; // altura de la pantalla donde la arena toca el cielo
export function iniciar(J) {
  const arena = arenaConViento(), sopla = polvoAlViento(J);
  espejismo(J, HORIZONTE);
  return corredor(J, {
    ambiente: { cielo: ['#57b8ff', '#ffe3b0', '#ffd08a'], niebla: '#ffe1b3', cerca: 22, lejos: 100, luzSuelo: 0xe0a060, sol: 0xfff0c0, solFuerza: 2.6 },
    materialDelSuelo: () => arena.material, pista: '#f7dca0', pistaMotas: ['#eac27a'],
    obstaculos: [ { crear: cactus, alto: 1.0 }, { crear: vasija, alto: 0.9 }, { crear: columna, salta: false } ],
    decorar: () => { const r = Math.random(); if (r < 0.45) return duna(azar(1.5, 3.5)); if (r < 0.7) return arbol('palmera', '#3fae7a', '#a8703a', azar(1, 1.6)); if (r < 0.85) return cactus(); return columna(); },
    colorBrillo: ['#ffd23f', '#fff6bf'],
    update: (J, dt, t, s) => {
      arena.avanza(s.vel * dt);
      sopla(dt);
      if (J.jugando && s.y === 0 && Math.random() < dt * 20) J.part.emite(_polvo.set(s.x, 0.1, 0.3), POLVO_DE_ARENA);
    },
  });
}
