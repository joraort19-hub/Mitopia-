// Pueblo Cempasúchil · Espíritus de colores
//
// Qué espíritus suben y cuándo cambia la vela lo decide `J.sorteo`; un nivel de Aventura puede ajustar las reglas de `ALTAR`.
import { ambiente, suelo, malla, toon, brillante, linterna, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { cieloEstrellado } from '../firmas/cielo.js';
import { espectral, petalosAlViento, tapeteDePetalos } from '../firmas/cempasuchil.js';
import { retira } from '../motor/recursos.js';

const _punto = new THREE.Vector3();
export const meta = { titulo: 'Espíritus de colores', ayuda: 'Los espíritus suben desde la ofrenda. Toca solo los que son del color de la vela encendida.', tiempo: 60, factor: 10, tope: 30000, musica: 'cempasuchil' };
const CIELO = ['#1c1240', '#5a2f78', '#ff9f6b'];
const COLS = [['rosa', '#ff6fa5'], ['naranja', '#ff9f1c'], ['morado', '#b197fc'], ['azul', '#4dabf7']];
// Segundos entre un espíritu y el siguiente (con el tiempo suben más seguido), lo aprisa que suben, qué parte sale del
// color de la vela y cuántos segundos, a lo menos, dura cada color.
const ALTAR = { cada: 0.75, rapidez: 1.1, deLaVela: 0.4, cambiaCada: 5 };
const CADA_MINIMO = 0.3;
const DE_MAS_EN_EL_CAMBIO = 3;       // segundos que puede tardar de más el cambio de color
// Talento Memoria, por grado: [sin talento, activo, mejorado].
const LATIDO_DEL_COLOR_DE_LA_VELA = [0, 0.16, 0.16]; // cuánto crecen y se encogen los espíritus que sí hay que tocar
const RESTA_AL_EQUIVOCARSE = [15, 15, 0];
const MASCOTA_EN = [-0.6, -0.7];   // lugar de la pantalla (−1 a 1): abajo a la izquierda, entera y sin tapar la ofrenda
export function iniciar(J) {
  const m = J.m, e = J.escena;
  ambiente(m, { cielo: CIELO, cieloVivo: cieloEstrellado(CIELO, { desde: 0.6, bruma: null }), niebla: '#4a2a68', cerca: 14, lejos: 50, luzCielo: 0xffd7a8, luzSuelo: 0x5a3080, hemi: 1.2, solFuerza: 1 });
  suelo(m, '#5a3478', { material: tapeteDePetalos('#5a3478') });
  const sopla = petalosAlViento(J);
  m.camara.position.set(0, 4, 10.5); m.camara.lookAt(0, 3, 0);
  // altar
  const alt = new THREE.Group(); [[0, 0.3, 0, 7, 0.6, 2.4, '#c4553a'], [0, 0.9, -0.4, 5.6, 0.6, 1.8, '#e07a4a'], [0, 1.5, -0.8, 4.2, 0.6, 1.2, '#f2a65a']].forEach(([x, y, z, w, h, d, c]) => alt.add(malla('caja', toon(c), [x, y, z], [w, h, d]))); for (let i = 0; i < 30; i++) alt.add(malla('esfera', toon('#ff9f1c', { emisivo: '#ff9f1c', intensidad: 0.3 }), [azar(-3.4, 3.4), azar(0.62, 1.85), azar(-0.8, 1.1)], 0.14, false)); alt.position.z = -1.5; e.add(alt);
  for (let i = 0; i < 18; i++) e.add(malla('caja', toon(elige(['#ff6fa5', '#ffd23f', '#4dabf7', '#7ee08a', '#ff9f1c'])), [-9 + i, 7 + Math.sin(i * 0.8) * 0.3, -4], [0.85, 0.65, 0.02], false));
  for (let i = 0; i < 8; i++) { const l = linterna(elige(['#ffb347', '#ff6fa5']), azar(1.2, 1.6)); l.position.set(elige([-1, 1]) * azar(6, 10), 0, azar(-6, 3)); e.add(l); }
  // vela indicadora
  const vela = new THREE.Group(); const cuerpo = malla('cil', toon('#fff4e6'), [0, 0.6, 0], [0.35, 1.2, 0.35]); vela.add(cuerpo); const llama = malla('esfera', brillante('#ff6fa5', 2.6, { unico: true }), [0, 1.45, 0], [0.22, 0.38, 0.22], false); vela.add(llama); vela.position.set(0, 1.8, -2.3); e.add(vela);
  const yo = J.criatura(J.texPet, 1.6); m.sueloEn(...MASCOTA_EN, yo.g.position);
  const { sorteo } = J, reglas = J.ajusta(ALTAR);
  let actual = 0, cambio = reglas.cambiaCada + 1, prox = 0.5, t0 = 0;
  const latido = J.talento.segun('memoria', LATIDO_DEL_COLOR_DE_LA_VELA), resta = J.talento.segun('memoria', RESTA_AL_EQUIVOCARSE);
  const ponColor = (i) => { actual = i; llama.material.color.set(COLS[i][1]).multiplyScalar(2.6); J.hud.extra('<i style="color:' + COLS[i][1] + '">●</i> ' + COLS[i][0]); J.part.emite(llama.getWorldPosition(_punto), { color: COLS[i][1], n: 20, vel: 3, forma: 'estrella' }); };
  const esp = [];
  const nace = () => { const deLaVela = sorteo.probable(reglas.deLaVela), alguno = sorteo.entero(COLS.length), ci = deLaVela ? actual : alguno; const col = COLS[ci][1]; const g = new THREE.Group(); const mat = espectral(col); g.add(malla('esfera', mat, [0, 0, 0], 0.45, false)); g.add(malla('cono', mat, [0, -0.5, 0], [0.38, 0.7, 0.38], false)); g.children[1].rotation.x = Math.PI; for (const s of [-1, 1]) g.add(malla('esfera', toon('#2b1d3a'), [s * 0.15, 0.06, 0.38], [0.07, 0.09, 0.04], false)); g.position.set(sorteo.azar(-5, 5), 0.6, sorteo.azar(-1.5, 1)); e.add(g); esp.push({ g, ci, v: reglas.rapidez + sorteo.azar(0, 0.7) + t0 / 60, f: sorteo.azar(0, 6), mat }); };
  J.ent.on((ev) => {
    if (ev.tipo !== 'toque' || !J.jugando) return;
    const rayo = m.rayo(ev.nx, ev.ny).ray;
    let mej = -1, md = 0.9; esp.forEach((s, i) => { const d = rayo.distanceToPoint(s.g.position); if (d < md) { md = d; mej = i; } }); if (mej < 0) return;
    const s = esp[mej]; esp.splice(mej, 1);
    if (s.ci === actual) { J.acierto(); J.sumar(12 + Math.min(12, J.racha), s.g.position); J.son.fx('brillo'); yo.apretar(0.7); J.part.emite(s.g.position, { color: [COLS[s.ci][1], '#ffffff'], n: 14, vel: 3.5, forma: 'estrella' }); if (J.racha % 8 === 0) J.hud.aviso('¡Racha ×' + J.racha + '!', 'oro'); }
    else { J.fallo(); if (resta) J.sumar(-resta, s.g.position); J.son.fx('mal'); m.sacude(0.2); J.part.emite(s.g.position, { color: '#5a4566', n: 8, vel: 2 }); }
    retira(s.g);
  });
  J.bot = () => { const s = esp.find((s) => s.ci === actual); return s && { p: s.g.position.clone() }; };
  J.ayuda('Mira el color de la vela: toca solo los espíritus de ese color', 5.5);
  ponColor(0);
  return {
    update(dt, t) {
      sopla(dt);
      if (J.jugando) { t0 += dt; cambio -= dt; if (cambio <= 0) { ponColor((actual + 1 + sorteo.entero(COLS.length - 1)) % COLS.length); cambio = reglas.cambiaCada + sorteo.azar(0, DE_MAS_EN_EL_CAMBIO); J.son.fx('tic'); } prox -= dt; if (prox <= 0) { nace(); prox = Math.max(CADA_MINIMO, reglas.cada - t0 / 120); } }
      llama.scale.set(0.22 + Math.sin(t * 20) * 0.02, 0.38 + Math.sin(t * 13) * 0.04, 0.22);
      for (let i = esp.length - 1; i >= 0; i--) { const s = esp[i]; s.g.position.y += s.v * dt; s.g.position.x += Math.sin(t * 2 + s.f) * dt * 0.8; const k = s.g.position.y > 6.5 ? Math.max(0, 1 - (s.g.position.y - 6.5)) : 1; s.mat.opacity = k; if (latido) s.g.scale.setScalar(s.ci === actual ? 1 + Math.sin(t * 8 + s.f) * latido : 1); if (s.g.position.y > 7.5) { retira(s.g); esp.splice(i, 1); } }
    },
  };
}
