// Pueblo Cempasúchil · Calaveritas traviesas
import { blancos } from '../plantillas/blancos.js';
import { malla, toon, linterna, azar, elige, texCanvas } from '../kit.js';
import { THREE } from '../nucleo.js';
import { comparte } from '../motor/recursos.js';
import { cieloEstrellado } from '../firmas/cielo.js';
import { petalosAlViento, tapeteDePetalos } from '../firmas/cempasuchil.js';
export const meta = { titulo: 'Calaveritas traviesas', ayuda: 'Las calaveritas de azúcar se asoman por las macetas de cempasúchil: tócalas rápido. ¡A los gatitos no! La que se te escapa brinca a otra maceta, y ahí vale doble.', tiempo: 60, factor: 10, tope: 30000, musica: 'cempasuchil' };
function texCalavera(col) { return texCanvas(256, 256, (g) => { g.fillStyle = '#fffaf2'; g.fillRect(0, 0, 256, 256); g.fillStyle = col; g.beginPath(); g.arc(85, 120, 34, 0, 7); g.arc(171, 120, 34, 0, 7); g.fill(); g.fillStyle = '#ff6fa5'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(85 + Math.cos(i) * 34, 120 + Math.sin(i) * 34, 7, 0, 7); g.fill(); } g.fillStyle = '#5a3d2b'; g.beginPath(); g.moveTo(128, 150); g.lineTo(116, 172); g.lineTo(140, 172); g.fill(); g.strokeStyle = '#5a3d2b'; g.lineWidth = 6; g.beginPath(); g.moveTo(90, 200); g.lineTo(166, 200); g.stroke(); for (let x = 100; x <= 156; x += 14) { g.beginPath(); g.moveTo(x, 190); g.lineTo(x, 210); g.stroke(); } g.fillStyle = '#7ee08a'; g.beginPath(); g.arc(128, 60, 16, 0, 7); g.fill(); }); }
const CABEZA = comparte(new THREE.SphereGeometry(0.55, 24, 18));
const _pieles = new Map(); // color → material con la cara pintada; se pinta una sola vez
function pielDeCalavera(col) { if (!_pieles.has(col)) _pieles.set(col, comparte(new THREE.MeshToonMaterial({ map: comparte(texCalavera(col)) }))); return _pieles.get(col); }
const calavera = (col) => () => { const g = new THREE.Group(); g.add(malla(CABEZA, pielDeCalavera(col), [0, 0.55, 0], [1, 0.95, 0.9])); g.children[0].rotation.y = -Math.PI / 2; return g; };
const gatito = () => { const g = new THREE.Group(); const m = toon('#ffb347'); g.add(malla('esfera', m, [0, 0.55, 0], 0.5)); for (const s of [-1, 1]) g.add(malla('cono', m, [s * 0.3, 1.0, 0], [0.16, 0.3, 0.16])); for (const s of [-1, 1]) g.add(malla('esfera', toon('#3a2a2a'), [s * 0.18, 0.62, 0.43], 0.07)); g.add(malla('esfera', toon('#ff8fc5'), [0, 0.5, 0.48], 0.06)); return g; };
const anima = (v, dt, t, k) => { v.o.position.y = v.base.y - 1.1 * (1 - k); v.o.rotation.z = Math.sin(t * 9 + v.base.x) * 0.12 * k; };
const CIELO = ['#2b1d5a', '#7a3f9c', '#ff9f6b'];
// La regla propia de este juego: la calaverita a la que se le acaba el tiempo no se esconde, brinca a otra maceta. Ahí
// dura menos y vale doble: es la segunda oportunidad de quien no la alcanzó. Los gatitos no brincan.
const BRINCO = { valePor: 2, polvo: { color: ['#ff9f1c', '#ffd23f'], n: 8, vel: 2.5 } };
function brinca(J, blanco) {
  if (blanco.malo) return false;
  blanco.valePor = BRINCO.valePor;
  J.part.emite(blanco.o.position, BRINCO.polvo);
  J.son.fx('salto');
  J.anotaRegla('brinco');
  return true;
}
/** Las macetas y sus calaveritas, como las pide el molde de blancos. Las comparte el duelo con el guardián de Pueblo Cempasúchil. */
export function escenario(J) {
  const sopla = petalosAlViento(J, { porSegundo: 4, altura: [2, 6] });
  const L = []; for (const z of [-2.2, 0.4, 3]) for (const x of [-3.2, 0, 3.2]) L.push([x + z * 0.1, 0, z]);
  return {
    materialDelSuelo: tapeteDePetalos('#6b3fa0'), camara: [0, 8, 9], mira: [0, 0, 0.4], mascotaEn: [-0.5, -0.8], lugares: L, sep: 0.85, vida: 1.3, probMalo: 0.2, multiples: true, seMuda: brinca,
    alAcertar: (J, blanco) => { if (blanco.seMudo) J.anotaRegla('alcanzada'); },
    // Cuando un nivel pide alcanzarlas después de su brinco, hay que esperarlo.
    leConviene: (J, blanco) => blanco.seMudo || J.nivel?.cuenta !== 'alcanzada',
    ambiente: { cielo: CIELO, cieloVivo: cieloEstrellado(CIELO, { desde: 0.6, bruma: null }), niebla: '#5a3478', cerca: 15, lejos: 50, luzCielo: 0xffd7a8, luzSuelo: 0x5a3080, hemi: 1.4 },
    buenos: [ { crear: calavera('#b197fc'), anima, alturaClic: 0.5 }, { crear: calavera('#4dabf7'), anima, alturaClic: 0.5 }, { crear: calavera('#7ee08a'), anima, alturaClic: 0.5, pts: 12 } ],
    malos: [ { crear: gatito, anima, alturaClic: 0.5, alTocar: (J) => J.sumar(-25) } ],
    especial: { crear: calavera('#ffd23f'), anima, pts: 40, color: ['#ffd23f', '#ff9f1c'] },
    extraEscena: (J) => {
      L.forEach(([x, , z]) => { J.escena.add(malla('cil', toon('#c4553a'), [x, 0.18, z], [0.85, 0.36, 0.85])); J.escena.add(malla('cil', toon('#3a2340'), [x, 0.37, z], [0.72, 0.02, 0.72], false)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; J.escena.add(malla('esfera', toon('#ff9f1c', { emisivo: '#ff9f1c', intensidad: 0.25 }), [x + Math.cos(a) * 0.82, 0.42, z + Math.sin(a) * 0.82], 0.16, false)); } });
      for (let i = 0; i < 10; i++) { const l = linterna(elige(['#ffb347', '#ff6fa5', '#b197fc']), azar(1.2, 1.8)); l.position.set(elige([-1, 1]) * azar(6, 10), 0, azar(-8, 3)); J.escena.add(l); }
      for (let i = 0; i < 16; i++) { const p = malla('caja', toon(elige(['#ff6fa5', '#ffd23f', '#4dabf7', '#7ee08a', '#ff9f1c'])), [-8 + i, 4.5 + Math.sin(i) * 0.2, -5], [0.8, 0.6, 0.02], false); J.escena.add(p); }
    },
    update: (J, dt) => sopla(dt),
  };
}

export const iniciar = (J) => blancos(J, escenario(J));
