// Mitopía · molde de blancos: cosas que aparecen un momento y hay que tocar (pegarles, alumbrarlas o atraparlas).
import { THREE } from '../nucleo.js';
import { ambiente, suelo, elige } from '../kit.js';
import { retira } from '../motor/recursos.js';

const PROBABILIDAD_DE_ESPECIAL = 0.08;
const CADA = { alInicio: 1.0, minimo: 0.35 };  // segundos entre un blanco y el siguiente
const TIEMPO_DE_SALIDA = 0.17;                 // lo que tarda en esconderse al acabarse su vida
const PUNTOS_BASE = 10;
const BONO_MAXIMO_DE_RACHA = 15;
const VIDA_TRAS_MUDARSE = 0.75;                // un blanco que se muda de lugar se queda menos tiempo que la primera vez

// Lo que cambia cada talento, por grado: [sin talento, activo, mejorado] (ver talentos.js).
const TOLERANCIA_CON_SUERTE = [1, 1.35, 1.6];  // suerte: el toque vale aunque caiga más lejos del blanco
const ALCANCE_DE_LA_FUERZA = [0, 2.4, 3.6];    // fuerza: el golpe llega también a los blancos buenos a esta distancia
const VIDA_CON_MEMORIA = [1, 1.25, 1.45];      // memoria: los blancos se quedan a la vista más tiempo

const _centro = new THREE.Vector3();

/**
 * @param {object} J la partida
 * @param {object} cfg
 *   ambiente, colorSuelo, materialDelSuelo (uno propio: un suelo con firma), camara [x, y, z], mira [x, y, z], posMascota, extraEscena(J): el lugar
 *   lugares: lista de [x, y, z] (uno por blanco a la vez) o función que devuelve una posición
 *   buenos, malos: [{ crear(J), anima(blanco, dt, t, asomo), datos(J), alturaClic, pts, color, alTocar(J, blanco) }]
 *   especial: uno de premio mayor · probMalo · vida (segundos a la vista) · sep (segundos entre blancos)
 *   multiples: a veces salen dos juntos · tolerancia: qué tan cerca hay que tocar · sonido, forma: del acierto
 *   update(J, dt, t, mesa)
 *
 * Para la regla propia de cada juego:
 *   alTocar(J, evento, mesa): en cada toque, antes de ver si dio en un blanco. Si devuelve true, el toque era para
 *     otra cosa del juego (un frasco, una palanca) y no cuenta como fallo
 *   alAcertar(J, blanco, mesa): se tocó un blanco bueno · alFallar(J, mesa): el toque no dio en nada o dio en uno malo
 *   seMuda(J, blanco): a un blanco se le acabó el tiempo sin que lo tocaran y hay un lugar libre: ¿brinca ahí en
 *     vez de esconderse? Si devuelve true, brinca. Cada blanco se muda una sola vez
 *   bot(): a dónde tocaría el jugador automático de las pruebas por la regla propia, o nada
 * `mesa` es lo que el juego puede usar del molde: { vivos, acierta(blanco), blancoBajo(rayo) }.
 *
 * Cada blanco es { o, def, malo, lugar, base, edad, vida, tocado, desdeTocado, seMudo, valePor, ...datos }.
 */
export function blancos(J, cfg) {
  const m = J.m, escena = J.escena;
  ambiente(m, cfg.ambiente || {});
  suelo(m, cfg.colorSuelo || '#9ee39b', { material: cfg.materialDelSuelo });
  if (cfg.extraEscena) cfg.extraEscena(J);
  m.camara.position.set(...(cfg.camara || [0, 5.5, 10]));
  m.camara.lookAt(...(cfg.mira || [0, 1.5, 0]));
  const yo = J.criatura(J.texPet, 1.6);
  yo.g.position.set(...(cfg.posMascota || [-5.5, 0, 3]));

  const vivos = [];
  let faltaParaNacer = 0.8, jugado = 0;
  const alturaDeToque = (blanco) => blanco.def.alturaClic ?? 0.5;
  const tolerancia = (cfg.tolerancia ?? 0.9) * J.talento.segun('suerte', TOLERANCIA_CON_SUERTE);
  const alcanceDeLaFuerza = J.talento.segun('fuerza', ALCANCE_DE_LA_FUERZA);
  const vidaALaVista = (cfg.vida ?? 1.6) * J.talento.segun('memoria', VIDA_CON_MEMORIA);

  function lugarLibre() {
    if (typeof cfg.lugares === 'function') return cfg.lugares(J);
    const libres = cfg.lugares.filter((lugar) => !vivos.some((blanco) => blanco.lugar === lugar));
    return libres.length ? elige(libres) : null;
  }

  function nace() {
    const lugar = lugarLibre();
    if (!lugar) return;
    const malo = !!cfg.malos && Math.random() < (cfg.probMalo ?? 0.2);
    const def = malo ? elige(cfg.malos) : (cfg.especial && Math.random() < PROBABILIDAD_DE_ESPECIAL ? cfg.especial : elige(cfg.buenos));
    const o = def.crear(J);
    o.position.set(...lugar);
    escena.add(o);
    const vida = vidaALaVista * Math.max(0.55, 1 - jugado / 120); // cada vez se esconden más pronto
    vivos.push({ o, def, malo, lugar, base: new THREE.Vector3(...lugar), edad: 0, vida, tocado: false, desdeTocado: 0, ...(def.datos ? def.datos(J) : {}) });
  }

  /** El blanco vivo más cercano al rayo del toque, si alguno queda dentro de la tolerancia. */
  function blancoBajo(rayo) {
    let elegido = null, distanciaMenor = tolerancia;
    for (const blanco of vivos) {
      if (blanco.tocado) continue;
      _centro.copy(blanco.o.position);
      _centro.y += alturaDeToque(blanco);
      const distancia = rayo.distanceToPoint(_centro);
      if (distancia < distanciaMenor) { distanciaMenor = distancia; elegido = blanco; }
    }
    return elegido;
  }

  /** Un blanco bueno, tocado: puntos, racha y chispas. */
  function acierta(blanco) {
    const posicion = blanco.o.position;
    blanco.tocado = true;
    // La regla del juego va antes del acierto: si con él se logra la meta de la partida, termina ahí y ya no sumaría.
    if (cfg.alAcertar) cfg.alAcertar(J, blanco, mesa);
    J.acierto();
    J.sumar(((blanco.def.pts ?? PUNTOS_BASE) + Math.min(BONO_MAXIMO_DE_RACHA, J.racha * 2)) * (blanco.valePor ?? 1), _centro.copy(posicion).setY(posicion.y + 1));
    J.son.fx(blanco.def === cfg.especial ? 'brillo' : (cfg.sonido || 'pop'));
    J.part.emite(_centro.setY(posicion.y + 0.6), { color: blanco.def.color || ['#ffd23f', '#ffffff'], n: 14, vel: 4, forma: cfg.forma || 'estrella' });
    yo.apretar(0.7);
    if (J.racha % 8 === 0) J.hud.aviso('¡Racha ×' + J.racha + '!', 'oro');
    if (blanco.def.alTocar) blanco.def.alTocar(J, blanco);
  }

  /** Talento Fuerza: el golpe alcanza también a los blancos buenos que están cerca del que se tocó. */
  function alcanzaALosVecinos(origen) {
    for (const vecino of vivos) {
      if (vecino.tocado || vecino.malo || vecino.o.position.distanceTo(origen.o.position) > alcanceDeLaFuerza) continue;
      acierta(vecino);
    }
  }

  function toca(nx, ny) {
    const blanco = blancoBajo(m.rayo(nx, ny).ray);
    if (blanco && !blanco.malo) {
      acierta(blanco);
      if (alcanceDeLaFuerza > 0) alcanzaALosVecinos(blanco);
      return;
    }
    if (blanco) {
      blanco.tocado = true;
      J.golpe(blanco.o.position);
      if (blanco.def.alTocar) blanco.def.alTocar(J, blanco);
    } else J.fallo();
    if (cfg.alFallar) cfg.alFallar(J, mesa);
  }

  /** Un blanco al que se le acabó el tiempo brinca a otro lugar, si el juego lo pide y hay dónde. */
  function seMudo(blanco) {
    if (blanco.seMudo || !cfg.seMuda) return false;
    const lugar = lugarLibre();
    if (!lugar || !cfg.seMuda(J, blanco)) return false;
    blanco.seMudo = true;
    blanco.lugar = lugar;
    blanco.base.set(...lugar);
    blanco.o.position.copy(blanco.base);
    blanco.edad = 0;
    blanco.vida *= VIDA_TRAS_MUDARSE;
    return true;
  }

  const mesa = { vivos, acierta, blancoBajo };
  J.ent.on((evento) => {
    if (evento.tipo !== 'toque' || !J.jugando) return;
    if (cfg.alTocar && cfg.alTocar(J, evento, mesa) === true) return;
    toca(evento.nx, evento.ny);
  });
  J.bot = () => {
    const propio = cfg.bot && cfg.bot();
    if (propio) return propio;
    const blanco = vivos.find((v) => !v.tocado && !v.malo && v.edad > 0.12 && v.edad < v.vida);
    return blanco && { p: blanco.o.position.clone().setY(blanco.o.position.y + alturaDeToque(blanco)) };
  };

  return {
    update(dt, t) {
      if (J.jugando) {
        jugado += dt;
        faltaParaNacer -= dt;
        if (faltaParaNacer <= 0) {
          nace();
          if (cfg.multiples && jugado > 15 && Math.random() < 0.3) nace();
          faltaParaNacer = Math.max(CADA.minimo, (cfg.sep ?? CADA.alInicio) - jugado / 70);
        }
      }
      for (let i = vivos.length - 1; i >= 0; i--) {
        const blanco = vivos[i];
        blanco.edad += dt;
        if (blanco.tocado) { // se encoge y desaparece
          blanco.desdeTocado += dt;
          const queda = Math.max(0, 1 - blanco.desdeTocado * 5);
          blanco.o.scale.setScalar(Math.max(0.001, queda));
          if (queda <= 0) { retira(blanco.o); vivos.splice(i, 1); }
          continue;
        }
        if (blanco.edad > blanco.vida && seMudo(blanco)) continue;
        // «asomo» va de 0 a 1 al aparecer y vuelve a 0 al esconderse.
        const entrando = Math.min(1, blanco.edad * 6);
        const saliendo = blanco.edad > blanco.vida ? Math.max(0, 1 - (blanco.edad - blanco.vida) * 6) : 1;
        const asomo = entrando * saliendo;
        if (blanco.def.anima) blanco.def.anima(blanco, dt, t, asomo);
        else blanco.o.scale.setScalar(Math.max(0.001, asomo));
        if (blanco.edad > blanco.vida + TIEMPO_DE_SALIDA) { retira(blanco.o); vivos.splice(i, 1); }
      }
      if (cfg.update) cfg.update(J, dt, t, mesa);
    },
  };
}
