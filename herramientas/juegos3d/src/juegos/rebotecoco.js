// Isla del Gran Árbol · Pelota de la aldea
import { ambiente, suelo, malla, toon, arbol, hongo, nube, estrellaGema, azar, elige, limita, suaviza } from '../kit.js';
import { THREE } from '../nucleo.js';
import { retira } from '../motor/recursos.js';
import { follaje, hojasQueCaen, pradera } from '../firmas/granarbol.js';

const _bajoLaPelota = new THREE.Vector3();
// Talento Zancada, por grado: [sin talento, activo, mejorado]: qué tan rápido llega la criatura a donde se le pide.
const PRONTITUD = { alDedo: [14, 22, 28], conTeclas: [13, 18, 22] };
// Un nivel de Aventura (J.nivel) no deja nada al azar: la pelota sale y bota siempre igual, las estrellas aparecen
// donde el nivel dice ({ estrellas: [[x, y], …], segundaPelota: segundos }) y cada estrella tocada es un paso de su meta.
const DE_NIVEL = { saque: { x: 1.5, empuje: -0.8 }, bote: 10.2, estrellaCada: 3 };
export const meta = { titulo: 'Pelota de la aldea', ayuda: 'Que la pelota no toque el pasto: muévete debajo para rebotarla con la cabeza. Si la pelota toca una estrella, ¡puntos extra!', tiempo: 60, vidas: 3, factor: 12, tope: 30000, musica: [[0, 4, 7, 12, 9, 7, 4, 2], 330, 118] };
export function iniciar(J) {
  const m = J.m, e = J.escena, ANCHO = 6.5, nivel = J.nivel;
  const lugaresDeEstrella = nivel ? nivel.estrellas || [] : null;   // null: donde caiga; una lista vacía: el nivel no tiene estrellas
  ambiente(m, { cielo: ['#7ec8ff', '#d6f0ff', '#fff6d6'], niebla: '#e6f6ff', cerca: 20, lejos: 70 });
  suelo(m, '#9ee39b');
  // El pasto deja libre la franja donde corre la criatura, para que se le vean las patas.
  pradera(J, { matas: 3500, x: [-18, 18], z: [-26, 5], libre: (x, z) => z > -0.8 && z < 2.2 });
  const caen = hojasQueCaen(J, { z: [-12, -2] });
  for (let i = 0; i < 12; i++) { const a = elige([() => arbol('bola', follaje(elige(['#5cc98a', '#7fd17f', '#ff8fc5'])), '#8a5a3c', azar(1.2, 2)), () => hongo(elige(['#ff6fa5', '#ffb347']), azar(1, 1.8))])(); a.position.set(azar(-14, 14), 0, azar(-16, -5)); e.add(a); }
  for (let i = 0; i < 5; i++) { const n = nube(azar(1.5, 2.5)); n.position.set(azar(-16, 16), azar(10, 14), azar(-20, -10)); e.add(n); }
  m.camara.position.set(0, 4.5, 12); m.camara.lookAt(0, 4, 0);
  const yo = J.criatura(J.texPet, 1.7); yo.mirarCamara = false;
  const pelotas = [], estrellas = [];
  const nuevaPelota = () => { const b = new THREE.Group(); const s = malla('esfera', toon('#ffffff'), [0, 0, 0], 0.42); b.add(s); for (let i = 0; i < 3; i++) { const r = malla('toro', toon(['#ff6fa5', '#4dabf7', '#ffd23f'][i]), [0, 0, 0], [0.42, 0.42, 0.42]); r.rotation.set(i, i * 1.3, 0); r.scale.setScalar(0.43); b.add(r); } b.position.set(nivel ? DE_NIVEL.saque.x : azar(-3, 3), 8, 0); e.add(b); pelotas.push({ o: b, v: new THREE.Vector2(nivel ? DE_NIVEL.saque.empuje : azar(-1.5, 1.5), 0) }); };
  /** ¿Entra una pelota más? En un nivel, a la hora que el nivel diga; si no, al azar pasados 20 segundos. */
  const tocaOtraPelota = (dt) => (nivel ? nivel.segundaPelota != null && t0 > nivel.segundaPelota : t0 > 20 && Math.random() < dt * 0.15);
  let x = 0, meta = 0, t0 = 0, rebotes = 0, estProx = 3, estrellasPuestas = 0;
  const zancada = J.talento.de('zancada');
  J.ent.on((ev) => { if (ev.tipo === 'toque' && J.jugando) meta = ev.nx * ANCHO * 1.1; });
  J.ayuda('Mueve a tu criatura con el dedo o las flechas');
  J.bot = () => pelotas[0] && { p: _bajoLaPelota.set(pelotas[0].o.position.x, 1.2, 0) };   // para las pruebas: ponerse debajo
  return {
    empieza() { nuevaPelota(); },
    update(dt, t) {
      caen(dt);
      if (J.jugando) t0 += dt;
      const k = J.ent.k; if (k.izq) meta -= PRONTITUD.conTeclas[zancada] * dt; if (k.der) meta += PRONTITUD.conTeclas[zancada] * dt; if (J.ent.puntero.abajo) meta = J.ent.puntero.nx * ANCHO * 1.1;
      meta = limita(meta, -ANCHO, ANCHO); const xa = x; x = suaviza(x, meta, PRONTITUD.alDedo[zancada], dt); yo.g.position.x = x; yo.ritmo = Math.min(1, Math.abs(x - xa) / dt / 8);
      if (J.jugando && pelotas.length < 2 && tocaOtraPelota(dt)) nuevaPelota();
      const G = 9 + Math.min(5, t0 / 12);
      for (let i = pelotas.length - 1; i >= 0; i--) {
        const p = pelotas[i]; p.v.y -= G * dt; p.o.position.x += p.v.x * dt; p.o.position.y += p.v.y * dt; p.o.rotation.z -= p.v.x * dt * 2;
        if (Math.abs(p.o.position.x) > ANCHO + 0.5) { p.v.x *= -1; p.o.position.x = Math.sign(p.o.position.x) * (ANCHO + 0.5); }
        const dx = p.o.position.x - x;
        if (p.v.y < 0 && p.o.position.y < 2.0 && p.o.position.y > 1.1 && Math.abs(dx) < 1.0 && J.jugando) {
          p.v.y = (nivel ? DE_NIVEL.bote : azar(9.5, 11)) + Math.min(2, t0 / 20); p.v.x = dx * 4 + (nivel ? 0 : azar(-0.6, 0.6)); rebotes++; J.son.fx('salto'); yo.apretar(1);
          J.part.emite(p.o.position, { color: ['#ffffff', '#ffd23f'], n: 8, vel: 3, forma: 'estrella' });
          if (rebotes % 10 === 0) J.hud.aviso(rebotes + ' rebotes', 'oro');
          J.sumar(10 + Math.min(10, rebotes)); J.acierto();   // el acierto al final: si con él se logra la meta, la partida termina ahí
        }
        for (let k2 = estrellas.length - 1; k2 >= 0; k2--) { const s = estrellas[k2]; if (s.position.distanceTo(p.o.position) < 0.9) { estrellas.splice(k2, 1); J.sumar(30, s.position); J.son.fx('brillo'); J.part.emite(s.position, { color: ['#ffd23f', '#fff'], n: 16, vel: 4, forma: 'estrella' }); retira(s); J.paso(); } }
        if (p.o.position.y < 0.4) { pelotas.splice(i, 1); rebotes = 0; J.golpe(p.o.position); retira(p.o); if (J.jugando && !pelotas.length) J.luego(0.7, () => { if (J.jugando) nuevaPelota(); }); }
      }
      if (J.jugando) { estProx -= dt; if (estProx <= 0 && estrellas.length < 3 && (!lugaresDeEstrella || lugaresDeEstrella.length)) { const s = estrellaGema('#ffd23f', 0.4); const [sx, sy] = lugaresDeEstrella ? lugaresDeEstrella[estrellasPuestas++ % lugaresDeEstrella.length] : [azar(-ANCHO, ANCHO), azar(3.5, 7)]; s.position.set(sx, sy, 0); e.add(s); estrellas.push(s); estProx = nivel ? DE_NIVEL.estrellaCada : azar(2.5, 4.5); } }
      for (const s of estrellas) s.rotation.y += dt * 2;
    },
  };
}
