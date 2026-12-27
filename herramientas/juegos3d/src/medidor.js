// Mitopía · el medidor del día, visto desde un juego.
//
// Los juegos del Salón y la Escalada pagan Mitopuntos hasta un tope al día, entre todos. La cuenta la lleva el
// portal, que es quien paga: en «jugar» dice cuánto le queda al medidor de quien juega (`medidor: { queda }`) y,
// después de cada partida, lo vuelve a decir con un mensaje «medidor» (`{ queda }`).
// Aquí solo se decide qué anuncia la tarjeta final, para que diga lo mismo que el portal va a pagar.
// No depende del motor.

const NOTA_SIN_MEDIDOR = 'El premio se suma mientras tu medidor de hoy tenga lugar.';
const NOTA_AL_LLENARLO = '¡Llenaste tu medidor de hoy! Mañana vuelve a empezar.';
const NOTA_YA_LLENO = 'Tu medidor de hoy ya está lleno: esta partida cuenta para tu récord.';
const notaDeLoQueQueda = (queda) => 'Te quedan ' + queda.toLocaleString('es-MX') + ' Mitopuntos por ganar hoy.';

/** Lo que dijo el portal, como Mitopuntos enteros que quedan; null si no dijo nada que sirva. */
function loQueQueda(delPortal) {
  const queda = delPortal ? Number(delPortal.queda) : NaN;
  return Number.isFinite(queda) ? Math.max(0, Math.floor(queda)) : null;
}

/**
 * @param {{queda: number}} [delPortal] lo que el portal dijo del medidor en «jugar». Sin eso (un portal que todavía no
 *   lo dice, o el juego suelto) la tarjeta final anuncia el premio sin prometerlo.
 */
export function creaMedidor(delPortal) {
  let queda = loQueQueda(delPortal);

  return {
    /** El portal volvió a decir cuánto queda (mensaje «medidor»): su cuenta es la que vale. */
    ponAlDia(delPortalAhora) {
      const dicho = loQueQueda(delPortalAhora);
      if (dicho != null) queda = dicho;
    },

    /**
     * Lo que la tarjeta final dice del premio de una partida que valió `mitopuntos`, y lo descuenta del medidor.
     * @returns {{mitopuntos: number, hasta: boolean, nota: string}} los Mitopuntos que se anuncian, si se anuncian
     *   como «hasta…» (no se sabe si el medidor los admite) y el renglón que los explica
     */
    anuncia(mitopuntos) {
      if (queda == null) return { mitopuntos, hasta: true, nota: NOTA_SIN_MEDIDOR };
      if (queda === 0) return { mitopuntos: 0, hasta: false, nota: NOTA_YA_LLENO };
      const pagado = Math.min(Math.max(0, mitopuntos), queda);
      queda -= pagado;
      return { mitopuntos: pagado, hasta: false, nota: queda === 0 ? NOTA_AL_LLENARLO : notaDeLoQueQueda(queda) };
    },
  };
}
