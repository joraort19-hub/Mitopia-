// Caldera de Engranes · Lluvia de meteoritos
import { atrapar } from '../plantillas/atrapar.js';
import { malla, toon, brillante, cristal, roca, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { aireCaliente, brasas, campoDeLava, laderaConLava, lavaDeCharco } from '../firmas/caldera.js';
export const meta = { titulo: 'Lluvia de meteoritos', ayuda: 'Sobre la Caldera caen cristales de fuego: atrápalos y esquiva los meteoritos. Cada meteorito deja un cráter al rojo vivo: ¡no lo pises hasta que se apague!', tiempo: 60, vidas: 3, factor: 12, tope: 30000, musica: [[0, 3, 7, 10, 7, 3, 5, 7], 165, 132] };
const meteoro = () => { const g = new THREE.Group(); g.add(roca('#5a4040', 0.6)); g.children[0].position.y = 0; g.add(malla('esfera', brillante('#ff7a1a', 2.2), [0, 0.5, 0], [0.45, 0.8, 0.45], false)); return g; };
const _crater = new THREE.Vector3();
// La regla propia de este juego: el meteorito que toca el suelo deja un cráter al rojo vivo. Primero avisa (crece) y
// después quema a quien se pare encima, como un meteorito; a los pocos segundos se apaga.
const CRATER = { cuantos: 3, radio: 1.1, dura: 2.6, avisa: 0.6, alto: 0.12, color: '#ff5a1a' };
const BRASA_DE_CRATER = { color: ['#ff7a1a', '#ffd23f'], n: 1, vel: 1.2, sube: 1, gravedad: -0.4, vida: 0.7, tam: 0.22 };

/** Los cráteres del juego: se prenden donde cae un meteorito y dicen si un lugar quema. */
function crateres(J) {
  const todos = Array.from({ length: CRATER.cuantos }, () => {
    const o = malla('cil', brillante(CRATER.color, 1.8), [0, CRATER.alto, 0.4], [CRATER.radio, 0.03, CRATER.radio], false);
    o.visible = false;
    J.escena.add(o);
    return { o, queda: 0 };
  });
  const quema = (crater) => crater.queda > 0 && crater.queda < CRATER.dura - CRATER.avisa;
  const apaga = (crater) => { crater.queda = 0; crater.o.visible = false; };
  return {
    /** Prende un cráter en `x`, si queda alguno apagado. */
    prende(x) {
      const libre = todos.find((crater) => crater.queda <= 0);
      if (!libre) return;
      libre.queda = CRATER.dura;
      libre.o.position.x = x;
      libre.o.visible = true;
      J.anotaRegla('crater');
    },
    /** ¿Quema pararse en `x`? `holgura` ensancha el cráter, para quien quiere pasar lejos. */
    enLlamas: (x, holgura = 0) => todos.some((crater) => crater.queda > 0 && Math.abs(crater.o.position.x - x) < CRATER.radio + holgura),
    /** Avanza el tiempo; quien esté en `x` sobre un cráter que ya quema recibe el golpe, y ese cráter se apaga. */
    avanza(dt, x) {
      for (const crater of todos) {
        if (crater.queda <= 0) continue;
        crater.queda -= dt;
        const crece = Math.min(1, (CRATER.dura - crater.queda) / CRATER.avisa), seApaga = Math.min(1, crater.queda / 0.4);
        const radio = CRATER.radio * crece * seApaga;
        crater.o.scale.set(Math.max(0.001, radio), 0.03, Math.max(0.001, radio));
        if (Math.random() < dt * 6) J.part.emite(_crater.copy(crater.o.position).setY(0.3), BRASA_DE_CRATER);
        if (J.jugando && quema(crater) && Math.abs(crater.o.position.x - x) < CRATER.radio) { J.golpe(crater.o.position); apaga(crater); }
        else if (crater.queda <= 0) apaga(crater);
      }
    },
  };
}
const CORNISA = { centro: [0, 0.04, 0.4], medidas: [19, 0.12, 3] };
const HUMO_DEL_VOLCAN = { color: ['#ff7a1a', '#ffd23f'], n: 1, vel: 3, sube: 1, gravedad: -0.5, vida: 2, tam: 0.6 };
export function iniciar(J) {
  const suelta = brasas(J, { porSegundo: 7, x: [-14, 14], z: [-18, 2] });
  aireCaliente(J);
  const enElSuelo = crateres(J);
  return atrapar(J, {
    materialDelSuelo: campoDeLava({ abierta: 0.22 }).material,
    ambiente: { cielo: ['#4a2448', '#d0604a', '#ffc98a'], niebla: '#b0584a', cerca: 20, lejos: 65, luzCielo: 0xffe0c0, luzSuelo: 0xa04848, sol: 0xffc890, hemi: 2.1, solFuerza: 2.6 },
    buenos: [ { crear: () => cristal('#ffb347', 0.55, 1.4), color: ['#ffb347', '#fff'] }, { crear: () => cristal('#ff8fc5', 0.55, 1.4), color: ['#ff8fc5', '#fff'] }, { crear: () => cristal('#8fd3ff', 0.55, 1.4), color: ['#8fd3ff', '#fff'] } ],
    malos: [ { crear: meteoro, color: ['#ff7a1a', '#5a4040'] } ], maxMalos: 0.5,
    especial: { crear: () => cristal('#ffd23f', 0.8, 2), pts: 40 },
    extraEscena: (J) => {
      J.escena.add(malla('caja', toon('#6b4a45'), CORNISA.centro, CORNISA.medidas)); // roca firme donde camina la criatura
      for (let i = 0; i < 10; i++) { const r = roca(elige(['#5a4040', '#6b4a45']), azar(1.5, 3)); r.position.set(azar(-16, 16), 0, azar(-16, -5)); J.escena.add(r); } const v = malla('cono', laderaConLava('#5a4040'), [0, 4, -22], [9, 9, 9], false); J.escena.add(v); J.escena.add(malla('esfera', lavaDeCharco(), [0, 8.3, -22], [1.6, 0.4, 1.6], false)); },
    alCaer: (J, cosa) => { if (cosa.malo) enElSuelo.prende(cosa.o.position.x); },
    peligroEn: (x) => enElSuelo.enLlamas(x, 0.4),
    update: (J, dt, t, mesa) => {
      suelta(dt);
      enElSuelo.avanza(dt, mesa.x);
      if (Math.random() < dt * 8) J.part.emite(_crater.set(azar(-1, 1), 8.5, -22), HUMO_DEL_VOLCAN);
    },
  });
}
