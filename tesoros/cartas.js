// Mitopía · tesoros: las cartas y las reglas del Duelo de tesoros.
//
// Cada objeto de colección es una carta: su RAREZA da la fuerza (su nivel, de 1 a 11), su TIERRA el elemento (la
// rueda de base.js dice cuál vence a cuál: +3) y su FAMILIA la habilidad. Se juega con un mazo de seis cartas y
// tres en la mano; cada ronda los dos ponen una carta y la más fuerte se lleva la HOJA DORADA que está en juego (en el
// código, un punto). Si empatan, la hoja se queda en la mesa y la ronda siguiente vale una más. Se juegan las seis y gana
// quien junte más hojas (si quedan iguales, quien se llevó la última ronda): por eso una carta enorme no basta, y elegir
// cuál va contra cuál decide. Se juega en un CAMPO: la primera carta de esa tierra que ponga cada lado suma 2.
//
// Quienes compiten en la Copa del Gran Árbol traen además una JUGADA CON FIRMA (firmas.js), que cambia una regla.
//
// Arriba van las reglas, que no pintan nada ni tocan la partida: las usan la mesa (mesa.js), los duelos en vivo del
// Estadio, las pruebas, la página «Tus tesoros» y el Códice. Abajo, cómo se dibuja una carta.
//
// Usa de `portal`: icono, escapa, tierras y enFrase. De `base`: tono, dibujo, ic y RUEDA.
(function (tesoros) {
  'use strict';

  const MAZO = 6;                  // cartas por mazo: se juegan todas
  const MANO = 3;                  // cartas en la mano
  const VENTAJA = 3;               // lo que suma vencer a la tierra de la carta rival
  const POR_TESORO = 1;            // lo que suma ser el tesoro de uno de tus Mitpets
  const EN_SU_CAMPO = 2;           // lo que suma la primera carta que cada lado juega en el campo de su tierra

  const PRACTICA = { id: '', nombre: 'Carta de práctica', nivel: 1, tierra: '', familia: '', practica: true };

  // La habilidad de cada familia. Lo que hace cada una está en `cuenta`, `resuelve` y `juega`.
  const HABILIDADES = {
    alas: { nombre: 'Vuelo', dice: 'Gana los empates.' },
    relojes: { nombre: 'Otra vez', dice: 'Después de jugarse vuelve a tu mazo (una vez por duelo).' },
    mochilas: { nombre: 'Carga', dice: 'Suma 1 mientras te queden cartas en la mano.' },
    luces: { nombre: 'Deslumbra', dice: 'La carta rival pierde 1 de fuerza.' },
    guias: { nombre: 'Rumbo', dice: 'En la siguiente ronda ves la carta del rival antes de elegir.' },
    instrumentos: { nombre: 'Ánimo', dice: 'Tu siguiente carta entra con 2 más.' },
    defensas: { nombre: 'Bloqueo', dice: 'La carta rival pierde su habilidad y su ventaja de tierra.' },
    juguetes: { nombre: 'Consuelo', dice: 'Si pierde la ronda, tu siguiente carta entra con 3 más.' },
    abrigos: { nombre: 'Aguante', dice: 'Si pierde por 1, la ronda queda en empate.' },
    oficios: { nombre: 'Maña', dice: 'Suma 2 si la carta rival es más rara que ella.' },
    joyas: { nombre: 'Suerte', dice: 'Suma 0, 1 o 2, al azar.' },
    // Esta familia no sale del catálogo: son los trofeos de la Copa (portal/src/copa/regalos.js).
    trofeos: { nombre: 'Ovación', dice: 'Suma 1 por cada hoja que lleves en el duelo, hasta 3.' },
  };
  const CARGA = 1, MANA = 2, SUERTE_A_LO_MAS = 2, DESLUMBRA = 1, ANIMO = 2, CONSUELO = 3, AGUANTE = 1, OVACION_A_LO_MAS = 3;

  // ------------------------------------------------------------------ las reglas

  /** La carta de una pieza (su ficha de base.js). */
  function cartaDe(ficha, esTesoro = false) {
    return { id: ficha.id, nombre: ficha.nombre, nivel: ficha.nivel, tierra: ficha.tierra, familia: ficha.familia, tesoro: !!esTesoro, ...(ficha.dibujo ? { dibujo: ficha.dibujo } : {}) };
  }

  /** El mazo con todas sus cartas: los huecos se llenan con cartas de práctica. */
  function completa(cartas) {
    return [...cartas, ...Array.from({ length: Math.max(0, MAZO - cartas.length) }, () => ({ ...PRACTICA }))];
  }

  const pesoDe = (cartas) => completa(cartas).reduce((suma, carta) => suma + carta.nivel, 0);

  /** ¿Ese mazo se puede jugar en una liga con ese tope de peso? */
  function cabe(cartas, tope) {
    return cartas.length <= MAZO && pesoDe(cartas) <= tope;
  }

  /**
   * Un buen mazo que cabe en ese tope. Reparte el peso parejo, porque se juegan todas las cartas y un mazo con una
   * sola carta enorme pierde las demás rondas: para cada lugar toma la carta más fuerte que no pase de lo que toca
   * por carta; entre iguales, la de la familia que menos lleva (más habilidades distintas) y los tesoros.
   */
  function armaSolo(cartas, tope) {
    const elegidas = [], libres = [...cartas], porFamilia = {};
    let peso = 0;
    while (elegidas.length < MAZO && libres.length) {
      const huecos = MAZO - elegidas.length, cabeHasta = tope - peso - (huecos - 1), porCarta = Math.floor((tope - peso) / huecos);
      const posibles = libres.filter((carta) => carta.nivel <= cabeHasta);
      if (!posibles.length) break;
      const alAlcance = posibles.filter((carta) => carta.nivel <= porCarta);
      // Si todas pasan de lo que toca, entra la más ligera; si no, la más fuerte de las que no pasan.
      const nivel = alAlcance.length ? Math.max(...alAlcance.map((carta) => carta.nivel)) : Math.min(...posibles.map((carta) => carta.nivel));
      const [elegida] = posibles.filter((carta) => carta.nivel === nivel).sort((una, otra) => (porFamilia[una.familia] | 0) - (porFamilia[otra.familia] | 0) ||
        (otra.tesoro ? 1 : 0) - (una.tesoro ? 1 : 0) || una.nombre.localeCompare(otra.nombre, 'es'));
      libres.splice(libres.indexOf(elegida), 1);
      elegidas.push(elegida);
      porFamilia[elegida.familia] = (porFamilia[elegida.familia] | 0) + 1;
      peso += elegida.nivel;
    }
    return elegidas;
  }

  /**
   * Las cartas de un rival, sacadas del catálogo (`fichas`): una por cada nivel de su lista, de preferencia de
   * sus familias y de su tierra, sin que una familia se repita de más. No usa el azar: siempre salen las mismas.
   */
  function mazoDe(rival, fichas, numeroDe) {
    const usadas = new Set(), veces = {};
    return rival.niveles.map((nivel) => {
      const nota = (ficha) => Math.abs(ficha.nivel - nivel) * 1000 - (rival.familias.includes(ficha.familia) ? 100 : 0) -
        (ficha.tierra === rival.tierra ? 50 : 0) + 60 * (veces[ficha.familia] | 0) + numeroDe(`${rival.clave}·${ficha.id}`) % 40;
      const elegida = fichas.filter((ficha) => !usadas.has(ficha.id)).reduce((mejor, ficha) => (nota(ficha) < nota(mejor) ? ficha : mejor));
      usadas.add(elegida.id);
      veces[elegida.familia] = (veces[elegida.familia] | 0) + 1;
      return cartaDe(elegida);
    });
  }

  /** Una copia revuelta de esas cartas. `azar` da números entre 0 y 1. */
  function baraja(cartas, azar) {
    const revueltas = cartas.map((carta) => ({ ...carta }));
    for (let lugar = revueltas.length - 1; lugar > 0; lugar--) {
      const otro = Math.floor(azar() * (lugar + 1));
      [revueltas[lugar], revueltas[otro]] = [revueltas[otro], revueltas[lugar]];
    }
    return revueltas;
  }

  /**
   * Reparte: cada lado queda con su mano, su mazo, sus puntos, lo que trae para su siguiente carta y si ve la del
   * otro. `enCasa` dice si ya jugó su carta en el campo de su tierra; `enJuego` son los puntos que vale la ronda: uno, más los que dejaron en la mesa los empates; `ultima`,
   * quién se llevó la ronda más reciente que tuvo ganador. `de` trae, si hay, la jugada con firma de cada lado
   * (firmas.js) y lo que suma su primera carta, y la tierra del campo: { yo: { firma, mas }, el: { firma, mas }, campo }.
   */
  function empieza(mias, suyas, azar, de = {}) {
    const lado = (cartas, { firma = null, mas = null } = {}) => {
      const mazo = baraja(completa(cartas), azar);
      return { mano: mazo.splice(0, MANO), mazo, puntos: 0, mas, ve: false, enCasa: false, firma, memoria: {} };
    };
    return { yo: lado(mias, de.yo), el: lado(suyas, de.el), campo: de.campo || '', ronda: 1, enJuego: 1, ultima: '', ganadoras: [] };
  }

  /** Las rondas que quedan por jugar: las que alcancen las cartas del que tenga menos. */
  const rondasQueQuedan = (duelo) => Math.min(duelo.yo.mano.length + duelo.yo.mazo.length, duelo.el.mano.length + duelo.el.mazo.length);

  /** La habilidad con la que juega una carta frente a otra: ninguna si la de enfrente la bloquea. */
  const habilidadDe = (carta, deEnfrente) => (carta.familia && deEnfrente.familia !== 'defensas' ? carta.familia : '');

  /** La fuerza con la que entra una carta, sumando por partes: [[por qué, cuánto], …]. */
  function cuenta(propia, deEnfrente, lado, vence) {
    const habilidad = habilidadDe(propia, deEnfrente);
    const partes = [['Fuerza', propia.nivel]];
    if (propia.tesoro) partes.push(['Tesoro de un Mitpet', POR_TESORO]);
    if (lado.mas) partes.push([lado.mas.por, lado.mas.cuanto]);
    partes.push(...(lado.porFirma || []));
    if (lado.campo && propia.tierra === lado.campo) partes.push(['En su campo', EN_SU_CAMPO]);
    if (deEnfrente.familia !== 'defensas' && vence(propia.tierra, deEnfrente.tierra)) partes.push(['Ventaja de tierra', VENTAJA]);
    if (habilidad === 'mochilas' && lado.enMano) partes.push(['Carga', CARGA]);
    if (habilidad === 'oficios' && deEnfrente.nivel > propia.nivel) partes.push(['Maña', MANA]);
    if (habilidad === 'joyas' && lado.dado) partes.push(['Suerte', lado.dado]);
    if (habilidad === 'trofeos' && lado.puntos) partes.push(['Ovación', Math.min(OVACION_A_LO_MAS, lado.puntos)]);
    if (habilidadDe(deEnfrente, propia) === 'luces') partes.push(['Deslumbrada', -DESLUMBRA]);
    return { habilidad, partes, fuerza: Math.max(0, partes.reduce((suma, [, cuanto]) => suma + cuanto, 0)) };
  }

  /**
   * Quién gana una ronda. `de.yo` y `de.el` traen lo de cada lado ({ mas, enMano: cartas que le quedan en la mano,
   * dado: lo que salió para Suerte, puntos: los que lleva, campo: la tierra que le suma, si todavía no lo aprovecha }; y, si hay jugadas con firma, porFirma: lo que le suman o
   * le quitan, y callada: si su carta juega sin habilidad). `de.vence(una, otra)` dice si una tierra vence a otra.
   * Devuelve la cuenta de cada lado, quién gana ('yo', 'el' o '' si empatan) y cómo ('vuelo', 'aguante' o '').
   */
  function resuelve(mia, suya, de) {
    const [laMia, laSuya] = [[mia, de.yo], [suya, de.el]].map(([carta, { callada }]) => (callada ? { ...carta, familia: '' } : carta));
    const yo = cuenta(laMia, laSuya, de.yo, de.vence), el = cuenta(laSuya, laMia, de.el, de.vence);
    let gana = yo.fuerza > el.fuerza ? 'yo' : el.fuerza > yo.fuerza ? 'el' : '', como = '';
    if (!gana && (yo.habilidad === 'alas') !== (el.habilidad === 'alas')) {
      gana = yo.habilidad === 'alas' ? 'yo' : 'el';
      como = 'vuelo';
    } else if (gana && (gana === 'yo' ? el : yo).habilidad === 'abrigos' && Math.abs(yo.fuerza - el.fuerza) <= AGUANTE) {
      gana = '';
      como = 'aguante';
    }
    return { yo, el, gana, como };
  }

  const LADOS = [['yo', 'el'], ['el', 'yo']];

  /** Lo que las firmas le hacen a la ronda: qué trae cada lado y si la rueda de las tierras gira al revés. */
  function conSusFirmas(duelo, cartas, dados) {
    const trae = {}, quedan = rondasQueQuedan(duelo);
    let alReves = false;
    for (const [quien] of LADOS) {
      const { mas, mano, puntos, enCasa } = duelo[quien];
      trae[quien] = { mas, enMano: Math.max(0, mano.length - 1), dado: dados[quien], puntos, campo: enCasa ? '' : duelo.campo, porFirma: [], callada: false };
    }
    for (const [quien, otro] of LADOS) {
      const { firma } = duelo[quien];
      if (!firma || !firma.antes) continue;
      const hace = firma.antes({ lado: duelo[quien], otro: duelo[otro], deEnfrente: cartas[otro], ronda: duelo.ronda, quedan });
      if (hace.suma) trae[quien].porFirma.push([firma.nombre, hace.suma]);
      if (hace.resta) trae[otro].porFirma.push([firma.nombre, -hace.resta]);
      if (hace.calla) trae[otro].callada = true;
      if (hace.alReves) alReves = true;
    }
    return { trae, alReves };
  }

  /**
   * Cómo quedaría esta ronda del duelo con esas dos cartas. No cambia nada: la usan `juega` y el rival que piensa qué
   * carta poner. `dados` es lo que salió para la Suerte de cada lado. Si una firma deshizo el resultado, `como` es
   * 'firma' y `deQuien` dice de qué lado fue.
   */
  function falla(duelo, mia, suya, vence, dados) {
    const { trae, alReves } = conSusFirmas(duelo, { yo: mia, el: suya }, dados);
    const fallo = resuelve(mia, suya, { ...trae, vence: alReves ? (una, otra) => vence(otra, una) : vence });
    for (const [quien, otro] of LADOS) {
      const { firma, memoria } = duelo[quien];
      fallo[quien].callada = trae[quien].callada;
      if (fallo.gana === otro && firma && firma.deshace && firma.deshace(memoria)) Object.assign(fallo, { gana: '', como: 'firma', deQuien: quien });
    }
    return fallo;
  }

  /** Suma algo a lo que un lado trae para su siguiente carta. */
  function dejaMas(lado, por, cuanto) {
    lado.mas = lado.mas ? { por: `${lado.mas.por} y ${por}`, cuanto: lado.mas.cuanto + cuanto } : { por, cuanto };
  }

  /**
   * Juega una ronda: saca de cada mano la carta elegida, la resuelve y deja el duelo listo para la siguiente
   * (puntos, lo que cada carta y cada firma dejan para después, y la carta que cada lado roba). Devuelve lo que pasó.
   */
  function juega(duelo, miLugar, suLugar, vence, azar) {
    const mia = duelo.yo.mano[miLugar], suya = duelo.el.mano[suLugar], cartas = { yo: mia, el: suya };
    const dado = () => Math.floor(azar() * (SUERTE_A_LO_MAS + 1));
    const fallo = falla(duelo, mia, suya, vence, { yo: dado(), el: dado() });
    duelo.yo.mano.splice(miLugar, 1);
    duelo.el.mano.splice(suLugar, 1);
    for (const [quien, otro] of LADOS) {
      const lado = duelo[quien], habilidad = fallo[quien].habilidad;
      lado.mas = habilidad === 'instrumentos' ? { por: 'Ánimo', cuanto: ANIMO } : habilidad === 'juguetes' && fallo.gana === otro ? { por: 'Consuelo', cuanto: CONSUELO } : null;
      lado.ve = habilidad === 'guias';
      lado.enCasa = lado.enCasa || (!!duelo.campo && cartas[quien].tierra === duelo.campo);
      fallo[quien].vuelve = habilidad === 'relojes' && !cartas[quien].volvio;
      if (fallo[quien].vuelve) lado.mazo.push({ ...cartas[quien], volvio: true });
      if (lado.mazo.length) lado.mano.push(lado.mazo.shift());
    }
    for (const [quien, otro] of LADOS) {
      const { firma, memoria } = duelo[quien];
      if (!firma || !firma.despues) continue;
      const deja = firma.despues({ memoria, deEnfrente: cartas[otro], gano: fallo.gana === quien, perdio: fallo.gana === otro, deshizo: fallo.deQuien === quien }) || {};
      if (deja.suma) dejaMas(duelo[quien], firma.nombre, deja.suma);
      if (deja.resta) dejaMas(duelo[otro], firma.nombre, -deja.resta);
    }
    if (duelo.yo.ve && duelo.el.ve) duelo.yo.ve = duelo.el.ve = false;      // los dos no pueden esperar a ver al otro
    const vale = duelo.enJuego;
    if (fallo.gana) {
      duelo[fallo.gana].puntos += vale;
      duelo.ultima = fallo.gana;
    }
    duelo.enJuego = fallo.gana ? 1 : vale + 1;
    if (fallo.gana === 'yo' && mia.id) duelo.ganadoras.push(mia.id);
    duelo.ronda++;
    return { mia, suya, vale, ...fallo };
  }

  /**
   * Cómo terminó el duelo: 'yo', 'el', 'empate' o '' si sigue. Se acaba antes si ya nadie puede alcanzar al otro.
   * Con los mismos puntos gana quien se llevó la última ronda con ganador; solo hay empate si ninguna ronda tuvo ganador.
   */
  function terminado(duelo) {
    const { yo, el } = duelo, quedan = rondasQueQuedan(duelo);
    if (quedan && Math.abs(yo.puntos - el.puntos) <= quedan + duelo.enJuego - 1) return '';
    return yo.puntos > el.puntos ? 'yo' : el.puntos > yo.puntos ? 'el' : duelo.ultima || 'empate';
  }

  /** Cómo se cuenta el final: el título y, si los puntos no lo explican solos, el porqué. */
  function comoTermino({ yo, el }, resultado, nombre) {
    if (resultado === 'empate') return { titulo: 'Empate', porque: 'Ninguna ronda tuvo ganador.' };
    if (yo.puntos === el.puntos) {
      return {
        titulo: resultado === 'yo' ? '¡Ganaste en el desempate!' : `Ganó ${nombre} en el desempate`,
        porque: `Quedaron ${yo.puntos} a ${el.puntos} y la última ronda con ganador fue ${resultado === 'yo' ? 'tuya' : `de ${nombre}`}.`,
      };
    }
    return { titulo: resultado === 'yo' ? `¡Ganaste ${yo.puntos} a ${el.puntos}!` : `Ganó ${nombre}, ${el.puntos} a ${yo.puntos}`, porque: '' };
  }

  /**
   * La carta que juega el rival (su lugar en la mano), según su astucia. Con 1 juega la que sea. Con 2 tira a la
   * más fuerte, con algo de capricho: se le gana guardando lo mejor para después. Con 3 lleva la cuenta de tu mazo:
   * supone que vas a jugar la más fuerte que te queda y pone la más barata que le gana; si ninguna le gana, suelta
   * la peor. Si `vista` trae tu carta (porque su Rumbo se la enseñó), cualquier rival juega así contra ella.
   */
  function eligeRival(duelo, astucia, vence, azar, vista = null) {
    const mano = duelo.el.mano, alAzar = () => Math.floor(azar() * mano.length);
    if (astucia <= 1 && !vista) return alAzar();
    const elMayor = (valores) => valores.indexOf(Math.max(...valores));
    const peso = (carta) => carta.nivel + (carta.tesoro ? POR_TESORO : 0);
    if (astucia === 2 && !vista) return elMayor(mano.map((carta) => peso(carta) + azar() * 3));
    const tuyas = [...duelo.yo.mano, ...duelo.yo.mazo];
    const tuya = vista || tuyas[elMayor(tuyas.map(peso))];
    const medio = SUERTE_A_LO_MAS / 2;
    const leGana = (carta) => falla(duelo, tuya, carta, vence, { yo: medio, el: medio }).gana === 'el';
    const ganadoras = mano.filter(leGana);
    // De las que ganan, la más barata; si ninguna gana, la peor de la mano.
    return elMayor(mano.map((carta) => (ganadoras.length && !ganadoras.includes(carta) ? -Infinity : -peso(carta))));
  }

  // ------------------------------------------------------------------ cómo se dibuja una carta

  tesoros.cartas = function (portal, base) {
    const escapa = portal.escapa, tierras = portal.tierras;
    const enCelular = window.matchMedia('(max-width:700px)');

    const ladoDelDibujo = () => (enCelular.matches ? 44 : 60);
    const escudo = (tierra) => (tierra ? `<img class="ts-escudo" src="img/escudos/esc-${tierra}-64.webp" width="26" height="26" alt="${escapa(tierras[tierra] || '')}" title="${escapa(tierras[tierra] || '')}">` : '');

    /** Lo que se ve en medio de la carta: el objeto, el dibujo propio de un trofeo o la estrella de las de práctica. */
    function suDibujo({ id, dibujo }) {
      if (dibujo) return `<img src="${escapa(dibujo)}" width="${ladoDelDibujo()}" height="${ladoDelDibujo()}" alt="" decoding="async">`;
      return id ? portal.icono(id, ladoDelDibujo()) : base.ic('estrella');
    }

    /**
     * Una carta boca arriba. El marco es de su rareza y el paisaje, de su tierra. `clase` puede decir «en-casa»: la carta
     * enseña lo que suma por jugar en el campo de su tierra.
     */
    function carta(laCarta, clase = '') {
      const habilidad = HABILIDADES[laCarta.familia], { tierra, nivel, nombre, tesoro, familia } = laCarta;
      return `<span class="ts-carta ${clase}" data-banda="${base.tono(nivel)}"${tierra ? ` data-tierra="${tierra}"` : ''}>` +
        `<span class="ts-carta-arriba"><b class="ts-fuerza" title="Fuerza">${nivel}</b>${escudo(tierra)}</span>` +
        `<span class="ts-carta-pieza">${suDibujo(laCarta)}</span>` +
        `<b class="ts-carta-nombre">${escapa(nombre)}${tesoro ? ' <span title="Tesoro de un Mitpet">★</span>' : ''}</b>` +
        `<span class="ts-carta-don">${habilidad ? `${base.dibujo(familia, 14)} ${habilidad.nombre}` : 'Sin habilidad'}</span></span>`;
    }

    const reves = (clase = '') => `<span class="ts-carta ts-reves ${clase}" role="img" aria-label="Carta boca abajo"></span>`;

    /**
     * Lo que se lee de una carta al elegirla: su fuerza, la tierra a la que vence y su habilidad. `campo` es la tierra
     * a la que hoy le suma el campo y `alReves`, si la rueda de las tierras gira al revés (la firma de Cosmo).
     */
    function leyenda(laCarta, { campo = '', alReves = false } = {}) {
      const habilidad = HABILIDADES[laCarta.familia], { RUEDA } = base, lugar = RUEDA.findIndex(([tierra]) => tierra === laCarta.tierra);
      const deMas = [laCarta.tesoro ? `+${POR_TESORO} por ser tesoro de un Mitpet` : '', campo && laCarta.tierra === campo ? `+${EN_SU_CAMPO} por ser la primera en su campo` : ''].filter(Boolean);
      let suTierra = ' No tiene tierra.';
      if (lugar >= 0) {
        const vencida = RUEDA[(lugar + (alReves ? RUEDA.length - 1 : 1)) % RUEDA.length][0], razon = alReves ? 'la rueda gira al revés' : RUEDA[lugar][1];
        suTierra = ` Es ${escapa(portal.enFrase('de', laCarta.tierra))}: suma ${VENTAJA} contra cartas ${escapa(portal.enFrase('de', vencida))} (${razon}).`;
      }
      return `<b>${escapa(laCarta.nombre)}</b> · fuerza ${laCarta.nivel}${deMas.length ? ` ${deMas.join(' y ')}` : ''}.${suTierra}` +
        (habilidad ? ` <b>${habilidad.nombre}:</b> ${habilidad.dice}` : ' Es una carta de práctica, sin habilidad.');
    }

    const estrellas = (cuantas, de) => `<span class="ts-nivel" role="img" aria-label="${cuantas} de ${de}">${'★'.repeat(cuantas)}${'☆'.repeat(de - cuantas)}</span>`;

    return { reglas: tesoros.cartas.reglas, escudo, carta, reves, leyenda, estrellas, enCelular };
  };

  tesoros.cartas.reglas = {
    MAZO, MANO, VENTAJA, POR_TESORO, EN_SU_CAMPO, PRACTICA, HABILIDADES,
    cartaDe, completa, pesoDe, cabe, armaSolo, mazoDe, baraja, empieza, cuenta, resuelve, conSusFirmas, falla, juega, rondasQueQuedan, terminado, comoTermino, eligeRival,
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
