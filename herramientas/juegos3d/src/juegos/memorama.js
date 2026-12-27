// Oasis Espejismo · Memorama del oasis
import { memoria, arboleda, caraDibujo } from '../plantillas/memoria.js';
import { arbol, malla } from '../kit.js';
import { aguaDelOasis, arenaConViento } from '../firmas/oasis.js';
export const meta = { titulo: 'Memorama del oasis', ayuda: 'Las arenas del oasis esconden tesoros por pares. Encuéntralos antes de que se acabe el tiempo. Ojo con el viento: cada tanto cambia dos cartas de lugar.', tiempo: 75, factor: 9, tope: 30000, musica: 'oasis' };
const D = {
  luna: (g) => { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(30, -20, 62, 0, 7); g.fill(); },
  palmera: (g) => { g.strokeStyle = '#a8703a'; g.lineWidth = 18; g.beginPath(); g.moveTo(0, 90); g.quadraticCurveTo(-10, 10, 10, -40); g.stroke(); g.fillStyle = '#3fae7a'; for (let i = 0; i < 6; i++) { g.save(); g.translate(10, -40); g.rotate(i * 1.05); g.beginPath(); g.ellipse(45, 0, 48, 14, 0, 0, 7); g.fill(); g.restore(); } },
  vasija: (g) => { g.fillStyle = '#d9824b'; g.beginPath(); g.ellipse(0, 20, 60, 66, 0, 0, 7); g.fill(); g.fillRect(-26, -76, 52, 40); g.fillStyle = '#3ec1c9'; g.fillRect(-60, 10, 120, 16); },
  camello: (g) => { g.fillStyle = '#e0a860'; g.beginPath(); g.ellipse(-10, 10, 70, 40, 0, 0, 7); g.fill(); g.beginPath(); g.arc(-30, -25, 26, 0, 7); g.arc(15, -25, 26, 0, 7); g.fill(); g.fillRect(50, -60, 18, 70); g.beginPath(); g.ellipse(70, -64, 26, 16, 0, 0, 7); g.fill(); g.fillRect(-60, 40, 14, 50); g.fillRect(30, 40, 14, 50); },
  escarabajo: (g) => { g.fillStyle = '#3ec1c9'; g.beginPath(); g.ellipse(0, 10, 55, 70, 0, 0, 7); g.fill(); g.fillStyle = '#2a8f96'; g.fillRect(-3, -50, 6, 120); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, -66, 26, 0, 7); g.fill(); },
  gema: (g) => { g.fillStyle = '#ff6fa5'; g.beginPath(); g.moveTo(0, -80); g.lineTo(60, -20); g.lineTo(0, 80); g.lineTo(-60, -20); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(0, -80); g.lineTo(20, -20); g.lineTo(-20, -20); g.closePath(); g.fill(); },
  sol: (g) => { g.fillStyle = '#ff9f1c'; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * 0.52); g.fillRect(-8, -95, 16, 40); g.restore(); } g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(0, 0, 55, 0, 7); g.fill(); },
  lampara: (g) => { g.fillStyle = '#c9a227'; g.beginPath(); g.ellipse(0, 20, 70, 30, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(60, 15); g.lineTo(100, -10); g.lineTo(65, 30); g.fill(); g.fillRect(-12, -20, 24, 20); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(100, -20, 12, 0, 7); g.fill(); },
};
const PALMERAS = { tamanos: [1.2, 1.8], copa: '#3fae7a', tronco: '#a8703a' };
const ARENA = { centro: [0, -0.6, 0], medidas: [30, 0.4, 30] };
const OJO_DE_AGUA = { centro: [0, -0.45, -9], medidas: [5, 0.2, 2.5] };
/** La regla propia del oasis: el viento. Cada tanto sopla y dos cartas boca abajo cambian de lugar, a la vista de todos. */
const VIENTO = { primero: 7, cada: 9 };       // segundos; un nivel de Aventura puede ajustarlos
const ARENA_AL_VIENTO = { color: ['#f3cf86', '#ffffff'], n: 14, vel: 3, sube: 1.5, vida: 0.7, tam: 0.28 };

/** El viento de la partida: `sopla(dt, mesa)` en cada cuadro. Con una carta abierta espera a que se pueda. */
function viento(J) {
  const plazos = J.ajusta(VIENTO);
  let falta = plazos.primero;
  return (dt, mesa) => {
    if (!J.jugando) return;
    falta -= dt;
    if (falta > 0) return;
    const lugares = mesa.intercambia();
    if (!lugares) return;
    falta = plazos.cada;
    J.son.ruido(0.5, 0.08, 1400);
    J.hud.aviso('¡Sopla el viento!');
    J.anotaRegla('viento');
    for (const lugar of lugares) J.part.emite(lugar, ARENA_AL_VIENTO);
  };
}

export function iniciar(J) {
  const caras = Object.values(D).map((p) => caraDibujo(p, '#fffaf0', '#ffb347'));
  const sopla = viento(J);
  return memoria(J, {
    caras, mesa: '#f3cf86', chispas: ['#ffd23f', '#ff9f1c', '#fff'],
    update: (_, dt, t, mesa) => sopla(dt, mesa),
    ambiente: { cielo: ['#57b8ff', '#ffe3b0', '#ffd08a'], niebla: '#ffe1b3', cerca: 18, lejos: 60, sol: 0xfff0c0 },
    extraEscena: (J) => {
      arboleda(J, 'palmera', PALMERAS.tamanos, (tamano) => arbol('palmera', PALMERAS.copa, PALMERAS.tronco, tamano));
      J.escena.add(malla('cil', arenaConViento().material, ARENA.centro, ARENA.medidas, false));
      J.escena.add(malla('cil', aguaDelOasis(), OJO_DE_AGUA.centro, OJO_DE_AGUA.medidas, false));
    },
  });
}
