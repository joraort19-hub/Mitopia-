// Mitopía · arranque de un juego dentro del portal
import { Motor, espera, THREE } from './nucleo.js';
import { Particulas, Criatura, texCriatura } from './kit.js';

const JUEGOS = {
  vuelohada: () => import('./juegos/vuelohada.js'), memoplaza: () => import('./juegos/memoplaza.js'), rebotecoco: () => import('./juegos/rebotecoco.js'),
  trineo: () => import('./juegos/trineo.js'), patinaje: () => import('./juegos/patinaje.js'), juguetes: () => import('./juegos/juguetes.js'),
  lava: () => import('./juegos/lava.js'), vagoneta: () => import('./juegos/vagoneta.js'), meteoritos: () => import('./juegos/meteoritos.js'),
  nado: () => import('./juegos/nado.js'), coro: () => import('./juegos/coro.js'), rebotelago: () => import('./juegos/rebotelago.js'),
  calaveritas: () => import('./juegos/calaveritas.js'), fantasmas: () => import('./juegos/fantasmas.js'), espiritus: () => import('./juegos/espiritus.js'),
  guardianes: () => import('./juegos/guardianes.js'), ascenso: () => import('./juegos/ascenso.js'), luciernagas: () => import('./juegos/luciernagas.js'),
  petalos: () => import('./juegos/petalos.js'), ritmo: () => import('./juegos/ritmo.js'), torre: () => import('./juegos/torre.js'),
  pelota: () => import('./juegos/pelota.js'), saltos: () => import('./juegos/saltos.js'), coco: () => import('./juegos/coco.js'),
  memorama: () => import('./juegos/memorama.js'), asteroides: () => import('./juegos/asteroides.js'), dunas: () => import('./juegos/dunas.js'),
  tablero: () => import('./tablero/tablero.js'),
};

const qs = new URLSearchParams(location.search);
const id = qs.get('j') || 'trineo';
const enPortal = window.parent !== window && !qs.has('demo');
const avisa = (o) => { try { window.parent.postMessage(o, '*'); } catch (e) {} };

function esperaJugar() {
  if (!enPortal) return Promise.resolve({ tipo: 'jugar', juego: id, pet: { species: qs.get('esp') || 'pelusi', name: 'Pelusi' }, sonido: !qs.has('mudo'), musica: !qs.has('mudo') });
  return new Promise((res) => {
    addEventListener('message', function f(e) { const d = e.data || {}; if (e.source === window.parent && e.origin === location.origin && d.tipo === 'jugar') { removeEventListener('message', f); res(d); } });
    avisa({ tipo: 'listo' });
  });
}

function falla(txt) {
  const c = document.getElementById('cargando');
  c.hidden = false; c.innerHTML = '<div class="tarjeta"><b>¡Ups!</b><p>' + txt + '</p><button onclick="location.reload()">Intentar otra vez</button></div>';
  window.__mj = Object.assign(window.__mj || {}, { error: txt });
}

async function arranca() {
  const m = new Motor();
  try { await m.init(); } catch (e) { console.error(e); falla('Tu navegador no pudo encender los gráficos 3D. Prueba con Chrome, Edge, Safari o Firefox actualizados.'); avisa({ tipo: 'sin3d' }); return; }
  const [datos, mod] = await Promise.all([esperaJugar(), (JUEGOS[id] || JUEGOS.trineo)()]);
  const meta = mod.meta || {};
  m.son.on = datos.sonido !== false; m.son.musica = datos.musica !== false;
  const hudSon = document.getElementById('h-son');
  const pintaSon = () => { hudSon.textContent = m.son.on ? '♪' : '✕'; hudSon.classList.toggle('apagado', !m.son.on); };
  hudSon.onclick = () => { m.son.on = !m.son.on; if (!m.son.on) m.son.alto(); else if (J.jugando && meta.musica) m.son.tema(...meta.musica); pintaSon(); };
  pintaSon();

  const texPet = await texCriatura(datos, datos.pet && datos.pet.species);
  const J = {
    id, m, son: m.son, hud: m.hud, ent: m.ent, escena: m.escena, camara: m.camara, datos, meta, THREE,
    part: new Particulas(m), texPet, puntos: 0, vidas: meta.vidas ?? null, restante: qs.has('dur') ? +qs.get('dur') : (meta.tiempo ?? null),
    jugando: false, terminado: false, invencible: 0, extra: {},
    criatura(tex = texPet, alto = 1.6) { const c = new Criatura(m, tex, alto); m.agrega(c); return c; },
    sumar(n, pos) {
      if (!J.jugando) return; J.puntos = Math.max(0, J.puntos + n); m.hud.puntos(J.puntos);
      if (pos) { const p = m.aPantalla(pos); m.hud.flotaEn((n > 0 ? '+' : '') + n, p.x, p.y, n < 0 ? 'mal' : ''); }
    },
    golpe(pos) {
      if (!J.jugando || J.invencible > 0) return false;
      m.son.fx('golpe'); m.sacude(0.35); J.invencible = 1.2;
      if (pos) J.part.emite(pos, { color: ['#ff5c7a', '#ffd23f'], n: 18, vel: 5 });
      if (J.vidas != null) { J.vidas--; m.hud.vidas(J.vidas, meta.vidas); if (J.vidas <= 0) J.fin(); }
      return true;
    },
    fin(motivo) {
      if (J.terminado) return; J.terminado = true; J.jugando = false; m.son.alto(); m.son.fx(motivo === 'meta' ? 'gana' : 'fin');
      const pts = Math.floor(J.puntos);
      const mp = mod.premio ? mod.premio(pts, J) : Math.min(meta.tope ?? 30000, Math.round(pts * (meta.factor ?? 10) / 50) * 50);
      window.__mj.fin = { puntos: pts, mitopuntos: mp };
      setTimeout(() => {
        m.hud.centro('<div class="tarjeta fin"><b>' + (motivo === 'meta' ? '¡Lo lograste!' : '¡Fin del juego!') + '</b>' + (meta.sinPuntos ? '' : '<p class="pts">' + pts.toLocaleString('es-MX') + ' puntos</p>') + (mp > 0 ? '<p class="mp"><span class="moneda"></span> ' + (meta.premioFijo ? '' : 'hasta ') + mp.toLocaleString('es-MX') + ' Mitopuntos</p>' : '') + (enPortal ? '<p class="nota">' + (meta.notaFin || 'El premio se suma si te quedan partidas con premio hoy.') + '</p>' : '') + '<button id="otra">Jugar otra vez</button></div>');
        document.getElementById('otra').onclick = () => location.reload();
        avisa({ tipo: 'fin', juego: id, puntos: pts, mitopuntos: mp, ...(J.extraFin || {}) });
      }, 900);
    },
  };
  window.__mj = { J, estado: 'preparando', backend: m.backend, terminar: () => J.fin() };
  let logica;
  try { logica = await mod.iniciar(J); } catch (e) { console.error(e); falla('No se pudo preparar el juego.'); return; }
  m.hud.puntos(0); if (J.vidas != null) m.hud.vidas(J.vidas, meta.vidas); m.hud.tiempo(J.restante);
  m.bucle((dt, t) => {
    if (J.invencible > 0) J.invencible -= dt;
    if (J.jugando && J.restante != null) { J.restante -= dt; m.hud.tiempo(J.restante); if (J.restante <= 0) J.fin('tiempo'); }
    if (logica && logica.update) logica.update(dt, t);
  });
  document.getElementById('cargando').hidden = true;
  window.__mj.estado = 'intro';
  if (meta.sinIntro) { J.jugando = true; window.__mj.estado = 'jugando'; logica && logica.empieza && logica.empieza(); return; }
  m.hud.centro('<div class="tarjeta intro"><b>' + (meta.titulo || '') + '</b><p>' + (meta.ayuda || '') + '</p></div>');
  await espera(qs.has('rapido') ? 200 : 2300);
  await m.hud.cuenta(m.son);
  J.jugando = true; window.__mj.estado = 'jugando';
  if (meta.musica) m.son.tema(...meta.musica);
  logica && logica.empieza && logica.empieza();
}

addEventListener('error', (e) => { window.__mj = Object.assign(window.__mj || {}, { errorJs: String(e.message) }); });
arranca();
