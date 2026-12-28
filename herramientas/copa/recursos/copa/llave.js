// Mitopía · la Copa del Gran Árbol: la llave de cada torneo, sin dibujarla.
//
// Ocho lugares: tú y siete de Los Diez (los de `llave` en datos/copa.json). Tres rondas: cuartos, semifinal y final. El
// sorteo sale de una semilla que se guarda contigo, así que la llave que ves hoy es la misma si cierras la página. Los
// partidos de los demás se juegan de verdad, con las mismas reglas (partidos.js). Quien pierde vuelve a entrar con otra
// llave cuantas veces quiera, y la Fronda le echa porras: su primera carta entra con 1 más por cada intento, hasta 3.
//
// Usa de `publicado`: partidos y combatientes. De `portal`: copa y tierras.
(function (tesoros) {
  'use strict';

  const YO = 'tu';
  const VECES_A_LO_MAS = 12;       // si un partido entre ellos empata, se vuelve a jugar con otra semilla

  /** Una copia revuelta de la lista, siempre igual con el mismo azar. */
  function sortea(lista, azar) {
    const revuelta = [...lista];
    for (let lugar = revuelta.length - 1; lugar > 0; lugar--) {
      const otro = Math.floor(azar() * (lugar + 1));
      [revuelta[lugar], revuelta[otro]] = [revuelta[otro], revuelta[lugar]];
    }
    return revuelta;
  }

  const enPares = (lista) => lista.filter((_, lugar) => lugar % 2 === 0).map((uno, lugar) => [uno, lista[lugar * 2 + 1]]);

  tesoros.llave = function (portal, base, publicado) {
    const { partido } = publicado.partidos, { azarDe } = tesoros.partidos.reglas, { RONDAS } = tesoros.combatientes.reglas;
    const { porra_a_lo_mas: PORRA } = portal.copa.datos;

    /** Una llave recién sorteada. `intentos` son las que ya habías empezado en ese torneo. */
    const nueva = (intentos) => ({ semilla: Math.floor(Math.random() * 1e9), ronda: 0, porra: Math.min(PORRA, intentos) });

    /** Las tierras donde se juega cada ronda: tres distintas. */
    function campos({ semilla }) {
      return sortea([...Object.keys(portal.tierras), ''], azarDe(semilla + 1)).slice(0, RONDAS.length);
    }

    /** Un partido entre dos de Los Diez, hasta que alguien gane. */
    function entreEllos(yo, el, { peso }, ronda, campo, semilla) {
      for (let vez = 0; vez < VECES_A_LO_MAS; vez++) {
        const { gana, puntos } = partido({ yo, el, campo, semilla: semilla + vez, tope: peso, ronda: RONDAS[ronda] });
        if (gana !== 'empate') return { gana, puntos };
      }
      return { gana: 'yo', puntos: [0, 0] };
    }

    /**
     * El cuadro entero hasta donde vas: una lista por ronda con sus partidos, { yo, el, gana, puntos }. Lo que todavía no se
     * sabe va vacío. En tus partidos ganados no hay puntos: esos los viste tú.
     */
    function cuadro(torneo, llave) {
      const dondeSeJuega = campos(llave), rondas = [];
      let siguen = [YO, ...sortea(torneo.llave, azarDe(llave.semilla))];
      for (let ronda = 0; ronda < RONDAS.length; ronda++) {
        const yaSeJugo = ronda < llave.ronda;
        const partidos = enPares(siguen).map(([yo, el], lugar) => {
          if (!yaSeJugo || !yo) return { yo, el, gana: '' };
          return yo === YO ? { yo, el, gana: 'yo' } : { yo, el, ...entreEllos(yo, el, torneo, ronda, dondeSeJuega[ronda], llave.semilla + 100 * ronda + 10 * lugar) };
        });
        rondas.push({ nombre: RONDAS[ronda], campo: dondeSeJuega[ronda], partidos });
        siguen = partidos.map(({ yo, el, gana }) => (gana ? { yo, el }[gana] : ''));
      }
      return rondas;
    }

    /** Contra quién te toca ahora y dónde: { rival, ronda, campo }. */
    function tuPartido(torneo, llave) {
      const { nombre, campo, partidos } = cuadro(torneo, llave)[llave.ronda];
      return { rival: partidos[0].el, ronda: nombre, campo };
    }

    return { YO, RONDAS, nueva, cuadro, tuPartido };
  };

  tesoros.llave.reglas = { sortea, enPares };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
