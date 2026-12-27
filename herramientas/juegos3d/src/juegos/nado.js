// Ciudad Coralina · Nado entre corales
import { corredor } from '../plantillas/corredor.js';
import { malla, toon, brillante, azar, elige } from '../kit.js';
import { THREE } from '../nucleo.js';
import { bajoElMar, cieloBajoElAgua } from '../firmas/coralina.js';
export const meta = { titulo: 'Nado entre corales', ayuda: 'Nada por el arrecife de Coralina: junta perlas y esquiva medusas y erizos. Tus burbujas de aire se gastan: pasa por los aros de burbujas para reponerlas.', tiempo: 70, vidas: 3, factor: 13, tope: 30000, musica: 'coralina' };
function medusa() { const g = new THREE.Group(); g.add(malla('esfera', toon('#ff8fc5', { emisivo: '#ff8fc5', intensidad: 0.4, transparente: true, opacidad: 0.85 }), [0, 0.2, 0], [0.55, 0.4, 0.55])); for (let i = 0; i < 5; i++) g.add(malla('cil', toon('#ffc2dd'), [Math.cos(i * 1.25) * 0.3, -0.35, Math.sin(i * 1.25) * 0.3], [0.04, 0.8, 0.04], false)); return g; }
const ARRIBA = new THREE.Vector3(0, 1, 0), _pua = new THREE.Vector3();
function erizo() { const g = new THREE.Group(); g.add(malla('esfera', toon('#5b3f8c'), [0, 0, 0], 0.45)); for (let i = 0; i < 14; i++) { const p = malla('cono', toon('#7a5cc0'), [0, 0, 0], [0.08, 0.6, 0.08], false); _pua.randomDirection(); p.quaternion.setFromUnitVectors(ARRIBA, _pua); p.position.copy(_pua).multiplyScalar(0.5); g.add(p); } return g; }
function perla() { const g = new THREE.Group(); g.add(malla('esfera', toon('#ffffff', { emisivo: '#e6f7ff', intensidad: 0.5 }), [0, 0, 0], 0.28)); return g; }
function aro() { const g = new THREE.Group(); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; g.add(malla('esfera', brillante('#9ff0ff', 1.8), [Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0], 0.13, false)); } return g; }
function coral() { const g = new THREE.Group(); const c = elige(['#ff7a8a', '#ffb347', '#b197fc', '#ff8fc5', '#4fd1c5']); for (let i = 0; i < 5; i++) { const b = malla('cap', toon(c), [azar(-0.5, 0.5), azar(0.6, 1.6), azar(-0.5, 0.5)], [0.3, azar(1, 2.4), 0.3]); b.rotation.set(azar(-0.5, 0.5), 0, azar(-0.5, 0.5)); g.add(b); } return g; }
function alga() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = malla('cap', toon('#3fae7a'), [i * 0.25, 1.5, 0], [0.15, 3, 0.15]); b.userData.alga = Math.random() * 6; g.add(b); } return g; }
const _burbuja = new THREE.Vector3();
/**
 * La regla propia del arrecife: el aire. Quien nada lleva sobre la cabeza unas burbujas que se van gastando, y un
 * aro de burbujas las repone todas. Si se acaban, cuesta una vida y vuelve a subir con unas cuantas.
 * `cadaUna` son los segundos que dura una burbuja.
 */
const AIRE = { burbujas: 5, cadaUna: 4, alQuedarSin: 3, radio: 0.15, sobreLaCabeza: 2.2, separacion: 0.36, color: '#c8f6ff' };
const AIRE_REPUESTO = { color: ['#ffffff', '#9ff0ff'], n: 14, vel: 2.5, sube: 2, gravedad: -2, vida: 0.8, tam: 0.2 };

/** Las burbujas de aire de quien nada: se gastan de derecha a izquierda y la última se encoge antes de reventar. */
function aire(J) {
  const burbujas = Array.from({ length: AIRE.burbujas }, () => {
    const burbuja = malla('esfera', brillante(AIRE.color, 1.6), [0, 0, 0], AIRE.radio, false);
    J.escena.add(burbuja);
    return burbuja;
  });
  const completo = AIRE.burbujas * AIRE.cadaUna;
  let queda = completo;    // segundos de aire
  let avisado = false;     // ya se dijo que queda una sola burbuja

  /** Se acabó el aire: cuesta una vida y se vuelve con unas cuantas burbujas. */
  function seQuedaSinAire(ruta) {
    queda = AIRE.alQuedarSin * AIRE.cadaUna;
    avisado = false;
    J.hud.aviso('¡Te faltó aire!');
    J.anotaRegla('sin aire');
    J.golpe(_burbuja.set(ruta.x, ruta.y + 1, 0));
  }

  return {
    /** Un aro de burbujas: aire completo otra vez. */
    repone(punto) {
      queda = completo;
      avisado = false;
      J.part.emite(punto, AIRE_REPUESTO);
      J.anotaRegla('aire repuesto');
    },
    avanza(dt, t, ruta) {
      if (J.jugando) {
        queda -= dt;
        if (queda <= 0) seQuedaSinAire(ruta);
        else if (queda < AIRE.cadaUna && !avisado) { avisado = true; J.son.fx('tic'); J.hud.aviso('¡Busca un aro de burbujas!'); }
      }
      const enteras = Math.floor(queda / AIRE.cadaUna), deLaUltima = queda / AIRE.cadaUna - enteras;
      burbujas.forEach((burbuja, i) => {
        burbuja.visible = i <= enteras && queda > 0;
        if (!burbuja.visible) return;
        burbuja.scale.setScalar(AIRE.radio * (i < enteras ? 1 : 0.35 + 0.65 * deLaUltima));
        burbuja.position.set(ruta.x + (i - (AIRE.burbujas - 1) / 2) * AIRE.separacion, ruta.y + AIRE.sobreLaCabeza + Math.sin(t * 3 + i) * 0.05, 0);
      });
    },
  };
}
const BURBUJA = { color: '#ffffff', n: 1, vel: 1, sube: 1, gravedad: -2, vida: 1.2, tam: 0.16 };
const CIELO = ['#0a6b9c', '#2fb3d9', '#9ff0ff'];
const FONDO = -1; // altura de la arena
/** El arrecife, como lo pide el molde de carrera. Lo comparte el duelo con el guardián de Ciudad Coralina. */
export function paisaje(J) {
  let fondo = null; // el fondo marino, con su luz que baila
  const elAire = aire(J);
  return {
    modo: 'nadar', pistaVisible: false,
    ambiente: { cielo: CIELO, cieloVivo: cieloBajoElAgua(CIELO), niebla: '#3fb8d9', cerca: 10, lejos: 70, luzCielo: 0xc8f6ff, luzSuelo: 0x2a6f8f, sol: 0xc8f6ff, hemi: 1.8 },
    suelo: '#f0d9a8', motas: ['#e6c98f', '#ffffff', '#ffb3c1'], pisoY: FONDO,
    materialDelSuelo: (arena) => (fondo = bajoElMar(J, { arena, base: FONDO })).material,
    obstaculos: [ { crear: medusa, anima: (o, t) => { o.position.y += Math.sin(t * 2 + o.id) * 0.006; } }, { crear: erizo, anima: (o, t, dt) => { o.rotation.y += dt; } } ],
    premio: perla, aro, decorar: () => (Math.random() < 0.6 ? coral() : alga()), decorY: FONDO,
    colorBrillo: ['#ffffff', '#9ff0ff'],
    alRecoger: (_, tipo, ruta, punto) => { if (tipo === 'aro') elAire.repone(punto); },
    update: (J, dt, t, s) => {
      fondo.avanza(s.vel * dt);
      elAire.avanza(dt, t, s);
      if (Math.random() < dt * 14) J.part.emite(_burbuja.set(s.x + azar(-0.3, 0.3), s.y + 0.8, 0.3), BURBUJA);
    },
  };
}

export const iniciar = (J) => corredor(J, paisaje(J));
