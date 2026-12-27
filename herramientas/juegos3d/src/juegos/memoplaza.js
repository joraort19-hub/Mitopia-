// Isla del Gran Árbol · Memorama de la plaza (con las criaturas de Mitopía)
import { memoria, caraImagen } from '../plantillas/memoria.js';
import { ESPECIES, NOMBRES, nube, arbol, azar, elige, malla, texImagen, toon } from '../kit.js';
import { follaje, hojasQueCaen, pradera } from '../firmas/granarbol.js';
export const meta = { titulo: 'Memorama de la plaza', ayuda: 'Encuentra las parejas de criaturas de Mitopía. ¡Mientras más rápido, más puntos! El letrero dice a quién se busca: su pareja vale más.', tiempo: 75, factor: 9, tope: 30000, musica: [[0, 4, 7, 4, 5, 9, 7, 2], 330, 100] };
const PRADO = { centro: [0, -0.6, 0], medidas: [30, 0.4, 30], color: '#9ee39b', suelo: -0.4 };
/** La regla propia de la plaza: «Se busca». El letrero pide a una criatura y, mientras la pide, su pareja vale más. */
const SE_BUSCA = { bono: 120, chispas: { color: ['#ffd23f', '#ffffff'], n: 22, vel: 4.5, forma: 'estrella' } };
const retrato = (especie) => '../img/especies/' + especie + '.webp';

/** El letrero de «Se busca», como ganchos del molde de memorama. `especies`: la criatura de cada pareja. */
function seBusca(especies) {
  let buscada = null;   // número de la pareja que pide el letrero
  /** Pide a otra criatura de las que faltan; sin ninguna, el letrero se quita. */
  function pideOtra(J, mesa) {
    const faltan = mesa.pendientes();
    buscada = faltan.length ? elige(faltan) : null;
    J.hud.extra(buscada == null ? '' : '<img src="' + retrato(especies[buscada]) + '" alt=""> Se busca: ' + NOMBRES[especies[buscada]]);
  }
  return {
    alEmpezar: pideOtra,
    alHacerPareja(J, pareja, mesa, punto) {
      if (pareja !== buscada) return;
      J.sumar(SE_BUSCA.bono, punto);
      J.part.emite(punto, SE_BUSCA.chispas);
      J.hud.aviso('¡Encontraste a ' + NOMBRES[especies[pareja]] + '!', 'oro');
      J.anotaRegla('buscada');
      pideOtra(J, mesa);
    },
  };
}
/** La mesa y un margen a su alrededor: ahí no crece pasto ni caen hojas, para que las cartas se vean limpias. */
const juntoALaMesa = (x, z) => Math.abs(x) < 4.6 && Math.abs(z) < 5.4;
export async function iniciar(J) {
  // Un nivel de Aventura dice qué criaturas salen; en una partida normal son ocho al azar.
  const esp = (J.nivel && J.nivel.especies) || [...ESPECIES].sort(() => Math.random() - 0.5).slice(0, 8);
  const texs = await Promise.all(esp.map((s) => texImagen(retrato(s))));
  const caras = texs.map((t) => caraImagen(t && t.image, '#fff6fb', '#ff8fc5'));
  let caen = null; // las hojas que caen a un lado de la mesa
  return memoria(J, {
    caras, mesa: '#ffe3f1', ...seBusca(esp),
    update: (J, dt) => caen(dt),
    ambiente: { cielo: ['#7ec8ff', '#ffe0f0', '#fff6d6'], niebla: '#ffeef6', cerca: 18, lejos: 60 },
    extraEscena: (J) => {
      J.escena.add(malla('cil', toon(PRADO.color), PRADO.centro, PRADO.medidas, false));
      pradera(J, { matas: 3000, x: [-14, 14], z: [-12, 8], libre: juntoALaMesa, suelo: PRADO.suelo });
      caen = hojasQueCaen(J, { porSegundo: 3, x: [-13, -6], z: [-6, 4], altura: [3, 6] });
      for (let i = 0; i < 6; i++) { const n = nube(azar(1.5, 2.5)); n.position.set(azar(-20, 20), azar(-3, -1), azar(-25, -12)); J.escena.add(n); } for (let i = 0; i < 8; i++) { const a = arbol('bola', follaje(elige(['#5cc98a', '#ff8fc5', '#7fd17f'])), '#8a5a3c', azar(1, 1.6)); a.position.set(elige([-1, 1]) * azar(5.5, 9), -0.4, azar(-6, 6)); J.escena.add(a); } },
  });
}
