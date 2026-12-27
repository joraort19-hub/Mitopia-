// Ciudad Coralina · Coro de caracolas
import { ambiente, suelo, malla, fundidas, toon, azar, elige, texPatron } from '../kit.js';
import { THREE } from '../nucleo.js';
import { bajoElMar, cieloBajoElAgua } from '../firmas/coralina.js';

const _punto = new THREE.Vector3();
const BURBUJA = { color: '#ffffff', n: 1, vel: 0.6, sube: 1, gravedad: -1.5, vida: 2, tam: 0.14 };
const CIELO = ['#0a6b9c', '#2fb3d9', '#9ff0ff'];
// Talento Memoria, por grado: [sin talento, activo, mejorado].
const CALMA_DE_LA_MELODIA = [1, 1.3, 1.3];  // cuánto más despacio suena la melodía
const PISTAS = [0, 3, 6];                   // veces que la caracola que sigue brilla si el jugador duda
const DUDA_ANTES_DE_LA_PISTA = 2.5;         // segundos sin tocar nada en su turno
const BRILLO_DE_LA_PISTA = 0.55;
const NOTAS_AL_EMPEZAR_BREVE = 4;            // partida breve: la primera melodía ya viene así de larga
const MELODIA = { notas: 1 };                // cuántas notas trae la primera melodía; un nivel de Aventura puede pedir más
export const meta = { titulo: 'Coro de caracolas', ayuda: 'Las caracolas cantan una melodía: escucha, mira cuáles brillan y repítela en el mismo orden.', tiempo: 120, vidas: 3, factor: 9, tope: 30000 };
export function iniciar(J) {
  const m = J.m, e = J.escena;
  ambiente(m, { cielo: CIELO, cieloVivo: cieloBajoElAgua(CIELO), niebla: '#3fb8d9', cerca: 12, lejos: 50, luzCielo: 0xc8f6ff, luzSuelo: 0x2a6f8f, sol: 0xc8f6ff, hemi: 1.8 });
  const arena = texPatron('#f0d9a8', ['#e6c98f', '#ffffff', '#ffb3c1'], 256, 70, 6);
  suelo(m, '#f0d9a8', { map: arena, material: bajoElMar(J, { arena }).material });
  m.camara.position.set(0, 6.5, 8.5); m.camara.lookAt(0, 0.6, 0);
  const COL = ['#ff8fc5', '#ffd23f', '#7ee08a', '#b197fc'], NOT = [392, 494, 587, 698];
  const POS = [[-3, 0, 0.6], [-1, 0, -1.2], [1, 0, -1.2], [3, 0, 0.6]];
  // Conchas de abanico, de pie y mirando a la cámara: nueve costillas que salen de la bisagra. Las cuatro tienen
  // la misma figura, fundida en una sola geometría, y cada una su material, que se enciende cuando canta.
  const figuraDeConcha = (() => {
    const piezas = [];
    for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.3; const costilla = malla('cap', null, [Math.sin(a) * 0.55, Math.cos(a) * 0.55, 0], [0.26, 0.9, 0.16]); costilla.rotation.z = -a; piezas.push(costilla); }
    piezas.push(malla('esfera', null, [0, 0.62, -0.06], [1.05, 0.95, 0.12]), malla('caja', null, [0, 0.02, 0], [0.42, 0.22, 0.16]));
    return fundidas(piezas);
  })();
  const conchas = POS.map((p, i) => {
    const g = new THREE.Group(); const mat = toon(COL[i], { emisivo: COL[i], intensidad: 0.1, unico: true });
    const abanico = new THREE.Mesh(figuraDeConcha, mat); abanico.position.y = 0.2; abanico.rotation.x = -0.35; abanico.castShadow = abanico.receiveShadow = true; g.add(abanico);
    abanico.add(malla('esfera', toon('#fff7ee'), [0, 0.1, 0.12], [0.12, 0.1, 0.06], false));
    g.add(malla('cil', toon('#f6e7c8'), [0, 0.05, 0], [1, 0.1, 1]));
    g.position.set(...p); e.add(g); return { g, mat, luz: 0 };
  });
  for (let i = 0; i < 12; i++) { const c = new THREE.Group(); const col = elige(['#ff7a8a', '#ffb347', '#b197fc', '#ff8fc5', '#4fd1c5']); for (let k = 0; k < 4; k++) { const b = malla('cap', toon(col), [azar(-0.4, 0.4), azar(0.6, 1.4), azar(-0.4, 0.4)], [0.25, azar(1, 2), 0.25]); b.rotation.set(azar(-0.5, 0.5), 0, azar(-0.5, 0.5)); c.add(b); } c.position.set(elige([-1, 1]) * azar(5, 10), 0, azar(-10, 1)); e.add(c); }
  const yo = J.criatura(J.texPet, 1.6); yo.g.position.set(0, 0, 2.6);
  const sec = [], primeraMelodia = J.breve ? NOTAS_AL_EMPEZAR_BREVE : J.ajusta(MELODIA).notas;
  let paso = 0, turno = false, ronda = 0;
  const memoria = J.talento.de('memoria');
  let pistas = PISTAS[memoria], duda = 0;
  const ilumina = (i, d = 0.35) => { conchas[i].luz = 1; J.son.nota(NOT[i], 0, d, 'sine', 0.16); J.son.nota(NOT[i] * 2, 0, d, 'triangle', 0.04); J.part.emite(_punto.copy(conchas[i].g.position).setY(1.6), { color: [COL[i], '#ffffff'], n: 8, vel: 2.5, sube: 1, forma: 'estrella' }); };
  async function toca() {
    turno = false; J.hud.ayuda('Escucha…'); await J.espera(0.7);
    for (const i of sec) { if (!J.jugando) return; ilumina(i, 0.4); await J.espera(Math.max(0.26, 0.56 - ronda * 0.018) * CALMA_DE_LA_MELODIA[memoria]); }
    paso = 0; turno = true; duda = 0; J.hud.ayuda('¡Tu turno!');
  }
  const otraNota = () => sec.push(J.sorteo.entero(conchas.length));
  function nuevaRonda() { ronda++; otraNota(); J.hud.extra('<i>♫</i> Ronda ' + ronda); toca(); }
  async function elige_(i) {
    if (!turno || !J.jugando) return; duda = 0; ilumina(i);
    if (i === sec[paso]) { paso++; J.sumar(10); if (paso === sec.length) { turno = false; J.acierto(); J.sumar(25 * ronda, _punto.copy(conchas[i].g.position).setY(2)); J.son.fx('gana'); yo.apretar(1); await J.espera(0.8); nuevaRonda(); } }
    else { turno = false; J.son.fx('mal'); J.golpe(_punto.copy(conchas[i].g.position).setY(1)); if (J.jugando) { J.hud.aviso('Otra vez la misma melodía', 'mal'); await J.espera(0.9); toca(); } }
  }
  J.bot = () => (turno ? { p: conchas[sec[paso]].g.position.clone().setY(0.7) } : null);
  const TEC = { izq: 0, arriba: 1, der: 3, abajo: 2 };
  J.ent.on((ev) => {
    if (ev.tipo === 'tecla' && ev.k in TEC) elige_(TEC[ev.k]);
    if (ev.tipo === 'toque') { const rayo = m.rayo(ev.nx, ev.ny).ray; let mejor = -1, md = 1.4; conchas.forEach((c, i) => { const d = rayo.distanceToPoint(_punto.copy(c.g.position).setY(0.7)); if (d < md) { md = d; mejor = i; } }); if (mejor >= 0) elige_(mejor); }
  });
  return {
    empieza() {
      while (sec.length < primeraMelodia - 1) otraNota();
      nuevaRonda();
    },
    update(dt, t) {
      if (pistas > 0 && turno && J.jugando) { // talento Memoria: si duda, la caracola que sigue brilla un poco, sin sonar
        duda += dt;
        if (duda > DUDA_ANTES_DE_LA_PISTA) { pistas--; duda = -Infinity; conchas[sec[paso]].luz = BRILLO_DE_LA_PISTA; }
      }
      for (let i = 0; i < conchas.length; i++) { const c = conchas[i]; c.luz = Math.max(0, c.luz - dt * 3); c.mat.emissiveIntensity = 0.1 + c.luz * 1.8; c.g.scale.setScalar(1 + c.luz * 0.12); c.g.rotation.y = Math.sin(t + i) * 0.1; }
      if (Math.random() < dt * 6) J.part.emite(_punto.set(azar(-6, 6), 0.2, azar(-6, 2)), BURBUJA);
    },
  };
}
