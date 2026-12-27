// Ciudad de los Héroes · Ritmo de tambores
import { ritmo } from '../plantillas/ritmo.js';
import { malla, toon, brillante, azar, elige, texImagen } from '../kit.js';
import { THREE } from '../nucleo.js';
import { banderines, cieloDeHeroes } from '../firmas/heroes.js';
export const meta = { titulo: 'Ritmo de tambores', ayuda: 'El desfile de los héroes empieza: toca los tambores al compás para animar la plaza. El tambor dorado abre un redoble: mientras dura, ¡toca lo que quieras!', tiempo: 60, factor: 8, tope: 30000 };
const CIELO = ['#4f9dff', '#ffe9b8', '#fff7e0'];
/** Cordones de banderines que cruzan la avenida del desfile, de lado a lado. */
const TENDIDOS = [-4, -12, -20, -28, -36].map((z) => [[-7.5, 5.4, z], [7.5, 5.4, z]]);
function tambor(c) { const col = ['#ff6b6b', '#ffd23f', '#4dabf7', '#7ee08a'][c]; const g = new THREE.Group(); const b = malla('cil', toon(col), [0, 0, 0], [0.42, 0.42, 0.42]); g.add(b); g.add(malla('cil', toon('#fffaf0'), [0, 0.22, 0], [0.43, 0.04, 0.43])); g.add(malla('toro', toon('#c9a227'), [0, -0.18, 0], [0.42, 0.42, 0.3])); g.children[2].rotation.x = Math.PI / 2; return g; }
/**
 * La regla propia del desfile: el redoble. Cada tanto baja un tambor dorado; quien lo toca abre un redoble y,
 * mientras dura, cualquier toque suena y cuenta, haya nota o no.
 */
const REDOBLE = { primero: 6, cada: 13, dura: 3, porToque: 8, dorado: '#ffd23f', chispas: { color: ['#ffd23f', '#ffffff'], n: 6, vel: 3.5, forma: 'estrella' } };

/** El tambor que abre el redoble: más grande y dorado, con un aro que brilla. */
function tamborDorado() {
  const g = new THREE.Group();
  g.add(malla('cil', toon(REDOBLE.dorado, { emisivo: REDOBLE.dorado, intensidad: 0.5 }), [0, 0, 0], [0.52, 0.5, 0.52]));
  g.add(malla('cil', toon('#fffaf0'), [0, 0.27, 0], [0.53, 0.04, 0.53]));
  const aro = malla('toro', brillante(REDOBLE.dorado, 2.2), [0, 0.3, 0], [0.66, 0.66, 0.3], false);
  aro.rotation.x = Math.PI / 2;
  g.add(aro);
  return g;
}

/** El redoble de la partida, como ganchos del molde de ritmo. `conLetrero`: si se anuncia también en el marcador. */
function redoble(J, conLetrero) {
  let quedan = 0;   // segundos de redoble
  return {
    /** Marca qué notas son tambores dorados: la primera que caiga pasado cada plazo. */
    preparaCancion(notas) {
      let plazo = REDOBLE.primero;
      for (const nota of notas) {
        if (nota.momento < plazo) continue;
        nota.dorada = true;
        plazo = nota.momento + REDOBLE.cada;
      }
    },
    crearNota: (carril, _, nota) => (nota.dorada ? tamborDorado() : tambor(carril)),
    alAcertar(_, nota) {
      if (!nota.dorada) return;
      quedan = REDOBLE.dura;
      J.son.fx('racha');
      J.hud.aviso('¡Redoble!', 'oro');
      if (conLetrero) J.hud.extra('¡Redoble! Toca lo que quieras');
      J.anotaRegla('redoble');
    },
    alTocarEnVano(_, carril, punto) {
      if (quedan <= 0) return false;
      J.sumar(REDOBLE.porToque);
      J.son.ruido(0.07, 0.12, 700 + carril * 160);
      J.part.emite(punto, REDOBLE.chispas);
      J.anotaRegla('toque de redoble');
      return true;
    },
    bot: () => (quedan > 0 ? Math.floor(Math.random() * 4) : null),
    avanza(dt) {
      if (quedan <= 0 || !J.jugando) return;
      quedan -= dt;
      if (quedan <= 0 && conLetrero) J.hud.extra('');
    },
  };
}

/**
 * La canción del desfile y su lugar, como los pide el molde de ritmo. Los comparte el duelo con el guardián de Ciudad de
 * los Héroes, que usa el letrero del marcador para otra cosa.
 */
export function escenario(J, { conLetrero = true } = {}) {
  const { avanza, ...elRedoble } = redoble(J, conLetrero);
  return {
    ...elRedoble, update: (_, dt) => avanza(dt),
    bpm: 108, vel: 9.5, notas: [196, 262, 330, 392], timbre: 'square', pista: '#f6e7c8', colores: ['#ff6b6b', '#ffd23f', '#4dabf7', '#7ee08a'],
    golpeSonido: (J) => J.son.ruido(0.08, 0.12, 900),
    ambiente: { cielo: CIELO, cieloVivo: cieloDeHeroes(CIELO), niebla: '#fff1d0', cerca: 18, lejos: 75, sol: 0xfff0c0 },
    extraEscena: (J) => { banderines(J, TENDIDOS); for (let i = 0; i < 10; i++) { const c = new THREE.Group(); c.add(malla('cil', toon('#f2e6d0'), [0, 2, 0], [0.45, 4, 0.45])); c.add(malla('caja', toon('#e0cfa8'), [0, 4.1, 0], [1.2, 0.3, 1.2])); c.add(malla('esfera', brillante(elige(['#ffd23f', '#ff6b6b', '#4dabf7']), 1.6), [0, 4.5, 0], 0.3, false)); c.position.set(elige([-1, 1]) * azar(5, 9), 0, -i * 4); J.escena.add(c); } const s = malla('caja', toon('#e8d6b0'), [0, -0.3, -15], [60, 0.4, 70], false); J.escena.add(s); },
  };
}

export async function iniciar(J) {
  return ritmo(J, { ...escenario(J), amigo: await texImagen('../img/especies/zarpon.webp') });
}
