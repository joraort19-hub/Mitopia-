// Oasis Espejismo · Carrera de dunas
import { corredor } from '../plantillas/corredor.js';
import { arbol, malla, toon, azar, elige, fundidas } from '../kit.js';
import { THREE } from '../nucleo.js';
import { comparte } from '../motor/recursos.js';
import { arenaConViento, espejismo, polvoAlViento } from '../firmas/oasis.js';
export const meta = { titulo: 'Carrera de dunas', ayuda: 'Corre entre las dunas del oasis: salta cactus y vasijas, esquiva las columnas y junta Mitopuntos. Ojo: lo que tiembla y no hace sombra es un espejismo, ¡atraviésalo!', tiempo: 70, vidas: 3, factor: 14, tope: 30000, musica: 'oasis' };
function cactus() { const g = new THREE.Group(); const m = toon('#4caf6a'); g.add(malla('cap', m, [0, 0.75, 0], [0.5, 0.9, 0.5])); const b = malla('cap', m, [0.42, 0.9, 0], [0.3, 0.35, 0.3]); b.rotation.z = -0.4; g.add(b); g.add(malla('esfera', toon('#ff6fa5'), [0, 1.45, 0], 0.14, false)); return g; }
function vasija() { const g = new THREE.Group(); g.add(malla('esfera', toon('#d9824b'), [0, 0.45, 0], [0.45, 0.5, 0.45])); g.add(malla('cil', toon('#d9824b'), [0, 0.95, 0], [0.22, 0.25, 0.22])); g.add(malla('toro', toon('#3ec1c9'), [0, 0.55, 0], [0.43, 0.43, 0.43])); g.children[2].rotation.x = Math.PI / 2; return g; }
function columna() { const g = new THREE.Group(); g.add(malla('cil', toon('#f2d7a0'), [0, 1.2, 0], [0.4, 2.4, 0.4])); g.add(malla('caja', toon('#e8c27e'), [0, 2.45, 0], [1, 0.2, 1])); g.add(malla('caja', toon('#e8c27e'), [0, 0.1, 0], [1, 0.2, 1])); return g; }
function duna(s) { const d = malla('esfera', toon('#f3cf86'), [0, -s * 0.6, 0], [s * 2.2, s, s * 1.6], false); return d; }
const _polvo = new THREE.Vector3();
const POLVO_DE_ARENA = { color: '#f3cf86', n: 1, vel: 2, dir: new THREE.Vector3(0, 0.5, 1), gravedad: 3, vida: 0.4, tam: 0.3, normal: true, brillo: 1 };
const HORIZONTE = 0.36; // altura de la pantalla donde la arena toca el cielo
/**
 * La regla propia del oasis: algunos obstáculos son espejismos. Tiemblan con el calor, se transparentan y no hacen
 * sombra; quien se atreve a atravesarlos gana un premio en vez de chocar.
 */
const ESPEJISMO = { bono: 25, color: '#9fe8ff', opacidad: 0.5, brillo: 0.3 };
const BRUMA_DE_ESPEJISMO = { color: ['#9fe8ff', '#ffffff'], n: 16, vel: 3.5, vida: 0.6, tam: 0.3 };
let siluetas = null;   // las figuras de los espejismos: se arman una vez y sirven para todas las partidas

/** La silueta de un cactus y la de una columna, cada una fundida en una sola pieza. */
function siluetasDeEspejismo(material) {
  const brazo = malla('cap', material, [0.42, 0.9, 0], [0.3, 0.35, 0.3]);
  brazo.rotation.z = -0.4;
  const cactus = [malla('cap', material, [0, 0.75, 0], [0.5, 0.9, 0.5]), brazo];
  const columna = [malla('cil', material, [0, 1.2, 0], [0.4, 2.4, 0.4]), malla('caja', material, [0, 2.45, 0], [1, 0.2, 1]), malla('caja', material, [0, 0.1, 0], [1, 0.2, 1])];
  return [cactus, columna].map((piezas) => comparte(fundidas(piezas)));
}

/** Los espejismos de la partida, como obstáculo del molde de carrera: se atraviesan, no se saltan. */
function espejismos() {
  const material = toon(ESPEJISMO.color, { transparente: true, opacidad: ESPEJISMO.opacidad, emisivo: ESPEJISMO.color, intensidad: ESPEJISMO.brillo });
  if (!siluetas) siluetas = siluetasDeEspejismo(material);
  let yaSeDijo = false;   // el letrero sale solo la primera vez; después basta con los puntos
  return {
    salta: false,
    crear() {
      const figura = new THREE.Mesh(elige(siluetas), material);   // sin sombra: está hecha de aire
      figura.userData.fase = Math.random() * 6;
      return figura;
    },
    anima(figura, t) {
      const fase = figura.userData.fase;
      figura.scale.set(1 + Math.sin(t * 7 + fase) * 0.07, 1 + Math.cos(t * 5 + fase) * 0.04, 1);
    },
    alAtravesar(J, punto) {
      J.sumar(ESPEJISMO.bono, punto);
      J.son.fx('brillo');
      J.part.emite(punto, BRUMA_DE_ESPEJISMO);
      J.anotaRegla('espejismo');
      if (yaSeDijo) return;
      yaSeDijo = true;
      J.hud.aviso('¡Era un espejismo!', 'oro');
    },
  };
}
/** Las dunas, como las pide el molde de carrera. Las comparte el duelo con el guardián del Oasis Espejismo. */
export function paisaje(J) {
  const arena = arenaConViento(), sopla = polvoAlViento(J);
  espejismo(J, HORIZONTE);
  return {
    ambiente: { cielo: ['#57b8ff', '#ffe3b0', '#ffd08a'], niebla: '#ffe1b3', cerca: 22, lejos: 100, luzSuelo: 0xe0a060, sol: 0xfff0c0, solFuerza: 2.6 },
    materialDelSuelo: () => arena.material, pista: '#f7dca0', pistaMotas: ['#eac27a'],
    obstaculos: [ { crear: cactus, alto: 1.0 }, { crear: vasija, alto: 0.9 }, { crear: columna, salta: false }, espejismos() ],
    decorar: () => { const r = Math.random(); if (r < 0.45) return duna(azar(1.5, 3.5)); if (r < 0.7) return arbol('palmera', '#3fae7a', '#a8703a', azar(1, 1.6)); if (r < 0.85) return cactus(); return columna(); },
    colorBrillo: ['#ffd23f', '#fff6bf'],
    update: (J, dt, t, s) => {
      arena.avanza(s.vel * dt);
      sopla(dt);
      if (J.jugando && s.y === 0 && Math.random() < dt * 20) J.part.emite(_polvo.set(s.x, 0.1, 0.3), POLVO_DE_ARENA);
    },
  };
}

export const iniciar = (J) => corredor(J, paisaje(J));
