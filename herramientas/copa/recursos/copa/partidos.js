// Mitopía · la Copa del Gran Árbol: los duelos que juegan Los Diez entre ellos.
//
// Nadie los graba: con la misma semilla, el mismo duelo sale igual en todos los aparatos. Así se ven los duelos en vivo del
// Estadio (el programa está en programa.js) y se deciden los otros partidos de tu llave. Si algún día cambian las reglas o
// el catálogo, cambiarían también los resultados ya contados: la prueba partidos.test.mjs los compara con
// datos/resultados.json.
//
// Usa de `publicado`: cartas y combatientes. De `base`: vence.
(function (tesoros) {
  'use strict';

  /** Números entre 0 y 1 que con la misma semilla salen siempre iguales. */
  function azarDe(semilla) {
    let estado = semilla >>> 0;
    return () => {
      estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0;
      return estado / 4294967296;
    };
  }

  /** El mismo duelo visto desde la otra silla: `eligeRival` piensa siempre por quien está en `el`. */
  const desdeLaOtraSilla = (duelo) => ({ ...duelo, yo: duelo.el, el: duelo.yo });

  /** Qué carta pone cada lado. Quien trae Rumbo elige después de ver la del otro. */
  function eligen(reglas, duelo, yo, el, vence, azar) {
    const { eligeRival } = reglas;
    if (duelo.el.ve) {
      const mia = eligeRival(desdeLaOtraSilla(duelo), yo.astucia, vence, azar);
      return [mia, eligeRival(duelo, el.astucia, vence, azar, duelo.yo.mano[mia])];
    }
    const suya = eligeRival(duelo, el.astucia, vence, azar);
    return [eligeRival(desdeLaOtraSilla(duelo), yo.astucia, vence, azar, duelo.yo.ve ? duelo.el.mano[suya] : null), suya];
  }

  /** Cómo está la mesa en este momento, aparte del duelo que sigue corriendo. */
  function foto({ campo, ronda, enJuego, yo, el }) {
    const lado = ({ mano, mazo, puntos, mas, enCasa }) => ({ mano: [...mano], mazo: [...mazo], puntos, mas, enCasa });
    return { campo, ronda, enJuego, yo: lado(yo), el: lado(el) };
  }

  /**
   * Un duelo de principio a fin entre dos que se juegan solos ({ mazo, astucia, firma, mas }). Devuelve quién ganó ('yo',
   * 'el' o 'empate'), los puntos y las rondas: [{ antes, fallo, despues }], con la mesa antes y después de cada una.
   */
  function juegaSolos(reglas, yo, el, campo, vence, azar) {
    const duelo = reglas.empieza(yo.mazo, el.mazo, azar, { yo: { firma: yo.firma, mas: yo.mas }, el: { firma: el.firma, mas: el.mas }, campo }), rondas = [];
    while (!reglas.terminado(duelo)) {
      const antes = foto(duelo), [mia, suya] = eligen(reglas, duelo, yo, el, vence, azar);
      const fallo = reglas.juega(duelo, mia, suya, vence, azar);
      rondas.push({ antes, fallo, despues: foto(duelo) });
    }
    return { gana: reglas.terminado(duelo), puntos: [duelo.yo.puntos, duelo.el.puntos], rondas };
  }

  tesoros.partidos = function (portal, base, publicado) {
    const { reglas } = publicado.cartas, { combatientes } = publicado, jugados = {};

    const alineado = (clave, tope, ronda) => {
      const { astucia, firma } = combatientes.por(clave);
      return { mazo: combatientes.mazo(clave, tope, ronda), astucia, firma };
    };

    /** El duelo entre `yo` y `el` (claves de Los Diez) con esa semilla. `tope` y `ronda`: con qué mazos llegan. */
    function partido({ yo, el, campo = '', semilla, tope = 'vivo', ronda }) {
      const cual = [yo, el, campo, semilla, tope, ronda].join('·');
      jugados[cual] = jugados[cual] || juegaSolos(reglas, alineado(yo, tope, ronda), alineado(el, tope, ronda), campo, base.vence, azarDe(semilla));
      return jugados[cual];
    }

    return { partido };
  };

  tesoros.partidos.reglas = { azarDe, juegaSolos };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
