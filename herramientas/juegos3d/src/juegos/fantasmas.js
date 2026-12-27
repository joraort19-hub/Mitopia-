// Pueblo Cempasúchil · Linterna valiente
import { blancos } from '../plantillas/blancos.js';
import { malla, toon, brillante, linterna, arbol, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { cieloEstrellado } from '../firmas/cielo.js';
import { espectral, petalosAlViento, tapeteDePetalos } from '../firmas/cempasuchil.js';
export const meta = { titulo: 'Linterna valiente', ayuda: 'Fantasmitas juguetones flotan por el panteón florido: alúmbralos con tu linterna para que se vuelvan pétalos. La luz se queda un momento donde tocas: déjala en su camino.', tiempo: 60, factor: 10, tope: 30000, musica: 'cempasuchil' };
const fantasma = (col = '#ffffff') => () => { const g = new THREE.Group(); const m = espectral(col); g.add(malla('esfera', m, [0, 0.9, 0], [0.55, 0.62, 0.5])); g.add(malla('cono', m, [0, 0.4, 0], [0.55, 0.7, 0.5])); g.children[1].rotation.x = Math.PI; for (const s of [-1, 1]) g.add(malla('esfera', toon('#3a2a52'), [s * 0.18, 1.0, 0.43], [0.08, 0.11, 0.05], false)); g.add(malla('esfera', toon('#ff8fc5'), [0, 0.82, 0.46], [0.07, 0.05, 0.03], false)); return g; };
// El cuerpo (las dos primeras piezas) comparte un material propio de cada fantasma: basta con desvanecer ese.
const VAIVEN = { x: 1.2, y: 0.35 };           // cuánto se aleja de su lugar cada fantasma al flotar
const anima = (v, dt, t, k) => { v.o.position.set(v.base.x + Math.sin(t * 1.3 + v.base.z) * VAIVEN.x, v.base.y + Math.sin(t * 2.4 + v.base.x) * VAIVEN.y, v.base.z); v.o.scale.setScalar(Math.max(0.001, k)); v.o.children[0].material.opacity = k; };
const _meta = new THREE.Vector3(), _mota = new THREE.Vector3();
const MOTA_DE_LUZ = { color: '#ffd8a8', n: 1, vel: 0.3, gravedad: -0.2, vida: 2.5, tam: 0.12 };
const CIELO = ['#1a1440', '#3e2c78', '#8a5aa8'];
// La regla propia de este juego: la linterna no se apaga al tocar. Se queda alumbrando ese lugar un momento, y el
// fantasma que pase por la luz también se vuelve pétalos: conviene dejarla en su camino.
const LUZ = { dura: 1.3, radio: 1.1, color: '#fff1c4', opacidad: 0.22 };
export function iniciar(J) {
  let foco, punto, charco, quedaDeLuz = 0;
  const rayoDeLaLuz = new THREE.Ray();
  const sopla = petalosAlViento(J, { porSegundo: 4 });
  return blancos(J, {
    materialDelSuelo: tapeteDePetalos('#3a2a52'), camara: [0, 4.2, 10], mira: [0, 2, 0], sep: 0.9, vida: 2.4, tolerancia: 1.1, probMalo: 0,
    lugares: ({ sorteo }) => [sorteo.azar(-6, 6), sorteo.azar(0.6, 3.6), sorteo.azar(-4, 1.5)], vuelo: [VAIVEN.x, VAIVEN.y],
    ambiente: { cielo: CIELO, cieloVivo: cieloEstrellado(CIELO, { bruma: '#b08cff' }), niebla: '#2e2258', cerca: 14, lejos: 45, luzCielo: 0xa898e8, luzSuelo: 0x4a2a68, hemi: 1.4, solFuerza: 0.8, sol: 0x9fb4ff },
    buenos: [ { crear: fantasma('#ffffff'), anima, alturaClic: 0.9 }, { crear: fantasma('#d0bfff'), anima, alturaClic: 0.9, pts: 12 }, { crear: fantasma('#bfe9ff'), anima, alturaClic: 0.9 } ],
    especial: { crear: fantasma('#ffd23f'), anima, pts: 40, color: ['#ffd23f', '#ff9f1c'] },
    forma: 'corazon', sonido: 'brillo',
    alTocar: (J, ev, mesa) => {
      rayoDeLaLuz.copy(J.m.rayo(ev.nx, ev.ny).ray);
      rayoDeLaLuz.at(10, punto);
      quedaDeLuz = LUZ.dura;
      if (mesa.blancoBajo(rayoDeLaLuz)) return false;
      J.anotaRegla('luz');   // sin fantasma debajo no es un fallo: es dejar la luz puesta
      return true;
    },
    extraEscena: (J) => {
      foco = new THREE.SpotLight(0xfff1c4, 60, 30, 0.42, 0.6, 1.4); foco.position.set(0, 3, 9); J.escena.add(foco); J.escena.add(foco.target); punto = new THREE.Vector3(0, 2, 0);
      charco = malla('esfera', toon(LUZ.color, { transparente: true, opacidad: LUZ.opacidad, unico: true }), [0, 2, 0], 1, false);
      charco.visible = false;
      J.escena.add(charco);
      for (let i = 0; i < 9; i++) { const l = malla('caja', toon('#8a7fa8'), [-7 + i * 1.8, 0.6, -4.5 + (i % 2) * 0.6], [0.9, 1.2, 0.25]); J.escena.add(l); for (let k = 0; k < 4; k++) J.escena.add(malla('esfera', brillante('#ff9f1c', 1.3), [-7 + i * 1.8 + azar(-0.4, 0.4), 0.15, -4 + (i % 2) * 0.6], 0.14, false)); }
      for (let i = 0; i < 8; i++) { const l = linterna('#ffb347', azar(1.2, 1.7)); l.position.set(elige([-1, 1]) * azar(6, 9), 0, azar(-6, 3)); J.escena.add(l); }
      for (let i = 0; i < 5; i++) { const a = arbol('bola', '#3a2a52', '#2b1d3a', azar(1.5, 2.2)); a.position.set(elige([-1, 1]) * azar(8, 12), 0, azar(-10, -4)); J.escena.add(a); }
    },
    update: (J, dt, t, mesa) => {
      sopla(dt);
      if (Math.random() < dt * 4) J.part.emite(_mota.set(azar(-8, 8), azar(0, 4), azar(-5, 2)), MOTA_DE_LUZ);
      quedaDeLuz = Math.max(0, quedaDeLuz - dt);
      charco.visible = quedaDeLuz > 0;
      if (quedaDeLuz > 0) {
        // La luz sigue donde se tocó: se ve su charco, que se encoge, y atrapa al fantasma que entre en él.
        charco.position.copy(punto);
        charco.scale.set(LUZ.radio, LUZ.radio, 0.05).multiplyScalar(0.4 + 0.6 * (quedaDeLuz / LUZ.dura));
        const alumbrado = J.jugando ? mesa.blancoBajo(rayoDeLaLuz) : null;
        if (alumbrado) { mesa.acierta(alumbrado); J.anotaRegla('atrapado por la luz'); }
      } else {
        const p = J.ent.puntero;
        J.m.rayo(p.nx, p.ny).ray.at(10, _meta);
        punto.lerp(_meta, Math.min(1, dt * 8));
      }
      foco.target.position.copy(punto);
    },
  });
}
