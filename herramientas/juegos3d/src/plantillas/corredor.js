// Plantilla: corredor de tres carriles (correr, volar, nadar o ir en riel)
import { THREE } from '../nucleo.js';
import { ambiente, suelo, ficha, malla, toon, azar, elige, suaviza, texPatron } from '../kit.js';

export function corredor(J, cfg) {
  const m = J.m, e = J.escena;
  const CARR = [-2.4, 0, 2.4], FILAS = [0, 1.7, 3.4];
  const modo = cfg.modo || 'correr';
  const aire = modo === 'volar' || modo === 'nadar';
  ambiente(m, cfg.ambiente || {});
  const tex = cfg.texSuelo || texPatron(cfg.suelo || '#bfe6ff', cfg.motas || ['#ffffff'], 256, 60, 6);
  tex.repeat.set(20, 20);
  const piso = suelo(m, '#ffffff', { map: tex, y: cfg.pisoY ?? 0 });
  // pista
  const texPista = cfg.texPista || texPatron(cfg.pista || '#ffffff', cfg.pistaMotas || ['#ffe3f1'], 128, 20, 5);
  texPista.repeat.set(1, 40);
  const pista = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 200), new THREE.MeshToonMaterial({ color: '#ffffff', map: texPista }));
  pista.rotation.x = -Math.PI / 2; pista.position.set(0, (cfg.pisoY ?? 0) + 0.01, -80); pista.receiveShadow = true;
  if (cfg.pistaVisible !== false) e.add(pista);
  if (cfg.extraEscena) cfg.extraEscena(J);

  const yo = J.criatura(J.texPet, cfg.altoPet || 1.5);
  yo.mirarCamara = true;
  let carril = 1, fila = aire ? 1 : 0, vy = 0, y = aire ? FILAS[1] : 0, x = 0, vel = cfg.vel0 || 12, dist = 0, prox = 10, decorProx = 0;
  const objs = [];
  const salto = () => { if (aire) { fila = Math.min(2, fila + 1); J.son.fx('salto'); return; } if (y <= 0.001) { vy = cfg.fuerzaSalto || 9.5; J.son.fx('salto'); yo.apretar(1); } };
  const baja = () => { if (aire) { fila = Math.max(0, fila - 1); J.son.fx('salto'); } else if (y > 0) vy = -14; };
  const mueve = (d) => { carril = Math.max(0, Math.min(2, carril + d)); J.son.fx('tic'); };
  J.ent.on((ev) => {
    if (!J.jugando) return;
    if (ev.tipo === 'tecla') { if (ev.k === 'izq') mueve(-1); if (ev.k === 'der') mueve(1); if (ev.k === 'arriba' || ev.k === 'accion') salto(); if (ev.k === 'abajo') baja(); }
    if (ev.tipo === 'desliza') { if (ev.d === 'izq') mueve(-1); if (ev.d === 'der') mueve(1); if (ev.d === 'arriba') salto(); if (ev.d === 'abajo') baja(); }
    if (ev.tipo === 'toque') { if (ev.nx < -0.33) mueve(-1); else if (ev.nx > 0.33) mueve(1); else if (aire && ev.ny < -0.1) baja(); else salto(); }
  });
  J.hud.ayuda(aire ? 'Toca los lados para cambiar de carril · arriba y abajo para subir o bajar' : 'Toca los lados para cambiar de carril · el centro para saltar');
  setTimeout(() => J.hud.ayuda(''), 6500);

  function pon(o, c, f, tipo, extra = {}) {
    o.position.set(CARR[c], aire ? FILAS[f] : (o.position.y || 0), -95);
    e.add(o); objs.push({ o, c, f, tipo, vivo: true, ...extra });
  }
  function fila3() {
    const libres = [0, 1, 2];
    const nObs = Math.random() < Math.min(0.75, 0.35 + dist / 1500) ? (Math.random() < 0.35 ? 2 : 1) : 0;
    for (let i = 0; i < nObs; i++) {
      const c = libres.splice(Math.floor(Math.random() * libres.length), 1)[0];
      const def = elige(cfg.obstaculos);
      const o = def.crear(J);
      const f = aire ? (def.filas ? elige(def.filas) : Math.floor(Math.random() * 3)) : 0;
      if (aire && def.todaColumna) { [0, 1, 2].forEach((ff) => { const oo = ff === 0 ? o : def.crear(J); pon(oo, c, ff, 'obs', { def }); }); }
      else pon(o, c, f, 'obs', { def });
    }
    // premios en un carril libre
    if (libres.length) {
      const c = elige(libres), f = aire ? Math.floor(Math.random() * 3) : 0;
      if (cfg.aro && Math.random() < 0.3) { const a = cfg.aro(J); pon(a, c, f, 'aro'); }
      else for (let k = 0; k < 4; k++) { const p = cfg.premio ? cfg.premio(J) : ficha(0.38); if (!aire) p.position.y = 0.8 + (Math.random() < 0.2 ? 1.6 : 0); pon(p, c, f, 'premio'); p.position.z -= k * 2.2; objs[objs.length - 1].dz = -k * 2.2; }
    }
  }
  const decor = [];
  function decora() {
    for (const lado of [-1, 1]) {
      const o = cfg.decorar(J, lado);
      if (!o) continue;
      o.position.x = lado * azar(cfg.decorMin || 6, cfg.decorMax || 16); o.position.z = -110 + azar(-4, 4);
      if (cfg.decorY != null) o.position.y = cfg.decorY;
      o.rotation.y = azar(0, 6.28); e.add(o); decor.push(o);
    }
  }
  // decorado inicial
  for (let z = -110; z < 10; z += 5) { decora(); decor.slice(-2).forEach((o) => (o.position.z = z + azar(-2, 2))); }

  return {
    update(dt, t) {
      const v = J.jugando ? vel : (J.terminado ? 0 : 4);
      if (J.jugando) { vel = Math.min(cfg.velMax || 26, vel + (cfg.acel || 0.22) * dt); dist += v * dt; J.sumar(v * dt * (cfg.ptsDist ?? 0.5)); }
      tex.offset.y += v * dt / 10; texPista.offset.y += v * dt / 5;
      // jugador
      x = suaviza(x, CARR[carril], 14, dt);
      if (aire) y = suaviza(y, FILAS[fila], 10, dt); else { vy -= 26 * dt; y = Math.max(0, y + vy * dt); if (y === 0) vy = 0; }
      yo.g.position.set(x, 0, 0); yo.alturaY = y + (aire ? Math.sin(t * 3) * 0.12 : 0);
      yo.pivote.rotation.z = (CARR[carril] - x) * 0.12;
      yo.cuerpo.material.opacity = J.invencible > 0 ? (Math.sin(t * 40) > 0 ? 0.35 : 1) : 1; yo.cuerpo.material.transparent = true;
      m.camara.position.set(x * 0.45, (aire ? 3.6 : 3.4) + y * 0.25, 7.2);
      m.camara.lookAt(x * 0.5, 1.2 + y * 0.3, -8);
      if (m.sol) { m.sol.position.set(x + 8, 18, 10); m.sol.target.position.set(x, 0, -6); }
      // generar
      if (J.jugando) { prox -= v * dt; if (prox <= 0) { fila3(); prox = Math.max(cfg.sepMin || 8, (cfg.sep || 14) - dist / 300); } }
      decorProx -= v * dt; if (decorProx <= 0) { decora(); decorProx = cfg.decorSep || 5; }
      for (let i = decor.length - 1; i >= 0; i--) { const o = decor[i]; o.position.z += v * dt; if (o.position.z > 12) { e.remove(o); decor.splice(i, 1); } }
      // objetos
      for (let i = objs.length - 1; i >= 0; i--) {
        const ob = objs[i], o = ob.o; o.position.z += v * dt;
        if (ob.tipo === 'premio') { o.rotation.y += dt * 4; }
        if (ob.def && ob.def.anima) ob.def.anima(o, t, dt);
        if (ob.tipo === 'aro') o.rotation.z += dt;
        if (o.position.z > 10) { e.remove(o); objs.splice(i, 1); continue; }
        if (!ob.vivo || !J.jugando) continue;
        const dz = Math.abs(o.position.z), mismoCarril = Math.abs(o.position.x - x) < 1.05;
        if (dz < (ob.tipo === 'obs' ? (ob.def.largo || 0.9) : 0.9) && mismoCarril) {
          const alturaOk = aire ? Math.abs(o.position.y - y) < 1.0 : (ob.tipo === 'obs' ? (ob.def.salta !== false && y > (ob.def.alto ?? 0.9)) === false : Math.abs((o.position.y - 0.8) - y) < 1.3);
          if (!alturaOk) continue;
          if (ob.tipo === 'obs') { if (J.golpe(o.position.clone().setY(y + 0.8))) { ob.vivo = false; o.visible = cfg.obsQueda ? true : false; } }
          else if (ob.tipo === 'premio') { ob.vivo = false; e.remove(o); J.sumar(cfg.ptsPremio || 10); J.son.fx('punto'); J.part.emite(o.position, { color: cfg.colorBrillo || ['#ffd23f', '#fff6bf'], n: 8, vel: 3, forma: 'estrella' }); }
          else if (ob.tipo === 'aro') { ob.vivo = false; J.sumar(30, o.position); J.son.fx('brillo'); J.part.emite(o.position, { color: ['#ff6fa5', '#b197fc', '#fff'], n: 24, vel: 5, forma: 'estrella' }); }
        }
      }
      if (cfg.update) cfg.update(J, dt, t, { x, y, vel: v });
    },
  };
}
