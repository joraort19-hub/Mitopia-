// Caldera de Engranes · Lluvia de meteoritos
import { atrapar } from '../plantillas/atrapar.js';
import { malla, toon, brillante, cristal, roca, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { aireCaliente, brasas, campoDeLava, laderaConLava, lavaDeCharco } from '../firmas/caldera.js';
export const meta = { titulo: 'Lluvia de meteoritos', ayuda: 'Sobre la Caldera caen cristales de fuego: atrápalos y esquiva los meteoritos.', tiempo: 60, vidas: 3, factor: 12, tope: 30000, musica: [[0, 3, 7, 10, 7, 3, 5, 7], 165, 132] };
const meteoro = () => { const g = new THREE.Group(); g.add(roca('#5a4040', 0.6)); g.children[0].position.y = 0; g.add(malla('esfera', brillante('#ff7a1a', 2.2), [0, 0.5, 0], [0.45, 0.8, 0.45], false)); return g; };
const _crater = new THREE.Vector3();
const CORNISA = { centro: [0, 0.04, 0.4], medidas: [19, 0.12, 3] };
const HUMO_DEL_VOLCAN = { color: ['#ff7a1a', '#ffd23f'], n: 1, vel: 3, sube: 1, gravedad: -0.5, vida: 2, tam: 0.6 };
export function iniciar(J) {
  const suelta = brasas(J, { porSegundo: 7, x: [-14, 14], z: [-18, 2] });
  aireCaliente(J);
  return atrapar(J, {
    materialDelSuelo: campoDeLava({ abierta: 0.22 }).material,
    ambiente: { cielo: ['#4a2448', '#d0604a', '#ffc98a'], niebla: '#b0584a', cerca: 20, lejos: 65, luzCielo: 0xffe0c0, luzSuelo: 0xa04848, sol: 0xffc890, hemi: 2.1, solFuerza: 2.6 },
    buenos: [ { crear: () => cristal('#ffb347', 0.55, 1.4), color: ['#ffb347', '#fff'] }, { crear: () => cristal('#ff8fc5', 0.55, 1.4), color: ['#ff8fc5', '#fff'] }, { crear: () => cristal('#8fd3ff', 0.55, 1.4), color: ['#8fd3ff', '#fff'] } ],
    malos: [ { crear: meteoro, color: ['#ff7a1a', '#5a4040'] } ], maxMalos: 0.5,
    especial: { crear: () => cristal('#ffd23f', 0.8, 2), pts: 40 },
    extraEscena: (J) => {
      J.escena.add(malla('caja', toon('#6b4a45'), CORNISA.centro, CORNISA.medidas)); // roca firme donde camina la criatura
      for (let i = 0; i < 10; i++) { const r = roca(elige(['#5a4040', '#6b4a45']), azar(1.5, 3)); r.position.set(azar(-16, 16), 0, azar(-16, -5)); J.escena.add(r); } const v = malla('cono', laderaConLava('#5a4040'), [0, 4, -22], [9, 9, 9], false); J.escena.add(v); J.escena.add(malla('esfera', lavaDeCharco(), [0, 8.3, -22], [1.6, 0.4, 1.6], false)); },
    update: (J, dt) => {
      suelta(dt);
      if (Math.random() < dt * 8) J.part.emite(_crater.set(azar(-1, 1), 8.5, -22), HUMO_DEL_VOLCAN);
    },
  });
}
