// Mitopía · molde de atrapar: lo bueno que cae del cielo se junta y lo malo se esquiva.
import { ambiente, suelo, azar, elige, suaviza, limita } from '../kit.js';
import { retira } from '../motor/recursos.js';

const MEDIO_ANCHO = 7;             // el campo va de −7 a 7
const ALTURA_DE_SALIDA = 12;
const PROBABILIDAD_DE_ESPECIAL = 0.08;
const MALOS = { alInicio: 0.18, tope: 0.42 };          // proporción de cosas malas; sube con el tiempo
const CADA = { alInicio: 0.9, minimo: 0.32 };          // segundos entre una cosa y la siguiente
const CAIDA_INICIAL = 3.2;                             // unidades por segundo
const PUNTOS_BASE = 10;
const BONO_MAXIMO_DE_RACHA = 10;
const CALENTAMIENTO_QUE_SE_SALTA = 18;                  // segundos: una partida breve empieza como si ya llevara ese rato
const CADENCIA_CON_LLUVIA = 0.55;                       // con lluvia de cosas buenas, caen casi al doble de seguido

// Lo que cambia cada talento, por grado: [sin talento, activo, mejorado] (ver talentos.js).
const RADIO_DE_ATRAPE = [1.15, 1.5, 1.8];      // suerte: atrapa desde más lejos
const IMAN = { alcance: [0, 3, 4.5], altura: 6, rapidez: 2.4 }; // suerte: lo bueno que cae cerca se le acerca
const PRONTITUD = { alDedo: [12, 20, 26], conTeclas: [12, 18, 22] }; // zancada: qué tan rápido llega a donde se le pide

/**
 * @param {object} J la partida
 * @param {object} cfg
 *   ambiente, colorSuelo, materialDelSuelo (uno propio: un suelo con firma), extraEscena(J): el lugar
 *   buenos: [{ crear(J), pts, color }], especial: { crear(J), pts }, malos: [{ crear(J), color }], maxMalos
 *   alAtrapar(J, cosa, mesa), alCaer(J, cosa, mesa): lo propio del juego al atrapar algo bueno o al tocar algo el suelo
 *   peligroEn(x): ¿es mal lugar para pararse? Lo consulta el jugador automático de las pruebas
 *   update(J, dt, t, mesa): efectos propios del juego en cada cuadro
 *
 * `mesa` es lo que un juego puede leer y cambiar del molde, para su regla propia:
 *   x: dónde está la criatura · lluvia: segundos que quedan de «solo cae lo bueno, y más seguido»
 *   valePor: por cuánto se multiplican los puntos de lo que se atrapa
 */
export function atrapar(J, cfg) {
  const m = J.m, escena = J.escena;
  ambiente(m, cfg.ambiente || {});
  suelo(m, cfg.colorSuelo || '#9ee39b', { material: cfg.materialDelSuelo });
  if (cfg.extraEscena) cfg.extraEscena(J);
  m.camara.position.set(0, 4.2, 11);
  m.camara.lookAt(0, 3.2, 0);

  const yo = J.criatura(J.texPet, 1.7);
  yo.mirarCamara = false;
  let x = 0, meta = 0, faltaParaSoltar = 0.6, jugado = J.breve ? CALENTAMIENTO_QUE_SE_SALTA : 0;
  const cayendo = []; // { o, def, malo, rapidez, giro }
  const suerte = J.talento.de('suerte'), zancada = J.talento.de('zancada');
  const radioDeAtrape = RADIO_DE_ATRAPE[suerte], alcanceDelIman = IMAN.alcance[suerte];
  const mesa = { x: 0, lluvia: 0, valePor: 1 };
  const enPeligro = cfg.peligroEn || (() => false);

  J.ent.on((evento) => { if (evento.tipo === 'toque' && J.jugando) meta = evento.nx * MEDIO_ANCHO; });
  J.ayuda('Mueve a tu criatura con el dedo, el ratón o las flechas');
  // Para las pruebas: tocar la pantalla justo debajo de lo bueno que esté más cerca del suelo.
  J.bot = () => {
    let buena = null;
    for (const cosa of cayendo) if (!cosa.malo && !enPeligro(cosa.o.position.x) && (!buena || cosa.o.position.y < buena.o.position.y)) buena = cosa;
    return buena && { x: ((buena.o.position.x / MEDIO_ANCHO + 1) / 2) * m.ancho, y: m.alto / 2 };
  };

  function suelta() {
    const proporcionDeMalos = Math.min(cfg.maxMalos ?? MALOS.tope, MALOS.alInicio + jugado / 160);
    const malo = mesa.lluvia <= 0 && Math.random() < proporcionDeMalos;
    const sale = malo ? elige(cfg.malos) : (cfg.especial && Math.random() < PROBABILIDAD_DE_ESPECIAL ? cfg.especial : elige(cfg.buenos));
    const o = sale.crear(J);
    o.position.set(azar(-MEDIO_ANCHO, MEDIO_ANCHO), ALTURA_DE_SALIDA, azar(-0.3, 0.3));
    escena.add(o);
    cayendo.push({ o, def: sale, malo, rapidez: CAIDA_INICIAL + jugado / 22 + azar(0, 1.2), giro: azar(-2, 2) });
  }

  function atrapa(cosa) {
    const posicion = cosa.o.position;
    if (cosa.malo) { J.golpe(posicion); return; }
    // La regla del juego va antes del acierto: si con él se logra la meta de la partida, termina ahí.
    if (cfg.alAtrapar) cfg.alAtrapar(J, cosa, mesa);
    J.acierto();
    J.sumar(((cosa.def.pts ?? PUNTOS_BASE) + Math.min(BONO_MAXIMO_DE_RACHA, J.racha)) * mesa.valePor, posicion);
    J.son.fx(cosa.def === cfg.especial ? 'brillo' : 'punto');
    yo.apretar(0.8);
    J.part.emite(posicion, { color: cosa.def.color || ['#ffd23f', '#ffffff'], n: 10, vel: 3.5, forma: 'estrella' });
    if (J.racha % 10 === 0) J.hud.aviso('¡Combo ×' + J.racha + '!', 'oro');
  }

  function tocaElSuelo(cosa) {
    if (cfg.alCaer) cfg.alCaer(J, cosa, mesa);
    if (!cosa.malo) { J.fallo(); return; } // se escapó algo bueno: se rompe la racha
    cosa.o.position.y = 0.2;
    J.part.emite(cosa.o.position, { color: cosa.def.color || ['#a99bb8'], n: 6, vel: 2 });
  }

  return {
    update(dt, t) {
      if (J.jugando) { jugado += dt; mesa.lluvia = Math.max(0, mesa.lluvia - dt); }
      const teclas = J.ent.k;
      if (teclas.izq) meta -= PRONTITUD.conTeclas[zancada] * dt;
      if (teclas.der) meta += PRONTITUD.conTeclas[zancada] * dt;
      if (J.ent.puntero.abajo) meta = J.ent.puntero.nx * MEDIO_ANCHO;
      meta = limita(meta, -MEDIO_ANCHO, MEDIO_ANCHO);
      const xAntes = x;
      x = suaviza(x, meta, PRONTITUD.alDedo[zancada], dt);
      yo.g.position.x = x;
      yo.ritmo = Math.min(1, Math.abs(x - xAntes) / dt / 8);
      if (Math.abs(x - xAntes) > 0.01) yo.mira = x < xAntes ? -1 : 1;

      if (J.jugando) {
        faltaParaSoltar -= dt;
        if (faltaParaSoltar <= 0) { suelta(); faltaParaSoltar = Math.max(CADA.minimo, CADA.alInicio - jugado / 90) * (mesa.lluvia > 0 ? CADENCIA_CON_LLUVIA : 1); }
      }
      for (let i = cayendo.length - 1; i >= 0; i--) {
        const cosa = cayendo[i], posicion = cosa.o.position;
        posicion.y -= cosa.rapidez * dt;
        cosa.o.rotation.y += cosa.giro * dt;
        cosa.o.rotation.z += cosa.giro * 0.5 * dt;
        const lejos = posicion.x - x;
        if (!cosa.malo && posicion.y < IMAN.altura && Math.abs(lejos) < alcanceDelIman) posicion.x -= Math.sign(lejos) * Math.min(Math.abs(lejos), IMAN.rapidez * dt);
        const alAlcance = J.jugando && posicion.y < 2.2 && posicion.y > 0.4 && Math.abs(posicion.x - x) < radioDeAtrape;
        if (alAlcance) atrapa(cosa);
        else if (posicion.y < -0.5) tocaElSuelo(cosa);
        else continue;
        retira(cosa.o);
        cayendo.splice(i, 1);
      }
      mesa.x = x;
      if (cfg.update) cfg.update(J, dt, t, mesa);
    },
  };
}
