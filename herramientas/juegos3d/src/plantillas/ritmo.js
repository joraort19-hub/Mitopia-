// Mitopía · molde de ritmo: las notas bajan por cuatro carriles y se tocan al llegar a su círculo.
//
// Cada juego trae además su regla propia (un redoble, dulces que brincan de carril): el molde le deja preparar la
// canción, mover sus notas y decidir qué pasa con un acierto o con un toque sin nota (ver `ritmo`).
//
// La canción la decide `J.sorteo`: en un nivel de Aventura es siempre la misma. Un nivel puede ajustar `bpm` y `vel`.
import { THREE } from '../nucleo.js';
import { ambiente, malla, toon, brillante } from '../kit.js';
import { comparte, retira } from '../motor/recursos.js';

const CARRILES = [-2.4, -0.8, 0.8, 2.4];
const COLORES = ['#ff6fa5', '#ffd23f', '#7ee08a', '#4dabf7'];
const TECLA_DE_CARRIL = { izq: 0, abajo: 1, arriba: 2, der: 3 };
const PATRON = [[0], [2], [1], [3], [0, 3], [1], [2], [1, 2]]; // carriles de cada tiempo; se repite
const PRIMERA_NOTA = 2.0;         // segundos desde que empieza la partida
const VENTANA = { perfecto: 0.085, bien: 0.2, perdida: 0.22 }; // segundos de diferencia con el momento exacto
const PUNTOS = { perfecto: 30, bien: 15, bonoMaximoDeRacha: 20 };

// Lo que cambia cada talento, por grado: [sin talento, activo, mejorado] (ver talentos.js).
const MARGEN_CON_SUERTE = [1, 1.3, 1.55];  // suerte: las ventanas de «perfecto» y «bien» se ensanchan
const NOTAS_QUE_PERDONA_LA_MEMORIA = [0, 3, 6]; // memoria: notas que se escapan sin romper la racha
const Z_DE_APARICION = -42;
const Z_DE_SALIDA = 4;
const OIDO_DEL_BOT = 0.1;          // segundos alrededor del momento exacto en que el bot de las pruebas toca la nota
const GEOMETRIA_DE_ARO = comparte(new THREE.TorusGeometry(0.66, 0.06, 8, 32));

const _punto = new THREE.Vector3();

/** La canción: una lista de notas { momento, carril } que se aprieta después de los primeros 15 segundos. */
function componeCancion(duracion, tiempoPorNota, sorteo) {
  const notas = [];
  let momento = PRIMERA_NOTA;
  for (let compas = 0; momento < duracion; compas++) {
    const carriles = sorteo.probable(0.15) ? [sorteo.entero(CARRILES.length)] : PATRON[compas % PATRON.length];
    for (const carril of carriles) notas.push({ momento, carril, o: null, lista: false, perdida: false, paso: false });
    const denso = momento >= 15 ? 0.5 : 1;
    const redoble = momento > 20 && sorteo.probable(0.15) ? 0.5 : 1;
    momento += tiempoPorNota * denso * redoble;
  }
  return notas;
}

/**
 * @param {object} J la partida
 * @param {object} cfg bpm, vel (unidades por segundo), notas (cuatro frecuencias), timbre, colores, pista (color),
 *   crearNota(carril, J, nota), golpeSonido(J, carril), amigo (textura de una criatura que acompaña), ambiente, extraEscena(J),
 *   update(J, dt, t): efectos propios del juego en cada cuadro
 *   La regla propia del juego:
 *     preparaCancion(notas): antes de empezar, marca o cambia las notas ({ momento, carril, … }; el carril es donde se tocan)
 *     mueveNota(nota, falta, carriles): en cada cuadro, mueve la figura de una nota a la que le faltan `falta` segundos
 *       (ya viene puesta en su carril); `carriles` son las x de los cuatro
 *     alAcertar(J, nota): al tocar bien una nota
 *     alPasar(J, nota, amigo): al llegar el momento exacto de una nota, la toque o no quien juega
 *     alAcabar(J): al terminarse la canción, antes de cerrar la partida
 *     alTocarEnVano(J, carril, punto): un toque sin nota; si devuelve true, no rompe la racha
 *     bot(J): para las pruebas, qué carril tocar cuando no pasa ninguna nota (o null)
 */
export function ritmo(J, cfg) {
  const m = J.m, escena = J.escena;
  ambiente(m, cfg.ambiente || {});
  if (cfg.extraEscena) cfg.extraEscena(J);
  const colores = cfg.colores || COLORES, tonos = cfg.notas || [523, 587, 659, 784];
  const margen = J.talento.segun('suerte', MARGEN_CON_SUERTE);
  const ventana = { perfecto: VENTANA.perfecto * margen, bien: VENTANA.bien * margen, perdida: Math.max(VENTANA.perdida, VENTANA.bien * margen + 0.02) };
  let notasPerdonadas = J.talento.segun('memoria', NOTAS_QUE_PERDONA_LA_MEMORIA);
  const { bpm, vel: rapidez } = J.ajusta({ bpm: cfg.bpm || 112, vel: cfg.vel || 9 });
  const tiempoPorNota = 60 / bpm;
  m.camara.position.set(0, 5.2, 6.4);
  m.camara.lookAt(0, 0, -6);

  // Pista, carriles y los cuatro círculos donde se tocan las notas
  escena.add(malla('caja', toon(cfg.pista || '#ffffff'), [0, -0.1, -18], [7, 0.2, 44]));
  const circulos = CARRILES.map((x, carril) => {
    escena.add(malla('caja', toon(colores[carril], { transparente: true, opacidad: 0.25 }), [x, 0.01, -18], [1.3, 0.02, 44], false));
    const boton = malla('cil', toon(colores[carril], { emisivo: colores[carril], intensidad: 0.25, unico: true }), [x, 0.05, 0], [0.62, 0.12, 0.62]);
    const aro = malla(GEOMETRIA_DE_ARO, brillante('#ffffff', 1.4), [x, 0.14, 0], 1, false);
    aro.rotation.x = -Math.PI / 2;
    escena.add(boton, aro);
    return { boton, luz: 0 };
  });

  const yo = J.criatura(J.texPet, 1.8);
  yo.g.position.set(-5, 0, -1.5);
  let amigo = null;
  if (cfg.amigo) { amigo = J.criatura(cfg.amigo, 1.6); amigo.g.position.set(5, 0, -1.5); }

  const notas = componeCancion((J.restante || 60) - 1, tiempoPorNota, J.sorteo);
  if (cfg.preparaCancion) cfg.preparaCancion(notas);
  const creaNota = cfg.crearNota || ((carril) => malla('esfera', toon(colores[carril], { emisivo: colores[carril], intensidad: 0.3 }), [0, 0, 0], 0.42));
  let inicio = null, pendientes = notas.length, tiempos = 0;
  const reloj = () => (inicio == null ? -99 : m.tiempo - inicio);

  function cierra(nota) {
    if (nota.o) { retira(nota.o); nota.o = null; }
    if (!nota.lista) { nota.lista = true; pendientes--; }
  }

  function toca(carril) {
    if (!J.jugando || inicio == null) return;
    const ahora = reloj();
    circulos[carril].luz = 1;
    let cercana = null, diferencia = ventana.bien;
    for (const nota of notas) {
      if (nota.carril !== carril || nota.lista || nota.perdida) continue;
      const d = Math.abs(nota.momento - ahora);
      if (d < diferencia) { diferencia = d; cercana = nota; }
    }
    if (!cercana) {
      if (cfg.alTocarEnVano && cfg.alTocarEnVano(J, carril, _punto.set(CARRILES[carril], 0.5, 0))) return;
      J.fallo();
      J.son.nota(180, 0, 0.12, 'square', 0.05);
      return;
    }
    cierra(cercana);
    if (cfg.alAcertar) cfg.alAcertar(J, cercana);
    J.acierto();
    const perfecto = diferencia < ventana.perfecto;
    J.sumar((perfecto ? PUNTOS.perfecto : PUNTOS.bien) + Math.min(PUNTOS.bonoMaximoDeRacha, J.racha));
    J.son.nota(tonos[carril], 0, 0.25, cfg.timbre || 'triangle', 0.12);
    if (cfg.golpeSonido) cfg.golpeSonido(J, carril);
    J.part.emite(_punto.set(CARRILES[carril], 0.5, 0), { color: [colores[carril], '#ffffff'], n: perfecto ? 16 : 8, vel: 4, forma: 'estrella' });
    if (perfecto && J.racha % 4 === 0) J.hud.aviso('¡Perfecto!', 'oro');
    else if (J.racha % 10 === 0) J.hud.aviso('Combo ×' + J.racha, 'oro');
    yo.apretar(1);
  }

  J.ent.on((evento) => {
    if (evento.tipo === 'tecla' && evento.k in TECLA_DE_CARRIL) toca(TECLA_DE_CARRIL[evento.k]);
    else if (evento.tipo === 'toque') toca(Math.max(0, Math.min(3, Math.floor(((evento.nx + 1) / 2) * 4))));
  });
  J.ayuda('Toca cada carril cuando la nota llegue al círculo (o usa ← ↓ ↑ →)', 6);

  // Para las pruebas: tocar el carril de la nota que está pasando por su círculo; sin nota, lo que pida la regla del juego.
  const toqueEnElCarril = (carril) => ({ x: ((carril + 0.5) / CARRILES.length) * m.ancho, y: m.alto * 0.6 });
  J.bot = () => {
    const ahora = reloj();
    const nota = notas.find((candidata) => !candidata.lista && !candidata.perdida && Math.abs(candidata.momento - ahora) < OIDO_DEL_BOT);
    if (nota) return toqueEnElCarril(nota.carril);
    const carril = cfg.bot ? cfg.bot(J) : null;
    return carril == null ? null : toqueEnElCarril(carril);
  };

  return {
    empieza() { inicio = m.tiempo; },
    update(dt, t) {
      const ahora = reloj();
      for (const nota of notas) {
        if (!nota.paso && ahora >= nota.momento && J.jugando) { nota.paso = true; if (cfg.alPasar) cfg.alPasar(J, nota, amigo); }
        if (nota.lista) continue;
        const z = -(nota.momento - ahora) * rapidez;
        if (z < Z_DE_APARICION) break; // las notas van en orden: las siguientes tampoco se ven aún
        if (!nota.o) { nota.o = creaNota(nota.carril, J, nota); escena.add(nota.o); }
        nota.o.position.set(CARRILES[nota.carril], 0.45, z);
        if (cfg.mueveNota) cfg.mueveNota(nota, nota.momento - ahora, CARRILES);
        nota.o.rotation.y += dt * 2;
        if (!nota.perdida && ahora - nota.momento > ventana.perdida) {
          nota.perdida = true;
          if (notasPerdonadas > 0) notasPerdonadas--; else J.fallo();
        }
        if (z > Z_DE_SALIDA) cierra(nota);
      }
      // Bombo y baile al compás
      if (J.jugando && ahora > tiempos * tiempoPorNota + PRIMERA_NOTA) {
        J.son.nota(tiempos % 2 ? 98 : 65, 0, 0.18, 'sine', 0.16);
        if (tiempos % 2 === 0) { yo.apretar(0.5); if (amigo) amigo.apretar(0.5); }
        tiempos++;
      }
      for (const circulo of circulos) {
        circulo.luz = Math.max(0, circulo.luz - dt * 5);
        circulo.boton.material.emissiveIntensity = 0.25 + circulo.luz * 1.6;
        circulo.boton.scale.set(0.62 + circulo.luz * 0.12, 0.12, 0.62 + circulo.luz * 0.12);
      }
      if (J.jugando && pendientes === 0) { if (cfg.alAcabar) cfg.alAcabar(J); J.fin('meta'); }
      if (cfg.update) cfg.update(J, dt, t);
    },
  };
}
