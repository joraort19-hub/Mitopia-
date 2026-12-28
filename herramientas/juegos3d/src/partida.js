// Mitopía · una partida: el objeto `J` que recibe cada juego, con su marcador, su racha y sus temporizadores.
//
// Una partida nace al empezar a jugar y muere al terminar o al reiniciar. Todo lo que el juego deja pendiente
// (temporizadores, esperas) vive aquí y corre con el reloj del juego, así que se detiene en pausa y desaparece
// con la partida: «Otra vez» puede arrancar una nueva sin recargar la página.
//
// Una partida puede traer un reto (ver reto.js): una meta que, al lograrse o perderse, la termina antes de tiempo.
// En un nivel de Aventura solo la termina perderla: lograda la meta, se sigue jugando por puntos hasta el final.
// Con reto no hay vidas: la partida se gana o se pierde por su meta, y un golpe solo cuesta lo que la meta diga.
import { THREE } from './nucleo.js';
import { Criatura } from './kit.js';
import { CAPAS_MAXIMAS } from './motor/sonido.js';
import { creaReto } from './reto.js';
import { creaSorteo } from './sorteo.js';
import { creaTalento } from './talentos.js';

const INVENCIBLE_TRAS_GOLPE = 1.2;  // segundos sin recibir otro golpe
const ACIERTOS_POR_NIVEL_DE_RACHA = 5;
const TOPE_DE_PREMIO = 30000;

// Talentos que valen igual en cualquier juego al que le convengan. Los valores van por grado: [sin talento, activo, mejorado].
const SEGUNDOS_DE_MEMORIA = [0, 6, 10];         // tiempo extra en los juegos con reloj
const GOLPES_QUE_PARA_LA_FUERZA = [0, 1, 2];    // en los juegos con vidas, los primeros golpes los recibe el obstáculo
const ESTELA_CADA = 0.2;                        // segundos entre dos chispas de la estela (vínculo nivel 6)

const _puntoDeGolpe = new THREE.Vector3(), _puntoDeEstela = new THREE.Vector3();

/** Mitopuntos que valen esos puntos en un juego: su factor, redondeado a 50 y con su tope. */
export function premioPorPuntos(puntos, meta) {
  return Math.min(meta.tope ?? TOPE_DE_PREMIO, Math.round((puntos * (meta.factor ?? 10)) / 50) * 50);
}

/**
 * @param {object} c contexto: { id, motor, datos, modulo, texPet, duracion (segundos o null), alTerminar(resultado) }
 *   y, para una partida con meta: reto ({ tipo, cuanto }, ver reto.js), breve (true si dura pocos segundos) y
 *   nivel (lo propio de un nivel de Aventura: su semilla, su pista fija, los ajustes a las reglas del juego y qué
 *   cuenta para su meta; ver aventura/nivel.js y datos/aventuras.json)
 *   `alTerminar` recibe { motivo, puntos, mitopuntos, extra } y, si había reto, reto: { logrado, sobra (segundos) }
 */
export function creaPartida(c) {
  const m = c.motor, meta = c.modulo.meta || {};
  const pendientes = [];   // temporizadores: { falta, hacer }
  const animaciones = [];  // movimientos en curso: { transcurrido, dura, paso, alTerminar }
  const talento = creaTalento({
    juego: c.id, especie: (c.datos.pet || {}).species, vinculo: c.datos.vinculo, talento: c.datos.talento,
    sinTalento: c.datos.sinTalento === true,
  });
  const chispaDeEstela = talento.brilla ? { color: [talento.ficha.color, '#ffffff'], n: 1, vel: 0.7, gravedad: -0.6, vida: 0.7, tam: 0.16, forma: 'estrella' } : null;
  const duracion = c.duracion ?? meta.tiempo ?? null;
  const reto = c.reto ? creaReto(c.reto) : null;
  let golpesQueParaLaFuerza = GOLPES_QUE_PARA_LA_FUERZA[talento.de('fuerza')], faltaParaEstela = 0;
  let metaCelebrada = false;   // en un nivel de Aventura, la meta ya se logró y se sigue jugando por puntos

  const J = {
    id: c.id, m, son: m.son, hud: m.hud, ent: m.ent, escena: m.escena, camara: m.camara, cine: m.cine, part: m.particulas,
    datos: c.datos, meta, THREE, texPet: c.texPet,
    talento,            // con qué talento entra la criatura y cuánto cuenta en este juego (ver talentos.js)
    reto,               // la meta de esta partida, o null: una partida normal se juega por puntos (ver reto.js)
    breve: c.breve === true, // dura pocos segundos (un piso de la Escalada): el juego entra en acción sin calentamiento
    nivel: c.nivel ?? null,  // lo propio de un nivel de Aventura, o null: una partida normal arma su pista al azar
    sorteo: creaSorteo(c.nivel ? c.nivel.semilla : null),   // el azar que decide qué sale: en un nivel, siempre el mismo (ver sorteo.js)
    puntos: 0,
    vidas: reto ? null : meta.vidas ?? null,
    restante: duracion == null ? null : duracion + SEGUNDOS_DE_MEMORIA[talento.de('memoria')],
    jugando: false,
    terminado: false,
    viva: true,
    invencible: 0,
    racha: 0,
    protagonista: null, // la criatura del jugador: recibe los sustos y celebra al final
    reglas: {},         // cuántas veces actuó la regla propia del juego, por nombre (lo leen las pruebas)
    extraFin: null,

    /** Crea una criatura en la escena. La primera con la imagen del jugador es la protagonista. */
    criatura(tex = c.texPet, alto = 1.6) {
      const criatura = new Criatura(m, tex, alto);
      m.agrega(criatura);
      if (!J.protagonista && tex === c.texPet) J.protagonista = criatura;
      return criatura;
    },

    /**
     * Las reglas de un juego (rapidez, cada cuánto sale algo…) con los cambios que pida el nivel de Aventura en
     * `ajustes`. Sin nivel, o si no pide ninguno, quedan tal cual.
     */
    ajusta(reglas) {
      const ajustes = (J.nivel && J.nivel.ajustes) || {};
      const desconocido = Object.keys(ajustes).find((nombre) => !(nombre in reglas));
      if (desconocido) throw new Error('El nivel ajusta «' + desconocido + '» y ' + c.id + ' no tiene esa regla');
      return { ...reglas, ...ajustes };
    },

    /** Pasó algo que un nivel puede contar para su meta (`que`: 'premio', 'aro', 'rampa'…): si es lo suyo, es un paso. */
    cuenta(que) {
      if (J.nivel && J.nivel.cuenta === que) J.paso();
    },

    /** Anota que la regla propia del juego actuó (`que`: 'rampa', 'espejismo'…). Ver prueba/reglas.cjs. */
    anotaRegla(que) {
      J.reglas[que] = (J.reglas[que] || 0) + 1;
      J.cuenta(que);
    },

    /** Suma (o resta) puntos. Con `pos`, el número flota sobre ese punto del mundo. */
    sumar(n, pos) {
      if (!J.jugando) return;
      J.puntos = Math.max(0, J.puntos + n);
      m.hud.puntos(J.puntos);
      if (pos) {
        const p = m.aPantalla(pos);
        m.hud.flotaEn((n > 0 ? '+' : '') + n, p.x, p.y, n < 0 ? 'mal' : '');
      }
      if (reto) { reto.alSumar(J.puntos); revisaElReto(); }
    },

    /**
     * Un paso más en lo propio del juego: una gelatina apilada, una columna saltada, un metro subido (o una fracción).
     * Solo le importa a un reto de pasos (ver reto.js); en una partida normal no hace nada.
     */
    paso(cuantos = 1) {
      if (!J.jugando || !reto) return;
      reto.alDarPasos(cuantos);
      revisaElReto();
    },

    /** Un acierto más en la racha: enciende el medidor y suma capas a la música. */
    acierto() {
      if (!J.jugando) return;
      J.racha++;
      const nivel = Math.min(CAPAS_MAXIMAS, Math.floor(J.racha / ACIERTOS_POR_NIVEL_DE_RACHA));
      if (nivel > m.son.capas) m.son.fx('racha');
      m.son.capas = nivel;
      m.hud.racha(J.racha, nivel);
      if (reto) { reto.alAcertar(); revisaElReto(); }
    },

    /** Se rompe la racha. */
    fallo() {
      J.racha = 0;
      m.son.capas = 0;
      m.hud.racha(0);
      if (reto) { reto.alFallar(); revisaElReto(); }
    },

    /**
     * Talento Fuerza: el golpe lo recibe el obstáculo. Devuelve si lo paró; cada partida para uno o dos.
     * `golpe` ya lo intenta en los juegos con vidas; un juego lo llama aparte cuando además quiere quitar el obstáculo.
     */
    rompe(pos) {
      if (!J.jugando || J.invencible > 0 || golpesQueParaLaFuerza <= 0) return false;
      golpesQueParaLaFuerza--;
      J.invencible = INVENCIBLE_TRAS_GOLPE;
      m.son.fx('golpe');
      m.cine.impacto(0.4);
      m.hud.aviso('¡Fuerza!', 'oro');
      if (J.protagonista) J.protagonista.apretar(1);
      if (pos) {
        m.particulas.emite(pos, { color: [talento.ficha.color, '#ffffff'], n: 22, vel: 6, forma: 'estrella' });
        m.particulas.anillo(_puntoDeGolpe.copy(pos), talento.ficha.color, 2.6);
      }
      return true;
    },

    /** Golpe al jugador. Devuelve si contó (tras un golpe hay un instante de invencibilidad). */
    golpe(pos) {
      if (!J.jugando || J.invencible > 0) return false;
      if (J.vidas != null && J.rompe(pos)) return false;
      J.invencible = INVENCIBLE_TRAS_GOLPE;
      J.fallo();
      m.son.fx('golpe');
      m.cine.impacto(0.7);
      if (J.protagonista) { J.protagonista.susto(); J.protagonista.titila(INVENCIBLE_TRAS_GOLPE); }
      if (pos) {
        m.particulas.emite(pos, { color: ['#ff5c7a', '#ffd23f'], n: 18, vel: 5 });
        m.particulas.anillo(_puntoDeGolpe.copy(pos), '#ffffff', 2.6);
      }
      if (J.vidas != null) {
        J.vidas--;
        m.hud.vidas(J.vidas, meta.vidas);
        if (J.vidas <= 0) J.fin();
      }
      if (reto) { reto.alChocar(); revisaElReto(); }
      return true;
    },

    /** Termina la partida. `motivo`: 'meta' (se logró el objetivo), 'tiempo' o nada (se acabaron las vidas). */
    fin(motivo) {
      if (J.terminado || !J.viva) return;
      J.terminado = true;
      J.jugando = false;
      const puntos = Math.floor(J.puntos);
      const mitopuntos = c.modulo.premio ? c.modulo.premio(puntos, J) : premioPorPuntos(puntos, meta);
      const resultado = { motivo, puntos, mitopuntos, extra: J.extraFin || {} };
      if (reto) {
        reto.alAcabar(motivo);
        resultado.reto = { logrado: reto.logrado, sobra: Math.max(0, J.restante ?? 0) };
      }
      c.alTerminar(resultado);
    },

    /** Hace algo dentro de `segundos` de juego. Si la partida termina antes, no se hace. */
    luego(segundos, hacer) { pendientes.push({ falta: segundos, hacer }); },

    /** Promesa que se cumple dentro de `segundos` de juego (nunca, si la partida se va antes). */
    espera(segundos) { return new Promise((resuelve) => J.luego(segundos, resuelve)); },

    /**
     * Movimiento de `segundos` de juego: llama `paso(k)` en cada cuadro con k de 0 a 1.
     * La promesa se cumple al llegar a 1 (nunca, si la partida se va antes).
     */
    anima(segundos, paso) {
      return new Promise((resuelve) => animaciones.push({ transcurrido: 0, dura: segundos, paso, alTerminar: resuelve }));
    },

    /** Muestra un consejo abajo de la pantalla y lo quita solo. */
    ayuda(texto, segundos = 5) {
      m.hud.ayuda(texto);
      J.luego(segundos, () => m.hud.ayuda(''));
    },

    /** Lo llama el bucle en cada cuadro, antes de la lógica del juego. */
    avanza(dt) {
      if (J.invencible > 0) J.invencible -= dt;
      if (chispaDeEstela && J.jugando && J.protagonista) {
        faltaParaEstela -= dt;
        if (faltaParaEstela <= 0) {
          faltaParaEstela = ESTELA_CADA;
          const estrella = J.protagonista;
          _puntoDeEstela.copy(estrella.g.position);
          _puntoDeEstela.y += estrella.alturaY + estrella.alto * 0.5;
          m.particulas.emite(_puntoDeEstela, chispaDeEstela);
        }
      }
      if (J.jugando && J.restante != null) {
        J.restante -= dt;
        m.hud.tiempo(J.restante);
        if (reto && reto.tipo === 'sinChocar') m.hud.avanceDelReto(1 - J.restante / duracion);   // aguantar: la barra es el reloj
        if (J.restante <= 0) J.fin('tiempo');
      }
      for (let i = pendientes.length - 1; i >= 0; i--) {
        const pendiente = pendientes[i];
        pendiente.falta -= dt;
        if (pendiente.falta > 0) continue;
        pendientes.splice(i, 1);
        try { pendiente.hacer(); } catch (error) { console.error(error); }
      }
      for (let i = animaciones.length - 1; i >= 0; i--) {
        const animacion = animaciones[i];
        animacion.transcurrido += dt;
        const k = Math.min(1, animacion.transcurrido / animacion.dura);
        try { animacion.paso(k); } catch (error) { console.error(error); }
        if (k < 1) continue;
        animaciones.splice(i, 1);
        animacion.alTerminar();
      }
    },

    /** La partida se va: nada de lo que dejó pendiente vuelve a correr. */
    cancela() {
      J.viva = false;
      J.jugando = false;
      J.terminado = true;
      pendientes.length = 0;
      animaciones.length = 0;
    },
  };

  /**
   * Pinta lo que se lleva del reto. Perderlo termina la partida ahí mismo, y lograrlo también, salvo en un nivel
   * de Aventura: ahí la meta se celebra y se sigue jugando hasta el final de la pista o del reloj, porque las
   * estrellas que faltan se ganan por puntos y todos deben tener el mismo trecho para juntarlos.
   */
  function revisaElReto() {
    if (!J.jugando) return;
    if (reto.tipo !== 'sinChocar') m.hud.avanceDelReto(reto.avance);
    if (reto.perdido) { J.fin(); return; }
    if (!reto.logrado) return;
    if (!J.nivel) { J.fin('meta'); return; }
    if (metaCelebrada) return;
    metaCelebrada = true;
    m.son.fx('racha');
    m.hud.aviso('¡Meta lograda!', 'oro');
  }
  return J;
}
