// Aldea Aurora · Tiro de bolas de nieve
import { blancos } from '../plantillas/blancos.js';
import { malla, toon, arbol, azar, elige, estrellaGema } from '../kit.js';
import { THREE } from '../nucleo.js';
import { retira } from '../motor/recursos.js';
import { nevada, nieveQueBrilla } from '../firmas/aurora.js';
export const meta = { titulo: 'Bolas de nieve', ayuda: 'En la feria de Aldea Aurora salen juguetes de los estantes: atínales con bolas de nieve. ¡No le pegues a los regalos! Tres juguetes iguales seguidos hacen tercia y ganan el premio de la feria.', tiempo: 60, factor: 10, tope: 30000, musica: [[0, 4, 7, 9, 7, 4, 2, 4], 349, 126] };
const patito = () => { const g = new THREE.Group(); g.add(malla('esfera', toon('#ffd23f'), [0, 0.45, 0], [0.5, 0.42, 0.45])); g.add(malla('esfera', toon('#ffd23f'), [0.2, 0.95, 0], 0.3)); const p = malla('cono', toon('#ff9f1c'), [0.5, 0.92, 0], [0.12, 0.25, 0.12]); p.rotation.z = -Math.PI / 2; g.add(p); return g; };
const oso = () => { const g = new THREE.Group(); const m = toon('#c9925a'); g.add(malla('esfera', m, [0, 0.45, 0], [0.45, 0.5, 0.4])); g.add(malla('esfera', m, [0, 1.1, 0], 0.35)); for (const s of [-1, 1]) g.add(malla('esfera', m, [s * 0.27, 1.38, 0], 0.13)); g.add(malla('esfera', toon('#f2d0a8'), [0, 1.02, 0.28], 0.13)); return g; };
const trompo = () => { const g = new THREE.Group(); g.add(malla('cono', toon('#4dabf7'), [0, 0.4, 0], [0.5, 0.8, 0.5])); g.children[0].rotation.x = Math.PI; g.add(malla('cil', toon('#ff6fa5'), [0, 0.82, 0], [0.5, 0.15, 0.5])); g.add(malla('cil', toon('#fff'), [0, 1.0, 0], [0.06, 0.3, 0.06])); return g; };
const regalo = () => { const g = new THREE.Group(); g.add(malla('caja', toon('#7ee08a'), [0, 0.4, 0], 0.75)); g.add(malla('caja', toon('#ff6fa5'), [0, 0.4, 0], [0.8, 0.8, 0.16])); g.add(malla('caja', toon('#ff6fa5'), [0, 0.4, 0], [0.16, 0.8, 0.8])); g.add(malla('toro', toon('#ff6fa5'), [0, 0.88, 0], 0.18)); return g; };
// La regla propia de este juego: atinarle a tres juguetes iguales seguidos es una tercia y gana el premio de la feria.
// Pegarle a un juguete distinto empieza otra cuenta; la estrella de premio no la rompe.
const TERCIA = { pide: 3, bono: 60 };
const NOMBRE_DEL_JUGUETE = new Map([[patito, ['patito', 'patitos']], [oso, ['osito', 'ositos']], [trompo, ['trompo', 'trompos']]]);

/** La cuenta de juguetes iguales seguidos. */
function tercias(J) {
  let juguete = null, van = 0;
  const pinta = () => J.hud.extra(van ? 'Tercia: ' + van + ' ' + NOMBRE_DEL_JUGUETE.get(juguete)[van > 1 ? 1 : 0] + ' de ' + TERCIA.pide : 'Tercia: tres iguales seguidos');
  return {
    pinta,
    /** Se le atinó a un juguete hecho con `crear`. La tercera vez seguida da el premio. */
    atina(crear, posicion) {
      if (!NOMBRE_DEL_JUGUETE.has(crear)) return;
      van = crear === juguete ? van + 1 : 1;
      juguete = crear;
      if (van === TERCIA.pide) {
        J.sumar(TERCIA.bono, posicion);
        J.son.fx('racha');
        J.hud.aviso('¡Tercia de ' + NOMBRE_DEL_JUGUETE.get(crear)[1] + '!', 'oro');
        J.anotaRegla('tercia');
        van = 0;
      }
      pinta();
    },
  };
}

/** Nevada ligera sobre la feria. */
const NEVADA_LIGERA = { copos: 26, viento: -0.8, caida: -2.2, ancho: 13, alturas: [5, 10], fondo: [-8, 8] };
const anima = (v, dt, t, k) => { v.o.position.y = v.base.y - 1.2 * (1 - k); v.o.rotation.y = Math.sin(t * 3 + v.base.x) * 0.3; };
export function iniciar(J) {
  const L = []; for (const y of [0.3, 2.3]) for (const x of [-4.5, -1.5, 1.5, 4.5]) L.push([x, y, 0]);
  const bolas = [], nieva = nevada(J, NEVADA_LIGERA), cuenta = tercias(J);
  const juego = blancos(J, {
    alAcertar: (J, blanco) => cuenta.atina(blanco.def.crear, blanco.o.position),
    materialDelSuelo: nieveQueBrilla({ tinte: '#f4f9ff' }).material, camara: [0, 4, 11], mira: [0, 1.6, 0], posMascota: [0, 0, 6.5], lugares: L, sep: 0.95, vida: 1.7, probMalo: 0.18, sonido: 'pop', forma: 'estrella',
    ambiente: { cielo: ['#7da7e8', '#dcecff', '#ffffff'], niebla: '#e8f3ff', cerca: 20, lejos: 70 },
    buenos: [ { crear: patito, anima, alturaClic: 0.6 }, { crear: oso, anima, alturaClic: 0.8, pts: 12 }, { crear: trompo, anima, alturaClic: 0.6 } ],
    malos: [ { crear: regalo, anima, alturaClic: 0.5, alTocar: (J) => J.sumar(-25) } ],
    especial: { crear: () => { const g = new THREE.Group(); const s = estrellaGema('#ffd23f', 0.5); s.position.y = 0.6; g.add(s); return g; }, anima, pts: 40 },
    alTocar: (J, ev) => { const r = J.m.rayo(ev.nx, ev.ny); const fin = r.ray.at(10.5, new THREE.Vector3()); const s = malla('esfera', toon('#ffffff'), [0, 1.4, 6.2], 0.22); J.escena.add(s); bolas.push({ s, a: new THREE.Vector3(0, 1.4, 6.2), b: fin, t: 0 }); J.son.fx('salto'); },
    extraEscena: (J) => {
      const madera = toon('#c97b4a'), franja = toon('#ff6fa5');
      for (const y of [0, 2]) { J.escena.add(malla('caja', madera, [0, y + 0.15, 0.6], [11.5, 0.3, 1.2])); J.escena.add(malla('caja', franja, [0, y + 0.32, 1.22], [11.5, 0.12, 0.05])); }
      J.escena.add(malla('caja', toon('#f7c6dc'), [0, 2.2, -0.8], [12, 5, 0.3])); for (let i = 0; i < 12; i++) J.escena.add(malla('caja', toon(i % 2 ? '#f29cc2' : '#fbe0ec'), [-5.5 + i, 2.2, -0.62], [0.5, 4.6, 0.04], false)); const foco = new THREE.PointLight(0xfff0d8, 6, 12); foco.position.set(0, 4, 2.5); J.escena.add(foco);
      const techo = malla('caja', toon('#ff6fa5'), [0, 4.9, 0], [12.6, 0.4, 2.6]); J.escena.add(techo);
      for (let i = 0; i < 12; i++) J.escena.add(malla('caja', toon(i % 2 ? '#ffffff' : '#ff6fa5'), [-5.8 + i * 1.05, 4.55, 1.3], [1.05, 0.5, 0.1]));
      for (let i = 0; i < 12; i++) { const a = arbol('pino', elige(['#3fae7a', '#5cc98a']), '#7a4f2e', azar(1.2, 2)); a.position.set(elige([-1, 1]) * azar(8, 14), 0, azar(-12, 2)); J.escena.add(a); }
    },
    update: (J, dt) => { nieva(dt); for (let i = bolas.length - 1; i >= 0; i--) { const q = bolas[i]; q.t += dt * 3.2; q.s.position.lerpVectors(q.a, q.b, Math.min(1, q.t)); q.s.position.y += Math.sin(Math.min(1, q.t) * Math.PI) * 1.2; if (q.t >= 1) { J.part.emite(q.s.position, { color: '#ffffff', n: 8, vel: 2.5, normal: true, brillo: 1 }); retira(q.s); bolas.splice(i, 1); } } },
  });
  return { ...juego, empieza() { cuenta.pinta(); } };
}
