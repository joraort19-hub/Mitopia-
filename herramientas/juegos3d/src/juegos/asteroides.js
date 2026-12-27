// Oasis Espejismo · Estrellas fugaces
import { blancos } from '../plantillas/blancos.js';
import { malla, toon, brillante, arbol, estrellaGema, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { cieloEstrellado } from '../firmas/cielo.js';
import { arenaConViento } from '../firmas/oasis.js';
export const meta = { titulo: 'Estrellas fugaces', ayuda: 'Sobre las dunas cruzan estrellas fugaces: tócalas antes de que se pierdan. Evita los cometas rojos. Seis seguidas sin fallar dibujan una constelación en el cielo.', tiempo: 60, factor: 10, tope: 30000, musica: [[0, 4, 7, 11, 14, 11, 7, 4], 294, 92] };
const CIELO = ['#07061a', '#1d1a4a', '#5a3a6a'];
const ARENA_DE_NOCHE = { clara: '#4c4078', sombra: '#322858', polvo: '#7566a8' };
const estrella = (col, s = 0.38) => () => { const g = new THREE.Group(); const e = estrellaGema(col, s); g.add(e); return g; };
const anima = (v, dt) => { const tt = v.edad / v.vida; v.o.position.set(v.base.x + v.dir * (tt * 16 - 8), v.base.y - tt * 3, v.base.z); v.o.rotation.z += dt * 5; v.o.scale.setScalar(Math.max(0.001, Math.min(1, v.edad * 6))); if (Math.random() < 0.6) v.J.part.emite(v.o.position, { color: v.col, n: 1, vel: 0.4, gravedad: 0, vida: 0.5, tam: 0.35 }); };
const datos = (col) => (J) => ({ dir: Math.random() < 0.5 ? -1 : 1, J, col });
// La regla propia de este juego: cada estrella tocada enciende un punto de una constelación, al fondo del cielo. Fallar
// un toque o tocar un cometa la apaga y hay que empezarla otra vez; completarla da premio y sale la siguiente.
const CONSTELACION = { bono: 80, z: -18, punto: { apagado: 0.1, encendido: 0.3 }, grosor: 0.07, pausa: 1.4, color: '#fff6bf', linea: '#bfe6ff' };
const FIGURAS = [
  { nombre: 'la Corona', puntos: [[-5, 9.6], [-3, 12.6], [-1, 10.2], [1, 12.6], [3, 10.2], [5, 12.6]] },
  { nombre: 'la Casita', puntos: [[-3, 9.4], [-3, 11.8], [0, 13.6], [3, 11.8], [3, 9.4], [-0.6, 9.4]] },
  { nombre: 'la Serpiente', puntos: [[-5.4, 12.8], [-3, 10.6], [-0.8, 12.4], [1.4, 10.2], [3.6, 12], [5.4, 9.8]] },
];
const _chispa = new THREE.Vector3();

/** La constelación que se va dibujando: seis puntos y las líneas que los unen, en el orden en que se encienden. */
function constelacion(J) {
  const cuantos = FIGURAS[0].puntos.length;
  const puntos = Array.from({ length: cuantos }, () => malla('esfera', brillante(CONSTELACION.color, 2.4), [0, 0, CONSTELACION.z], 1, false));
  const lineas = Array.from({ length: cuantos - 1 }, () => malla('caja', brillante(CONSTELACION.linea, 1.3), [0, 0, CONSTELACION.z], 1, false));
  for (const pieza of [...puntos, ...lineas]) J.escena.add(pieza);
  let cual = 0, van = 0, pausa = 0;

  const pinta = () => J.hud.extra('Constelación: ' + van + ' de ' + cuantos);
  /** Coloca la figura que toca y deja a la vista lo que ya se encendió de ella. */
  function dibuja() {
    const figura = FIGURAS[cual].puntos;
    puntos.forEach((punto, i) => {
      punto.position.set(figura[i][0], figura[i][1], CONSTELACION.z);
      punto.scale.setScalar(i < van ? CONSTELACION.punto.encendido : CONSTELACION.punto.apagado);
    });
    lineas.forEach((linea, i) => {
      const [x1, y1] = figura[i], [x2, y2] = figura[i + 1];
      linea.visible = i + 1 < van;
      linea.position.set((x1 + x2) / 2, (y1 + y2) / 2, CONSTELACION.z);
      linea.rotation.z = Math.atan2(y2 - y1, x2 - x1);
      linea.scale.set(Math.hypot(x2 - x1, y2 - y1), CONSTELACION.grosor, CONSTELACION.grosor);
    });
  }
  dibuja();
  return {
    pinta,
    /** Una estrella tocada enciende el punto que sigue. La última completa la figura y da el premio. */
    enciende() {
      if (pausa > 0) return;
      van++;
      const [x, y] = FIGURAS[cual].puntos[van - 1];
      J.part.emite(_chispa.set(x, y, CONSTELACION.z), { color: [CONSTELACION.color, '#ffffff'], n: 10, vel: 2.5, forma: 'estrella' });
      if (van === cuantos) {
        J.sumar(CONSTELACION.bono);
        J.son.fx('racha');
        J.hud.aviso('¡Constelación de ' + FIGURAS[cual].nombre + '!', 'oro');
        pausa = CONSTELACION.pausa;
        J.anotaRegla('constelacion');
      }
      dibuja();
      pinta();
    },
    apaga() {
      if (pausa > 0 || van === 0) return;
      van = 0;
      dibuja();
      pinta();
    },
    /** Tras completar una figura se queda un momento a la vista y luego sale la siguiente, apagada. */
    avanza(dt) {
      if (pausa <= 0) return;
      pausa -= dt;
      if (pausa > 0) return;
      cual = (cual + 1) % FIGURAS.length;
      van = 0;
      dibuja();
      pinta();
    },
  };
}
export function iniciar(J) {
  const enElCielo = constelacion(J);
  const juego = blancos(J, {
    alAcertar: () => enElCielo.enciende(),
    alFallar: () => enElCielo.apaga(),
    update: (J, dt) => enElCielo.avanza(dt),
    materialDelSuelo: arenaConViento(ARENA_DE_NOCHE).material, camara: [0, 2.5, 11], mira: [0, 4, 0], posMascota: [0, 0, 5], sep: 0.8, vida: 2.2, tolerancia: 1.2, probMalo: 0.16, sonido: 'brillo', suelo: true,
    lugares: () => [0, azar(3.5, 8), azar(-3, 0)],
    ambiente: { cielo: CIELO, cieloVivo: cieloEstrellado(CIELO, { cuantas: 0.6, fugaces: false }), niebla: '#1a1638', cerca: 20, lejos: 60, luzCielo: 0x9090ff, luzSuelo: 0x403060, hemi: 0.8, solFuerza: 0.5 },
    buenos: [ { crear: estrella('#fff6bf'), anima, datos: datos('#fff6bf'), alturaClic: 0 }, { crear: estrella('#bfe6ff'), anima, datos: datos('#bfe6ff'), alturaClic: 0 } ],
    malos: [ { crear: () => { const g = new THREE.Group(); g.add(malla('esfera', brillante('#ff5c5c', 2.2), [0, 0, 0], 0.32, false)); return g; }, anima, datos: datos('#ff5c5c'), alturaClic: 0, alTocar: (J) => J.sumar(-25) } ],
    especial: { crear: estrella('#ffd23f', 0.55), anima, datos: datos('#ffd23f'), pts: 45 },
    extraEscena: (J) => {
      for (let i = 0; i < 6; i++) { const d = malla('esfera', toon('#5a4a7a'), [azar(-20, 20), -1.5, azar(-20, -6)], [azar(4, 7), 2.2, azar(3, 5)], false); J.escena.add(d); }
      for (let i = 0; i < 5; i++) { const a = arbol('palmera', '#2f5a4a', '#5a3d2b', azar(1.2, 1.8)); a.position.set(elige([-1, 1]) * azar(5, 10), 0, azar(-6, 2)); J.escena.add(a); }
    },
  });
  return { ...juego, empieza() { enElCielo.pinta(); } };
}
