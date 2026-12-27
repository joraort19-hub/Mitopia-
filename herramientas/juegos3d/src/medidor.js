// Mitopía · el medidor del día, visto desde un juego.
//
// Los juegos del Salón y la Escalada pagan Mitopuntos hasta un tope al día, entre todos. La cuenta la lleva el
// portal, que es quien paga: en «jugar» dice cuánto le queda al medidor de quien juega y por cuánto se multiplica hoy
// el premio (`medidor: { queda, por }`; `por` es 2 en un día de premio doble) y, después de cada partida, lo vuelve a
// decir con un mensaje «medidor» (`{ queda, por }`).
// Aquí solo se decide qué anuncia la tarjeta final, para que diga lo mismo que el portal va a pagar.
// No depende del motor.

const NOTA_SIN_MEDIDOR = 'El premio se suma mientras tu medidor de hoy tenga lugar.';
const NOTA_AL_LLENARLO = '¡Llenaste tu medidor de hoy! Mañana vuelve a empezar.';
const NOTA_YA_LLENO = 'Tu medidor de hoy ya está lleno: esta partida cuenta para tu récord.';
const NOTA_DEL_DOBLE = '¡Premio doble! ';
const notaDeLoQueQueda = (queda) => 'Te quedan ' + queda.toLocaleString('es-MX') + ' Mitopuntos por ganar hoy.';

/** Lo que dijo el portal, como Mitopuntos enteros que quedan; null si no dijo nada que sirva. */
function loQueQueda(delPortal) {
  const queda = delPortal ? Number(delPortal.queda) : NaN;
  return Number.isFinite(queda) ? Math.max(0, Math.floor(queda)) : null;
}

/** Por cuánto se multiplica hoy el premio, según el portal; 1 si no lo dice. */
function porCuanto(delPortal) {
  return delPortal && Number(delPortal.por) === 2 ? 2 : 1;
}

/**
 * @param {{queda: number, por: number}} [delPortal] lo que el portal dijo del medidor en «jugar». Sin eso (un portal
 *   que todavía no lo dice, o el juego suelto) la tarjeta final anuncia el premio sin prometerlo.
 */
export function creaMedidor(delPortal) {
  let queda = loQueQueda(delPortal), por = porCuanto(delPortal);

  return {
    /** El portal volvió a decir cuánto queda (mensaje «medidor»): su cuenta es la que vale. */
    ponAlDia(delPortalAhora) {
      const dicho = loQueQueda(delPortalAhora);
      if (dicho == null) return;
      queda = dicho;
      por = porCuanto(delPortalAhora);
    },

    /**
     * Lo que la tarjeta final dice del premio de una partida que valió `mitopuntos`, y lo descuenta del medidor.
     * @returns {{mitopuntos: number, hasta: boolean, nota: string}} los Mitopuntos que se anuncian, si se anuncian
     *   como «hasta…» (no se sabe si el medidor los admite) y el renglón que los explica
     */
    anuncia(mitopuntos) {
      if (queda == null) return { mitopuntos, hasta: true, nota: NOTA_SIN_MEDIDOR };
      if (queda === 0) return { mitopuntos: 0, hasta: false, nota: NOTA_YA_LLENO };
      const pagado = Math.min(Math.max(0, mitopuntos * por), queda);
      queda -= pagado;
      const doble = por > 1 && pagado > 0 ? NOTA_DEL_DOBLE : '';
      return { mitopuntos: pagado, hasta: false, nota: doble + (queda === 0 ? NOTA_AL_LLENARLO : notaDeLoQueQueda(queda)) };
    },
  };
}
