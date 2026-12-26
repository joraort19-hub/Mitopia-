// Oasis Espejismo · Estrellas fugaces
import { blancos } from '../plantillas/blancos.js';
import { malla, toon, brillante, arbol, estrellaGema, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
export const meta = { titulo: 'Estrellas fugaces', ayuda: 'Sobre las dunas cruzan estrellas fugaces: tócalas antes de que se pierdan. Evita los cometas rojos.', tiempo: 60, factor: 10, tope: 30000, musica: [[0, 4, 7, 11, 14, 11, 7, 4], 294, 92] };
const BRILLOS_DE_ESTRELLA = [0.8, 1.2, 1.6, 2]; // pocos niveles: las estrellas del cielo se dibujan por lote
const estrella = (col, s = 0.38) => () => { const g = new THREE.Group(); const e = estrellaGema(col, s); g.add(e); return g; };
const anima = (v, dt) => { const tt = v.edad / v.vida; v.o.position.set(v.base.x + v.dir * (tt * 16 - 8), v.base.y - tt * 3, v.base.z); v.o.rotation.z += dt * 5; v.o.scale.setScalar(Math.max(0.001, Math.min(1, v.edad * 6))); if (Math.random() < 0.6) v.J.part.emite(v.o.position, { color: v.col, n: 1, vel: 0.4, gravedad: 0, vida: 0.5, tam: 0.35 }); };
const datos = (col) => (J) => ({ dir: Math.random() < 0.5 ? -1 : 1, J, col });
export function iniciar(J) {
  return blancos(J, {
    colorSuelo: '#3a2f5a', camara: [0, 2.5, 11], mira: [0, 4, 0], posMascota: [0, 0, 5], sep: 0.8, vida: 2.2, tolerancia: 1.2, probMalo: 0.16, sonido: 'brillo', suelo: true,
    lugares: () => [0, azar(3.5, 8), azar(-3, 0)],
    ambiente: { cielo: ['#07061a', '#1d1a4a', '#5a3a6a'], niebla: '#1a1638', cerca: 20, lejos: 60, luzCielo: 0x9090ff, luzSuelo: 0x403060, hemi: 0.8, solFuerza: 0.5 },
    buenos: [ { crear: estrella('#fff6bf'), anima, datos: datos('#fff6bf'), alturaClic: 0 }, { crear: estrella('#bfe6ff'), anima, datos: datos('#bfe6ff'), alturaClic: 0 } ],
    malos: [ { crear: () => { const g = new THREE.Group(); g.add(malla('esfera', brillante('#ff5c5c', 2.2), [0, 0, 0], 0.32, false)); return g; }, anima, datos: datos('#ff5c5c'), alturaClic: 0, alTocar: (J) => J.sumar(-25) } ],
    especial: { crear: estrella('#ffd23f', 0.55), anima, datos: datos('#ffd23f'), pts: 45 },
    extraEscena: (J) => {
      for (let i = 0; i < 160; i++) { const s = malla('esfera', brillante('#ffffff', elige(BRILLOS_DE_ESTRELLA)), [azar(-60, 60), azar(8, 50), azar(-90, -40)], azar(0.05, 0.18), false); J.escena.add(s); }
      for (let i = 0; i < 6; i++) { const d = malla('esfera', toon('#5a4a7a'), [azar(-20, 20), -1.5, azar(-20, -6)], [azar(4, 7), 2.2, azar(3, 5)], false); J.escena.add(d); }
      for (let i = 0; i < 5; i++) { const a = arbol('palmera', '#2f5a4a', '#5a3d2b', azar(1.2, 1.8)); a.position.set(elige([-1, 1]) * azar(5, 10), 0, azar(-6, 2)); J.escena.add(a); }
    },
  });
}
