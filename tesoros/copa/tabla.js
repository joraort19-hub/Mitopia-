// Mitopía · la Copa del Gran Árbol: la tabla de los duelos en vivo y quiénes llegan a la Gran Final.
//
// Los Diez se enfrentan todos contra todos en los tres días (el programa está en portal/src/datos/copa.json). Una victoria
// vale 3 puntos y un empate, 1; si dos quedan iguales, va arriba quien juntó más hojas. Las dos primeras posiciones
// juegan la Gran Final. Aquí no se pinta nada.
//
// Usa de `publicado`: combatientes y partidos. De `portal`: copa.
(function (tesoros) {
  'use strict';

  const POR_GANAR = 3, POR_EMPATAR = 1;

  /** Ordena la tabla con esos resultados: [{ yo, el, gana, puntos: [de yo, de el] }]. */
  function posiciones(claves, resultados) {
    const tabla = Object.fromEntries(claves.map((clave) => [clave, { clave, puntos: 0, jugados: 0, ganados: 0, hojas: 0 }]));
    for (const { yo, el, gana, puntos } of resultados) {
      for (const [clave, lado, hojas] of [[yo, 'yo', puntos[0]], [el, 'el', puntos[1]]]) {
        const fila = tabla[clave];
        fila.jugados++;
        fila.hojas += hojas;
        if (gana === lado) fila.ganados++;
        fila.puntos += gana === lado ? POR_GANAR : gana === 'empate' ? POR_EMPATAR : 0;
      }
    }
    return Object.values(tabla).sort((una, otra) => otra.puntos - una.puntos || otra.hojas - una.hojas || una.clave.localeCompare(otra.clave));
  }

  tesoros.tabla = function (portal, base, publicado) {
    const { DIEZ } = publicado.combatientes, { partido } = publicado.partidos, { programa } = portal.copa;
    const claves = DIEZ.map(({ clave }) => clave), deLaGira = programa.filter(({ final }) => !final);
    let finalistas = null;

    const resultado = ({ yo, el, campo, semilla }) => ({ yo, el, ...partido({ yo, el, campo, semilla }) });

    /** La tabla con los duelos que ya terminaron. */
    const hasta = (terminados) => posiciones(claves, terminados.filter(({ final }) => !final).map(resultado));

    /** El duelo del programa con sus dos nombres: los de la Gran Final salen de la tabla completa. */
    function completo(duelo) {
      if (!duelo.final) return duelo;
      finalistas = finalistas || hasta(deLaGira).slice(0, 2).map(({ clave }) => clave);
      return { ...duelo, yo: finalistas[0], el: finalistas[1] };
    }

    return { hasta, completo, resultado: (duelo) => resultado(completo(duelo)) };
  };

  tesoros.tabla.reglas = { posiciones };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
