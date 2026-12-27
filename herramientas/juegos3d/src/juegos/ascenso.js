// Isla Draco · Torre del castillo
//
// Cómo está armada la torre lo decide `J.sorteo`; un nivel de Aventura puede ajustar las reglas de `ESCALONES`.
import { ambiente, malla, toon, brillante, nube, estrellaGema, azar, elige, limita, suaviza } from '../kit.js';
import { THREE } from '../nucleo.js';
import { retira } from '../motor/recursos.js';
import { cieloDeDraco } from '../firmas/draco.js';

export const meta = { titulo: 'Torre del castillo', ayuda: 'Sube saltando por las plataformas de la torre de Isla Draco. Muévete a los lados y junta estrellas.', tiempo: 60, vidas: 3, factor: 11, tope: 30000, musica: 'draco' };

const ANCHO = 4.6;                 // medio ancho de la torre por donde se puede saltar
const GRAVEDAD = 22;
const IMPULSO = 12.2;              // rebote en cada plataforma
const COLOR_DE_PLATAFORMA = { fija: '#ff8fc5', mueve: '#7ee08a', rompe: '#ffb347' };
const PUNTOS = { porMetro: 6, estrella: 25 };
// La torre no tiene base ni punta: va con la cámara. Así de alta, ninguna pantalla le alcanza a ver el fin.
const TORRE = { radio: 3.4, alto: 120, fondo: -3.2 };
// Metros arriba o abajo de la cámara que ninguna pantalla alcanza a ver (un celular de pie ve hasta 19): ahí nacen
// y se retiran las plataformas, para que nadie las vea aparecer ni desaparecer.
const FUERA_DE_VISTA = 22;
// La torre: metros entre una plataforma y la siguiente (más hasta 0.8 de más, y crece con la altura), qué parte de las
// plataformas trae estrella, y qué parte se mueve o se rompe pasada la altura de cada una.
const ESCALONES = { paso: 1.7, estrellas: 0.25, mueven: 0.18, rompen: 0.12 };
const ALTURA_DE = { mueve: 15, rompe: 25 };
const ALCANCE_DEL_DEDO = ANCHO * 1.2; // hasta dónde lleva a la criatura un dedo puesto en la orilla de la pantalla
// Talento Alas, por grado: [sin talento, activo, mejorado].
const GRAVEDAD_AL_PLANEAR = [1, 0.8, 0.7];  // fracción de la gravedad mientras cae
const ALETEOS_DE_RESCATE = [0, 0, 1];       // veces que un aleteo lo salva de caer al vacío
const IMPULSO_DEL_ALETEO = 17;
const HOLGURA_DEL_BOT = 0.3;       // metros que el bot de las pruebas se guarda al calcular hasta dónde sube

const _punto = new THREE.Vector3();
const CIELO = ['#3a2d6b', '#9a7bd0', '#ffd6ec'];

/**
 * La torre y quien la sube. La comparte el duelo con el guardián de Isla Draco.
 * @param {object} cfg alAvanzar({ dt, t, cima, alturaDeLaVista }): en cada cuadro, con los metros subidos y la altura que
 *   se ve al centro de la pantalla. Quien lo trae pone su propio letrero en el marcador
 */
export function torre(J, { alAvanzar = null } = {}) {
  const m = J.m, escena = J.escena;
  ambiente(m, { cielo: CIELO, cieloVivo: cieloDeDraco(CIELO, { desde: 0.52 }), niebla: '#b8a0e0', cerca: 18, lejos: 60, sombras: false });
  const muro = malla('cil', toon('#a8a0c0'), [0, 0, TORRE.fondo], [TORRE.radio, TORRE.alto, TORRE.radio], false);
  escena.add(muro);
  for (let i = 0; i < 40; i++) escena.add(malla('caja', brillante('#ffd08a', 1.4), [azar(-2.5, 2.5), i * 3 + 2, -0.2], [0.4, 0.7, 0.05], false)); // ventanas
  for (let i = 0; i < 14; i++) {
    const n = nube(azar(1.4, 2.4));
    n.position.set(elige([-1, 1]) * azar(6, 12), azar(0, 120), azar(-8, -4));
    escena.add(n);
  }
  m.camara.position.set(0, 3, 11);
  m.camara.lookAt(0, 3, 0);
  const yo = J.criatura(J.texPet, 1.3);
  yo.mirarCamara = false;

  const plataformas = []; // { p, tipo, x0, fase, rota }
  const estrellas = [];
  const { sorteo } = J, reglas = J.ajusta(ESCALONES);
  function ponPlataforma(y, x = sorteo.azar(-ANCHO, ANCHO)) {
    const tipo = y > ALTURA_DE.mueve && sorteo.probable(reglas.mueven) ? 'mueve' : (y > ALTURA_DE.rompe && sorteo.probable(reglas.rompen) ? 'rompe' : 'fija');
    const p = malla('cil', toon(COLOR_DE_PLATAFORMA[tipo]), [x, y, 0], [1.1, 0.25, 0.8]);
    escena.add(p);
    plataformas.push({ p, tipo, x0: x, fase: sorteo.azar(0, 6), rota: false });
    if (sorteo.probable(reglas.estrellas)) {
      const estrella = estrellaGema('#ffd23f', 0.32);
      estrella.position.set(x, y + 1.0, 0);
      escena.add(estrella);
      estrellas.push(estrella);
    }
  }
  ponPlataforma(0, 0);
  for (let y = 2.2; y < 20; y += reglas.paso + sorteo.azar(-0.1, 0.6)) ponPlataforma(y);

  let x = 0, y = 0.3, velY = 0, meta = 0, siguienteY = 20, camaraY = 3, cima = 0, metrosVistos = -1;
  const alas = J.talento.de('alas');
  let aleteos = ALETEOS_DE_RESCATE[alas];

  /** Talento Alas: en vez de caer al vacío, un aleteo lo devuelve hacia arriba. Devuelve si lo salvó. */
  function aletea() {
    if (aleteos <= 0) return false;
    aleteos--;
    velY = IMPULSO_DEL_ALETEO;
    J.son.fx('salto');
    J.hud.aviso('¡Aleteo!', 'oro');
    J.part.emite(_punto.set(x, y + 0.5, 0), { color: [J.talento.ficha.color, '#ffffff'], n: 18, vel: 4, forma: 'estrella' });
    return true;
  }
  J.ent.on((evento) => { if (evento.tipo === 'toque' && J.jugando) meta = evento.nx * ALCANCE_DEL_DEDO; });
  J.ayuda('Mueve a tu criatura a los lados con el dedo o las flechas');

  // Para las pruebas: poner el dedo sobre la plataforma más alta que todavía alcanza a pisar.
  J.bot = () => {
    const alcanza = y + (velY > 0 ? (velY * velY) / (2 * GRAVEDAD) : 0) - HOLGURA_DEL_BOT;
    let destino = null;
    for (const plataforma of plataformas) {
      const altura = plataforma.p.position.y;
      if (plataforma.rota || altura > alcanza) continue;
      if (!destino || altura > destino.p.position.y) destino = plataforma;
    }
    return destino && { x: ((destino.p.position.x / ALCANCE_DEL_DEDO + 1) / 2) * m.ancho, y: m.alto / 2, manten: true };
  };

  /** Si al caer cruzó una plataforma, rebota en ella. */
  function rebotaSiPisa(yAntes) {
    for (const plataforma of plataformas) {
      if (plataforma.rota) continue;
      const piso = plataforma.p.position.y + 0.13;
      if (!(yAntes >= piso && y <= piso && Math.abs(plataforma.p.position.x - x) < 1.25)) continue;
      y = piso;
      velY = IMPULSO;
      J.son.nota(523 + Math.min(12, cima / 5) * 30, 0, 0.12, 'triangle', 0.08); // la nota sube con la altura
      yo.apretar(1);
      if (plataforma.tipo === 'rompe') {
        plataforma.rota = true;
        J.part.emite(plataforma.p.position, { color: '#ffb347', n: 10, vel: 3 });
        plataforma.p.visible = false;
      }
      return;
    }
  }

  /** Tras caer al vacío, reaparece en la plataforma sana más baja que se ve. */
  function reaparece() {
    let refugio = null;
    for (const plataforma of plataformas) {
      const altura = plataforma.p.position.y;
      if (plataforma.rota || altura <= camaraY - 6) continue;
      if (!refugio || altura < refugio.p.position.y) refugio = plataforma;
    }
    if (!refugio) return;
    x = meta = refugio.p.position.x;
    y = refugio.p.position.y + 0.2;
    velY = 12;
  }

  return {
    empieza() { velY = 11; },
    update(dt, t) {
      const teclas = J.ent.k;
      if (teclas.izq) meta -= 12 * dt;
      if (teclas.der) meta += 12 * dt;
      if (J.ent.puntero.abajo) meta = J.ent.puntero.nx * ALCANCE_DEL_DEDO;
      meta = limita(meta, -ANCHO - 0.5, ANCHO + 0.5);
      const xAntes = x;
      x = suaviza(x, meta, 10, dt);

      if (J.jugando) {
        velY -= GRAVEDAD * (velY < 0 ? GRAVEDAD_AL_PLANEAR[alas] : 1) * dt;
        const yAntes = y;
        y += velY * dt;
        if (velY < 0) rebotaSiPisa(yAntes);
        if (y > cima) { J.sumar((y - cima) * PUNTOS.porMetro); J.paso(y - cima); cima = y; }   // un paso es un metro
      }
      for (const plataforma of plataformas) {
        if (plataforma.tipo === 'mueve') plataforma.p.position.x = limita(plataforma.x0 + Math.sin(t * 1.4 + plataforma.fase) * 2, -ANCHO, ANCHO);
      }
      while (siguienteY < camaraY + FUERA_DE_VISTA) { ponPlataforma(siguienteY); siguienteY += reglas.paso + sorteo.azar(0, 0.8) + Math.min(0.9, siguienteY / 120); }

      _punto.set(x, y + 0.6, 0);
      for (let i = estrellas.length - 1; i >= 0; i--) {
        const estrella = estrellas[i];
        estrella.rotation.y += dt * 2;
        if (!J.jugando || estrella.position.distanceTo(_punto) >= 0.9) continue;
        J.acierto();
        J.sumar(PUNTOS.estrella, estrella.position);
        J.son.fx('brillo');
        J.part.emite(estrella.position, { color: ['#ffd23f', '#ffffff'], n: 14, vel: 3.5, forma: 'estrella' });
        retira(estrella);
        estrellas.splice(i, 1);
      }

      camaraY = Math.max(camaraY, y + 1.5);
      if (J.jugando && y < camaraY - 9 && !aletea()) { // cayó al vacío
        J.golpe(_punto.set(x, y + 1, 0));
        if (J.jugando) reaparece();
      }
      for (let i = plataformas.length - 1; i >= 0; i--) {
        if (plataformas[i].p.position.y < camaraY - FUERA_DE_VISTA) { retira(plataformas[i].p); plataformas.splice(i, 1); }
      }

      yo.g.position.set(x, y, 0.4);
      if (Math.abs(x - xAntes) > 0.01) yo.mira = x < xAntes ? -1 : 1;
      m.camara.position.set(0, camaraY + 1, 11);
      m.camara.lookAt(0, camaraY, 0);
      if (m.domo) m.domo.position.y = camaraY;
      muro.position.y = camaraY;
      if (m.sol) { m.sol.position.set(8, camaraY + 18, 10); m.sol.target.position.set(0, camaraY, 0); }
      if (alAvanzar) { alAvanzar({ dt, t, cima, alturaDeLaVista: camaraY }); return; }
      const metros = Math.floor(cima);
      if (metros !== metrosVistos) { metrosVistos = metros; J.hud.extra('<i>▲</i> ' + metros + ' m'); }
    },
  };
}

export const iniciar = (J) => torre(J);
