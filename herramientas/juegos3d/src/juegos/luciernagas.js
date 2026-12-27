// Isla Draco · Luciérnagas del castillo
import { blancos } from '../plantillas/blancos.js';
import { malla, toon, brillante, arbol, cristal, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { brumaEncantada, cieloDeDraco } from '../firmas/draco.js';
export const meta = { titulo: 'Luciérnagas del castillo', ayuda: 'Cae la noche en Isla Draco: atrapa las luciérnagas que revolotean. Las doradas valen mucho más. Cada una va a tu frasco: cuando se llene, tócalo y atraparás de un golpe todas las que estén volando.', tiempo: 60, factor: 10, tope: 30000, musica: 'draco' };
const luz = (col, s = 0.22) => () => { const g = new THREE.Group(); g.add(malla('esfera', brillante(col, 3), [0, 0, 0], s, false)); g.add(malla('esfera', toon('#4a3a2a'), [0, 0.05, -0.12], [s * 0.8, s * 0.7, s * 0.9], false)); for (const x of [-1, 1]) g.add(malla('esfera', toon('#ffffff', { transparente: true, opacidad: 0.6 }), [x * s * 1.1, s * 0.6, -0.1], [s * 0.9, s * 0.25, s * 0.6], false)); return g; };
const polilla = () => { const g = new THREE.Group(); g.add(malla('cap', toon('#5a4a6a'), [0, 0, 0], [0.18, 0.3, 0.18], false)); for (const x of [-1, 1]) g.add(malla('esfera', toon('#7a6a8a'), [x * 0.35, 0.05, 0], [0.38, 0.08, 0.3], false)); return g; };
const REVOLOTEO = { x: 1.4, y: 0.8, z: 0.6 }; // cuánto se aleja de su lugar cada luciérnaga al volar
const anima = (v, dt, t, k) => { v.o.position.set(v.base.x + Math.sin(t * v.fx + v.f) * REVOLOTEO.x, v.base.y + Math.sin(t * v.fy + v.f * 2) * REVOLOTEO.y, v.base.z + Math.cos(t * v.fx * 0.7 + v.f) * REVOLOTEO.z); v.o.scale.setScalar(Math.max(0.001, k)); };
const datos = ({ sorteo }) => ({ fx: sorteo.azar(1, 2.4), fy: sorteo.azar(1.5, 3), f: sorteo.azar(0, 6) });
const CIELO = ['#141a44', '#34447a', '#7a5aa8'];
// La regla propia de este juego: cada luciérnaga atrapada va al frasco. Lleno, se toca el frasco para soltarlas: su luz
// atrapa de un golpe todas las que estén volando y da un premio. Mientras está lleno ya no le cabe ninguna más.
const FRASCO = { cabe: 8, bono: 80, lugar: [-3.2, 0, 4.4], alto: 1.1, radio: 0.45, alcance: 1.0, luz: '#c6ff7a' };
const DESTELLO = { color: [FRASCO.luz, '#7affd8', '#ffffff'], n: 50, vel: 7, forma: 'estrella' };
const _boca = new THREE.Vector3();

/** El frasco: un vaso con tapa y, adentro, una luz que crece con cada luciérnaga. */
function frasco(J) {
  const [x, y, z] = FRASCO.lugar, centro = new THREE.Vector3(x, y + FRASCO.alto / 2, z);
  const vidrio = malla('cil', toon('#eafaff', { transparente: true, opacidad: 0.42 }), [x, y + FRASCO.alto / 2, z], [FRASCO.radio, FRASCO.alto, FRASCO.radio], false);
  const tapa = malla('cil', toon('#d9ab78'), [x, y + FRASCO.alto + 0.06, z], [FRASCO.radio * 1.08, 0.12, FRASCO.radio * 1.08], false);
  const luzDeAdentro = malla('esfera', brillante(FRASCO.luz, 3), [x, y + FRASCO.alto * 0.45, z], 0.001, false);
  J.escena.add(vidrio, tapa, luzDeAdentro);
  let adentro = 0;
  const lleno = () => adentro >= FRASCO.cabe;
  const pinta = () => J.hud.extra(lleno() ? '¡Frasco lleno! Tócalo' : 'Frasco: ' + adentro + ' de ' + FRASCO.cabe);
  return {
    pinta, lleno, centro,
    guarda() {
      if (lleno()) return;
      adentro++;
      if (lleno()) { J.son.fx('racha'); J.hud.aviso('¡Frasco lleno! Tócalo', 'oro'); }
      pinta();
    },
    /** ¿El rayo del toque pasa por el frasco? */
    loToca: (rayo) => rayo.distanceToPoint(centro) < FRASCO.alcance,
    /** Suelta las luciérnagas: devuelve el frasco a cero. Lo que atrapa su luz lo decide quien lo llama. */
    suelta() {
      adentro = 0;
      J.sumar(FRASCO.bono, centro);
      J.son.fx('brillo');
      J.part.emite(_boca.copy(centro).setY(centro.y + FRASCO.alto / 2), DESTELLO);
      J.anotaRegla('frasco');
      pinta();
    },
    avanza(t) {
      const tamano = lleno() ? 0.3 + Math.sin(t * 8) * 0.04 : 0.04 + 0.22 * (adentro / FRASCO.cabe);
      luzDeAdentro.scale.setScalar(adentro ? tamano : 0.001);
    },
  };
}
export function iniciar(J) {
  const elFrasco = frasco(J);
  const juego = blancos(J, {
    alAcertar: () => elFrasco.guarda(),
    alTocar: (J, evento, mesa) => {
      if (!elFrasco.lleno() || !elFrasco.loToca(J.m.rayo(evento.nx, evento.ny).ray)) return false;
      // Primero se atrapan las que vuelan (con el frasco aún lleno no le entra ninguna) y después se vacía.
      for (const blanco of [...mesa.vivos]) if (!blanco.malo && !blanco.tocado) mesa.acierta(blanco);
      elFrasco.suelta();
      return true;
    },
    bot: () => (elFrasco.lleno() ? { p: elFrasco.centro } : null),
    update: (J, dt, t) => elFrasco.avanza(t),
    colorSuelo: '#2b3a4a', camara: [0, 4, 10], mira: [0, 2.2, 0], mascotaEn: [-0.5, -0.66], sep: 0.7, vida: 2.6, tolerancia: 1.0, probMalo: 0.15, sonido: 'brillo',
    lugares: ({ sorteo }) => [sorteo.azar(-6, 6), sorteo.azar(1, 4.5), sorteo.azar(-4, 2)], vuelo: [REVOLOTEO.x, REVOLOTEO.y],
    ambiente: { cielo: CIELO, cieloVivo: cieloDeDraco(CIELO), niebla: '#26305e', cerca: 14, lejos: 50, luzCielo: 0xa8b4ff, luzSuelo: 0x4a3a78, hemi: 1.5, solFuerza: 0.9, sol: 0xa0b0ff },
    buenos: [ { crear: luz('#c6ff7a'), anima, datos, alturaClic: 0 }, { crear: luz('#7affd8'), anima, datos, alturaClic: 0 } ],
    malos: [ { crear: polilla, anima, datos, alturaClic: 0, alTocar: (J) => J.sumar(-20) } ],
    especial: { crear: luz('#ffd23f', 0.3), anima, datos, pts: 40, color: ['#ffd23f', '#fff'] },
    extraEscena: (J) => {
      brumaEncantada(J, { color: '#aab8ff' });
      const c = new THREE.Group(); const p = toon('#5a5470');
      c.add(malla('caja', p, [0, 3, 0], [6, 6, 3])); for (const x of [-3.3, 3.3]) { c.add(malla('cil', p, [x, 4, 0], [1.1, 8, 1.1])); c.add(malla('cono', toon('#7a4fd8'), [x, 8.8, 0], [1.4, 1.8, 1.4])); }
      for (let i = 0; i < 6; i++) c.add(malla('caja', brillante('#ffd08a', 1.6), [-2 + i * 0.8, 4 + (i % 2), 1.55], [0.35, 0.6, 0.05], false));
      c.position.set(0, 0, -14); J.escena.add(c);
      for (let i = 0; i < 10; i++) { const a = arbol('pino', elige(['#2f5a4a', '#3a6a5a']), '#3a2a2a', azar(1.4, 2.4)); a.position.set(elige([-1, 1]) * azar(6, 12), 0, azar(-12, 2)); J.escena.add(a); }
      for (let i = 0; i < 4; i++) { const k = cristal('#b197fc', azar(1, 1.6), 1.2); k.position.set(azar(-8, 8), 0, azar(-9, -5)); J.escena.add(k); }
      const luna = malla('esfera', brillante('#fff6d6', 1.6), [12, 18, -60], 4, false); J.escena.add(luna);
    },
  });
  return { ...juego, empieza() { elFrasco.pinta(); } };
}
