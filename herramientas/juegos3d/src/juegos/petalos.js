// Villa Dulce · Lluvia de dulces
import { atrapar } from '../plantillas/atrapar.js';
import { malla, toon, arbol, hongo, nube, azar, elige, estrellaGema } from '../kit.js';
import { THREE } from '../nucleo.js';
import { caramelo, gelatinas, sueloDeAzucar } from '../firmas/dulce.js';
export const meta = { titulo: 'Lluvia de dulces', ayuda: 'Llueven dulces sobre Villa Dulce: atrapa caramelos y paletas, pero cuidado con los chiles picosos.', tiempo: 60, vidas: 3, factor: 12, tope: 30000, musica: [[0, 4, 7, 12, 11, 7, 4, 2], 392, 120] };
const dulce = (col) => () => { const g = new THREE.Group(); g.add(malla('esfera', caramelo(col), [0, 0, 0], 0.4)); for (const s of [-1, 1]) { const w = malla('cono', caramelo(col), [s * 0.52, 0, 0], [0.22, 0.36, 0.22]); w.rotation.z = s * Math.PI / 2; g.add(w); } return g; };
const paleta = () => { const g = new THREE.Group(); g.add(malla('cil', toon('#ffffff'), [0, -0.5, 0], [0.05, 0.9, 0.05])); g.add(malla('cil', caramelo('#ff6fa5'), [0, 0.15, 0], [0.5, 0.12, 0.5])); g.children[1].rotation.x = Math.PI / 2; g.add(malla('toro', toon('#fff'), [0, 0.15, 0.03], [0.32, 0.32, 0.3])); return g; };
const chile = () => { const g = new THREE.Group(); const c = malla('cap', toon('#e03131'), [0, 0, 0], [0.35, 0.7, 0.35]); c.rotation.z = 0.5; g.add(c); g.add(malla('cil', toon('#2f9e44'), [0.25, 0.5, 0], [0.07, 0.3, 0.07])); return g; };
/** Flanes de gelatina al fondo: [x, z, radio, color]. */
const FLANES = [[-9, -9, 3.2, '#ff8fc5'], [8.5, -11, 3.8, '#b197fc'], [0.5, -15, 4.4, '#7ee08a']];
export function iniciar(J) {
  const tarro = gelatinas();
  return atrapar(J, {
    materialDelSuelo: sueloDeAzucar('#ffd6ec'),
    ambiente: { cielo: ['#ff9ad1', '#ffd6ec', '#fff3c4'], niebla: '#ffe0f0', cerca: 18, lejos: 60, luzSuelo: 0xffb6d5 },
    buenos: [ { crear: dulce('#ff6fa5'), color: ['#ff6fa5', '#fff'] }, { crear: dulce('#ffd23f') }, { crear: dulce('#7ee08a'), color: ['#7ee08a', '#fff'] }, { crear: paleta, pts: 15, color: ['#ff6fa5', '#fff'] } ],
    malos: [ { crear: chile, color: ['#e03131'] } ],
    especial: { crear: () => estrellaGema('#ffd23f', 0.5), pts: 40 },
    extraEscena: (J) => {
      for (const [x, z, radio, tinte] of FLANES) J.escena.add(malla('esfera', tarro.de(tinte), [x, 0, z], [radio, radio * 0.85, radio], false));
      for (let i = 0; i < 12; i++) { const a = elige([() => arbol('dulce', caramelo(elige(['#ff6fa5', '#7ee08a', '#ffd23f', '#b197fc'])), '#fff', azar(1.2, 2)), () => hongo(elige(['#ff6fa5', '#ffb347']), azar(1.2, 2.4))])(); a.position.set(azar(-14, 14), 0, azar(-14, -4)); J.escena.add(a); } for (let i = 0; i < 6; i++) { const n = nube(azar(1.5, 2.5), '#fff0f7'); n.position.set(azar(-16, 16), azar(9, 13), azar(-18, -8)); J.escena.add(n); } },
    update: (J, dt, t) => tarro.avanza(t),
  });
}
