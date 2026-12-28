// Mitopía · tesoros: el Duelo de tesoros (página duelo.html).
//
// Cada objeto de colección es una carta: su RAREZA da la fuerza (su nivel, de 1 a 11), su TIERRA el elemento (la
// rueda de base.js dice cuál vence a cuál: +3) y su FAMILIA la habilidad. Se juega con un mazo de seis cartas y
// tres en la mano; cada ronda los dos ponen una carta y la más fuerte se lleva el punto. Si empatan, el punto se
// queda en la mesa y la ronda siguiente vale uno más. Se juegan las seis y gana quien junte más puntos (si quedan
// iguales, quien se llevó la última ronda): por eso una carta enorme no basta, y elegir cuál va contra cuál decide.
//
// Los rivales son doce tenderos en tres ligas (rivales.js). Cada liga pone un tope al peso del mazo (la suma de los
// niveles), para que las piezas comunes también jueguen. A quien le faltan piezas se le prestan cartas de práctica.
//
// Arriba van las reglas, que no pintan nada ni tocan la partida (las usan las pruebas y la página «Tus tesoros»);
// abajo, la sala, el armado del mazo y la mesa. Se guarda en `clasico.tesoros`: `mazos` ({ liga: [ids] }) y `duelo`
// ({ vencidos: { rival: día }, dia, pagados, jugados, ganados, anotadas: { id: día } }).
//
// Usa de `portal`: partida, guarda, paga, cobraDelDia, experiencia, diario, avisa, icono, escapa, numero, uno, hoy, azar,
// termina y tierras.
// De `base`: pieza, mias, quienLaLleva, tesoroDe, guardado, anota, vence, familia, RUEDA, ventana y los textos.
(function (tesoros) {
  'use strict';

  const MAZO = 6;                  // cartas por mazo: se juegan todas
  const MANO = 3;                  // cartas en la mano
  const VENTAJA = 3;               // lo que suma vencer a la tierra de la carta rival
  const POR_TESORO = 1;            // lo que suma ser el tesoro de uno de tus Mitpets
  const PAGADOS_AL_DIA = 3;        // victorias repetidas que dan Mitopuntos cada día
  const EN_EL_MEDIDOR = 'duelo-de-tesoros';       // con este nombre anota el medidor del día lo que pagan esas victorias
  const PASAN = 3;                 // rivales de una liga que hay que vencer para abrir la siguiente
  const EXPERIENCIA = { yo: 3, el: 1, empate: 1 };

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
  };
  const CARGA = 1, MANA = 2, SUERTE_A_LO_MAS = 2, DESLUMBRA = 1, ANIMO = 2, CONSUELO = 3, AGUANTE = 1;

  // ------------------------------------------------------------------ las reglas

  /** La carta de una pieza (su ficha de base.js). */
  function cartaDe(ficha, esTesoro = false) {
    return { id: ficha.id, nombre: ficha.nombre, nivel: ficha.nivel, tierra: ficha.tierra, familia: ficha.familia, tesoro: !!esTesoro };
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
   * otro. `enJuego` son los puntos que vale la ronda: uno, más los que dejaron en la mesa los empates; `ultima`,
   * quién se llevó la ronda más reciente que tuvo ganador.
   */
  function empieza(mias, suyas, azar) {
    const lado = (cartas) => {
      const mazo = baraja(completa(cartas), azar);
      return { mano: mazo.splice(0, MANO), mazo, puntos: 0, mas: null, ve: false };
    };
    return { yo: lado(mias), el: lado(suyas), ronda: 1, enJuego: 1, ultima: '', ganadoras: [] };
  }

  /** La habilidad con la que juega una carta frente a otra: ninguna si la de enfrente la bloquea. */
  const habilidadDe = (carta, deEnfrente) => (carta.familia && deEnfrente.familia !== 'defensas' ? carta.familia : '');

  /** La fuerza con la que entra una carta, sumando por partes: [[por qué, cuánto], …]. */
  function cuenta(propia, deEnfrente, lado, vence) {
    const habilidad = habilidadDe(propia, deEnfrente);
    const partes = [['Fuerza', propia.nivel]];
    if (propia.tesoro) partes.push(['Tesoro de un Mitpet', POR_TESORO]);
    if (lado.mas) partes.push([lado.mas.por, lado.mas.cuanto]);
    if (deEnfrente.familia !== 'defensas' && vence(propia.tierra, deEnfrente.tierra)) partes.push(['Ventaja de tierra', VENTAJA]);
    if (habilidad === 'mochilas' && lado.enMano) partes.push(['Carga', CARGA]);
    if (habilidad === 'oficios' && deEnfrente.nivel > propia.nivel) partes.push(['Maña', MANA]);
    if (habilidad === 'joyas' && lado.dado) partes.push(['Suerte', lado.dado]);
    if (habilidadDe(deEnfrente, propia) === 'luces') partes.push(['Deslumbrada', -DESLUMBRA]);
    return { habilidad, partes, fuerza: Math.max(0, partes.reduce((suma, [, cuanto]) => suma + cuanto, 0)) };
  }

  /**
   * Quién gana una ronda. `de.yo` y `de.el` traen lo de cada lado ({ mas, enMano: cartas que le quedan en la mano,
   * dado: lo que salió para Suerte }) y `de.vence(una, otra)` dice si una tierra vence a otra. Devuelve la cuenta
   * de cada lado, quién gana ('yo', 'el' o '' si empatan) y cómo ('vuelo', 'aguante' o '').
   */
  function resuelve(mia, suya, de) {
    const yo = cuenta(mia, suya, de.yo, de.vence), el = cuenta(suya, mia, de.el, de.vence);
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

  /**
   * Juega una ronda: saca de cada mano la carta elegida, la resuelve y deja el duelo listo para la siguiente
   * (puntos, lo que cada carta deja para después y la carta que cada lado roba). Devuelve lo que pasó.
   */
  function juega(duelo, miLugar, suLugar, vence, azar) {
    const [mia] = duelo.yo.mano.splice(miLugar, 1), [suya] = duelo.el.mano.splice(suLugar, 1);
    const dado = () => Math.floor(azar() * (SUERTE_A_LO_MAS + 1));
    const fallo = resuelve(mia, suya, {
      vence,
      yo: { mas: duelo.yo.mas, enMano: duelo.yo.mano.length, dado: dado() },
      el: { mas: duelo.el.mas, enMano: duelo.el.mano.length, dado: dado() },
    });
    for (const [quien, carta] of [['yo', mia], ['el', suya]]) {
      const lado = duelo[quien], habilidad = fallo[quien].habilidad, perdio = fallo.gana && fallo.gana !== quien;
      lado.mas = habilidad === 'instrumentos' ? { por: 'Ánimo', cuanto: ANIMO } : habilidad === 'juguetes' && perdio ? { por: 'Consuelo', cuanto: CONSUELO } : null;
      lado.ve = habilidad === 'guias';
      fallo[quien].vuelve = habilidad === 'relojes' && !carta.volvio;
      if (fallo[quien].vuelve) lado.mazo.push({ ...carta, volvio: true });
      if (lado.mazo.length) lado.mano.push(lado.mazo.shift());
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

  /** Las rondas que quedan por jugar: las que alcancen las cartas del que tenga menos. */
  const rondasQueQuedan = (duelo) => Math.min(duelo.yo.mano.length + duelo.yo.mazo.length, duelo.el.mano.length + duelo.el.mazo.length);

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
    const leGana = (carta) => resuelve(tuya, carta, {
      vence,
      yo: { mas: duelo.yo.mas, enMano: Math.max(0, duelo.yo.mano.length - 1), dado: medio },
      el: { mas: duelo.el.mas, enMano: mano.length - 1, dado: medio },
    }).gana === 'el';
    const ganadoras = mano.filter(leGana);
    // De las que ganan, la más barata; si ninguna gana, la peor de la mano.
    return elMayor(mano.map((carta) => (ganadoras.length && !ganadoras.includes(carta) ? -Infinity : -peso(carta))));
  }

  /** Los Mitopuntos de una victoria: el premio de la liga la primera vez; después, el diario mientras queden pagos hoy. */
  function premioDe(liga, yaVencido, pagadosHoy) {
    if (!yaVencido) return liga.premio;
    return pagadosHoy < PAGADOS_AL_DIA ? liga.diario : 0;
  }

  // ------------------------------------------------------------------ la página

  tesoros.duelo = function (portal, base, publicado) {
    const zona = portal.uno('#duelo-dyn');
    if (!zona) return null;
    const { LIGAS, RIVALES } = publicado.rivales;
    const escapa = portal.escapa, tierras = portal.tierras;
    const enCelular = window.matchMedia('(max-width:700px)');
    let mesa = null;               // el duelo en curso: { rival, liga, duelo, fase, elegida, suLugar, fallo, final, recien }
    /** En la mesa, la criatura que te acompaña no pasea por la pantalla (como en los demás juegos): taparía tu mano. */
    const enLaMesa = (si) => document.body.classList.toggle('ts-en-la-mesa', si);

    // --- lo guardado

    function marcador() {
      const guardado = base.guardado().duelo;
      if (!guardado.vencidos || typeof guardado.vencidos !== 'object') guardado.vencidos = {};
      if (!guardado.anotadas || typeof guardado.anotadas !== 'object') guardado.anotadas = {};
      if (guardado.dia !== portal.hoy()) {
        guardado.dia = portal.hoy();
        guardado.pagados = 0;
      }
      return guardado;
    }

    const ligaDe = (rival) => LIGAS.find((liga) => liga.clave === rival.liga);
    const deLaLiga = (liga) => RIVALES.filter((rival) => rival.liga === liga.clave);
    const vencidosEn = (liga) => deLaLiga(liga).filter((rival) => marcador().vencidos[rival.clave]).length;
    /** Una liga se abre al vencer a tres rivales de la anterior. */
    const abierta = (liga) => liga.clave === LIGAS[0].clave || vencidosEn(LIGAS[LIGAS.indexOf(liga) - 1]) >= PASAN;

    /** Tus piezas que pueden jugar ahora, como cartas. */
    const misCartas = () => base.mias().filter((ficha) => !base.quienLaLleva(ficha.id)).map((ficha) => cartaDe(ficha, !!base.tesoroDe(ficha.id)));

    /** Tu mazo para una liga: el que armaste (sin las piezas que ya no tienes) o, si no has armado, el mejor que cabe. */
    function miMazo(liga) {
      const cartas = misCartas(), guardado = base.guardado().mazos[liga.clave];
      if (!Array.isArray(guardado)) return armaSolo(cartas, liga.peso);
      const armado = guardado.map((id) => cartas.find((carta) => carta.id === id)).filter(Boolean);
      return cabe(armado, liga.peso) ? armado : armaSolo(armado, liga.peso);
    }

    const mazoDelRival = (rival) => mazoDe(rival, Object.keys(portal.datos.acc).map(base.pieza), base.numeroDe);

    // --- las cartas

    const ladoDelDibujo = () => (enCelular.matches ? 44 : 60);
    const escudo = (tierra) => (tierra ? `<img class="ts-escudo" src="img/escudos/esc-${tierra}-64.webp" width="26" height="26" alt="${escapa(tierras[tierra] || '')}" title="${escapa(tierras[tierra] || '')}">` : '');

    /** Una carta boca arriba. */
    function carta(laCarta, clase = '') {
      const habilidad = HABILIDADES[laCarta.familia];
      return `<span class="ts-carta ${clase}" data-banda="${base.tono(laCarta.nivel)}"><span class="ts-carta-arriba"><b class="ts-fuerza" title="Fuerza">${laCarta.nivel}</b>${escudo(laCarta.tierra)}</span>` +
        `<span class="ts-carta-pieza">${laCarta.id ? portal.icono(laCarta.id, ladoDelDibujo()) : base.ic('estrella')}</span>` +
        `<b class="ts-carta-nombre">${escapa(laCarta.nombre)}${laCarta.tesoro ? ' <span title="Tesoro de un Mitpet">★</span>' : ''}</b>` +
        `<span class="ts-carta-don">${habilidad ? `${base.dibujo(laCarta.familia, 14)} ${habilidad.nombre}` : 'Sin habilidad'}</span></span>`;
    }

    const reves = (clase = '') => `<span class="ts-carta ts-reves ${clase}" role="img" aria-label="Carta boca abajo"></span>`;

    /** Lo que se lee de una carta al elegirla: su fuerza, su tierra con la que vence y su habilidad. */
    function leyenda(laCarta) {
      const habilidad = HABILIDADES[laCarta.familia], lugar = base.RUEDA.findIndex(([tierra]) => tierra === laCarta.tierra);
      const [, razon] = lugar >= 0 ? base.RUEDA[lugar] : [];
      const vencida = lugar >= 0 ? base.RUEDA[(lugar + 1) % base.RUEDA.length][0] : '';
      return `<b>${escapa(laCarta.nombre)}</b> · fuerza ${laCarta.nivel}${laCarta.tesoro ? ` +${POR_TESORO} por ser tesoro de un Mitpet` : ''}.` +
        (vencida ? ` Es ${escapa(portal.enFrase('de', laCarta.tierra))}: suma ${VENTAJA} contra cartas ${escapa(portal.enFrase('de', vencida))} (${razon}).` : ' No tiene tierra.') +
        (habilidad ? ` <b>${habilidad.nombre}:</b> ${habilidad.dice}` : ' Es una carta de práctica, sin habilidad.');
    }

    const retrato = (rival, lado) => `<img class="ts-retrato" src="img/tenderos22/${rival.clave}-retrato.webp" width="${lado}" height="${lado}" alt="${escapa(rival.nombre)}" loading="lazy">`;
    /** «De la Floristería», «Del Banco». */
    const deDonde = (local) => escapa(local.startsWith('el ') ? `Del ${local.slice(3)}` : `De ${local}`);
    const estrellas = (cuantas, de) => `<span class="ts-nivel" role="img" aria-label="${cuantas} de ${de}">${'★'.repeat(cuantas)}${'☆'.repeat(de - cuantas)}</span>`;

    // --- la sala

    function tarjetaDelRival(rival, liga, sePuede) {
      const vencido = marcador().vencidos[rival.clave];
      return `<li class="ts-rival${vencido ? ' vencido' : ''}">${retrato(rival, 96)}<div><b class="ts-nombre">${escapa(rival.nombre)}</b>` +
        `<small>${deDonde(rival.local)} · ${escudo(rival.tierra)} ${escapa(tierras[rival.tierra])} · astucia ${estrellas(rival.astucia, 3)}</small>` +
        `<p class="ts-dicho">«${escapa(rival.saluda)}»</p>` +
        `<p class="ts-rival-pie">${vencido ? `<span class="ts-vencido">Vencido el ${base.fechaLarga(vencido)}</span>` : `<span class="ts-premio">Premio: ${portal.numero(liga.premio)} MP</span>`}` +
        `<button type="button" class="chico gris ts-ve-mazo" data-rival="${rival.clave}">Ver su mazo</button>` +
        (sePuede ? `<button type="button" class="chico verde-b ts-reta" data-rival="${rival.clave}">${vencido ? 'Revancha' : 'Retar'}</button>` : '') + '</p></div></li>';
    }

    function pintaSala() {
      enLaMesa(false);
      const elMarcador = marcador(), cartas = misCartas();
      const ligas = LIGAS.map((liga, lugar) => {
        const seAbre = abierta(liga), mazo = miMazo(liga);
        const candado = seAbre ? '' : `<p class="ts-novedad">Se abre al vencer a ${PASAN} rivales de la ${escapa(LIGAS[lugar - 1].nombre)} (llevas ${vencidosEn(LIGAS[lugar - 1])}).</p>`;
        const tuMazo = seAbre ? `<p class="ts-tu-mazo"><span>Tu mazo para esta liga: <b>${mazo.length} ${mazo.length === 1 ? 'carta tuya' : 'cartas tuyas'}</b>` +
          `${mazo.length < MAZO ? ` y ${MAZO - mazo.length} de práctica` : ''} · peso <b>${pesoDe(mazo)}</b> de ${liga.peso}</span>` +
          `<button type="button" class="chico azul ts-arma" data-liga="${liga.clave}">Armar mi mazo</button></p>` : '';
        return `<div class="caja ts-liga${seAbre ? '' : ' cerrada'}"><h2>${base.ic('trofeo')} ${escapa(liga.nombre)} <small>${vencidosEn(liga)} de ${deLaLiga(liga).length} vencidos</small></h2>` +
          `<div class="in">${candado}${tuMazo}<ul class="ts-rivales">${deLaLiga(liga).map((rival) => tarjetaDelRival(rival, liga, seAbre)).join('')}</ul></div></div>`;
      }).join('');
      const pagos = PAGADOS_AL_DIA - (elMarcador.pagados | 0);
      zona.innerHTML = `<details class="ts-como"><summary>Cómo se juega</summary><ol><li>Armas un mazo de ${MAZO} cartas con tus objetos. Cada liga pone un tope al peso del mazo, que es la suma de las fuerzas.</li>` +
        `<li>Empiezas con ${MANO} cartas en la mano. Cada ronda tú y tu rival ponen una carta a la vez y la más fuerte gana un punto.</li>` +
        `<li>La tierra de tu carta suma ${VENTAJA} si vence a la de la carta rival, y cada familia tiene su habilidad.</li>` +
        '<li>Si empatan, el punto se queda en la mesa y la ronda siguiente vale uno más.</li>' +
        `<li>Se juegan las ${MAZO} cartas y gana el duelo quien junte más puntos. Si quedan iguales, gana quien se llevó la última ronda con ganador.</li></ol>` +
        '<p><a href="tesoros.html#familias">Ver las once habilidades y la rueda de las tierras</a></p></details>' +
        (cartas.length ? '' : '<p class="ts-novedad">Todavía no tienes objetos de colección: jugarás con cartas de práctica. Los objetos se consiguen en la Tienda de Magia, en las tiendas de cada tierra y en las expediciones.</p>') +
        `<p class="ts-nota centro">Duelos jugados: ${elMarcador.jugados | 0} · ganados: ${elMarcador.ganados | 0}. Vencer a un rival por primera vez da el premio de su liga; ` +
        `después, las ${PAGADOS_AL_DIA} primeras victorias del día dan Mitopuntos, que entran a tu medidor de los juegos ` +
        `(hoy te ${pagos === 1 ? 'queda 1' : `quedan ${Math.max(0, pagos)}`}).</p>${ligas}`;
    }

    function veMazo(rival) {
      const lugar = base.RUEDA.findIndex(([tierra]) => tierra === rival.tierra);
      const leGana = base.RUEDA[(lugar + base.RUEDA.length - 1) % base.RUEDA.length];
      base.ventana(`El mazo de ${escapa(rival.nombre)}`,
        `<p class="ts-nota">Casi todas sus cartas son <b>${escapa(portal.enFrase('de', rival.tierra))}</b>. Les ganan las <b>${escapa(portal.enFrase('de', leGana[0]))}</b>: ${leGana[1]}.</p>` +
        `<ul class="ts-abanico">${mazoDelRival(rival).map((laCarta) => `<li>${carta(laCarta)}</li>`).join('')}</ul>`, 'ts-ventana-mazo');
    }

    // --- armar el mazo

    function armaMazo(liga) {
      const cartas = misCartas().sort((una, otra) => otra.nivel - una.nivel || una.nombre.localeCompare(otra.nombre, 'es'));
      if (!cartas.length) {
        base.ventana('Armar mi mazo', '<p class="ts-vacio">Todavía no tienes objetos de colección. Mientras tanto juegas con cartas de práctica.</p>' +
          '<div class="ts-pie"><span></span><a class="btn verde-b" href="boutique.html">Ir a la Tienda de Magia</a></div>');
        return;
      }
      let elegidas = miMazo(liga).map((laCarta) => laCarta.id);
      const marco = base.ventana(`Tu mazo · ${escapa(liga.nombre)}`,
        `<p class="ts-nota">Toca las cartas que van en tu mazo: hasta ${MAZO}, y que su peso no pase de ${liga.peso}. Lo que falte se llena con cartas de práctica (fuerza 1).</p>` +
        `<ul class="ts-abanico ts-elige">${cartas.map((laCarta) => `<li><button type="button" class="ts-plano ts-naipe" data-id="${escapa(laCarta.id)}">${carta(laCarta)}</button></li>`).join('')}</ul>` +
        '<div class="ts-pie"><span class="ts-peso" role="status"></span><span class="ts-pie-botones"><button type="button" class="chico gris ts-solo">Armarlo solo</button><button type="button" class="chico verde-b ts-listo">Listo</button></span></div>', 'ts-ventana-mazo');
      const peso = marco.querySelector('.ts-peso');
      const deLasElegidas = () => elegidas.map((id) => cartas.find((laCarta) => laCarta.id === id));
      const marca = (aviso = '') => {
        for (const boton of marco.querySelectorAll('.ts-naipe')) {
          const va = elegidas.includes(boton.dataset.id);
          boton.classList.toggle('elegida', va);
          boton.setAttribute('aria-pressed', String(va));
        }
        peso.innerHTML = aviso ? `<b class="ts-efecto">${aviso}</b>` : `<b>${elegidas.length}</b> de ${MAZO} cartas · peso <b>${pesoDe(deLasElegidas())}</b> de ${liga.peso}`;
      };
      marco.addEventListener('click', (toque) => {
        const boton = toque.target.closest('.ts-naipe');
        if (boton) {
          const id = boton.dataset.id;
          if (elegidas.includes(id)) {
            elegidas = elegidas.filter((otro) => otro !== id);
            marca();
          } else if (elegidas.length >= MAZO) {
            marca(`El mazo ya tiene sus ${MAZO} cartas: quita una para meter otra.`);
          } else if (!cabe(deLasElegidas().concat(cartas.find((laCarta) => laCarta.id === id)), liga.peso)) {
            marca(`Con esa carta el mazo pesaría más de ${liga.peso}.`);
          } else {
            elegidas.push(id);
            marca();
          }
        } else if (toque.target.closest('.ts-solo')) {
          elegidas = armaSolo(cartas, liga.peso).map((laCarta) => laCarta.id);
          marca();
        } else if (toque.target.closest('.ts-listo')) {
          base.guardado().mazos[liga.clave] = elegidas;
          portal.guarda();
          marco.close();
          pintaSala();
        }
      });
      marca();
    }

    // --- la mesa

    function reta(rival) {
      const liga = ligaDe(rival);
      mesa = { rival, liga, duelo: empieza(miMazo(liga), mazoDelRival(rival), Math.random), fase: 'elige', elegida: -1, suLugar: -1, fallo: null, final: null, recien: false };
      portal.empieza('duelo');
      preparaLaRonda();
      pintaMesa();
      zona.scrollIntoView({ block: 'start' });
    }

    /** Si tu Rumbo te deja ver su carta, el rival la decide desde ahora. */
    function preparaLaRonda() {
      mesa.elegida = -1;
      mesa.suLugar = mesa.duelo.yo.ve ? eligeRival(mesa.duelo, mesa.rival.astucia, base.vence, Math.random) : -1;
    }

    const puntos = (cuantos) => `<span class="ts-puntos"><b>${cuantos}</b><small>${cuantos === 1 ? 'punto' : 'puntos'}</small></span>`;
    const laCuenta = (deUnLado) => `<ul class="ts-cuenta">${deUnLado.partes.map(([porQue, cuanto], lugar) => `<li><span>${porQue}</span><b>${lugar && cuanto > 0 ? '+' : ''}${cuanto}</b></li>`).join('')}` +
      `<li class="ts-total"><span>Total</span><b>${deUnLado.fuerza}</b></li></ul>`;

    /** Lo que se cuenta al terminar una ronda: quién ganó y lo que cada carta dejó para después. */
    function cronica(fallo) {
      const { rival } = mesa, renglones = [];
      if (fallo.como === 'vuelo') renglones.push(fallo.gana === 'yo' ? 'Empataron en fuerza, y tus alas ganan los empates.' : `Empataron en fuerza, y las alas de ${escapa(rival.nombre)} ganan los empates.`);
      if (fallo.como === 'aguante') renglones.push('Faltó muy poco: el abrigo aguantó y la ronda queda en empate.');
      if (!fallo.gana && !terminado(mesa.duelo)) renglones.push(`El punto se queda en la mesa: la siguiente ronda vale ${mesa.duelo.enJuego}.`);
      for (const [quien, deQuien, laCarta] of [['yo', 'Tu', fallo.mia], ['el', 'Su', fallo.suya]]) {
        const lado = mesa.duelo[quien];
        if (laCarta.familia === 'defensas') renglones.push(`${deQuien} ${base.enFrase(escapa(laCarta.nombre))} bloqueó la habilidad y la ventaja de tierra de la carta de enfrente.`);
        if (lado.mas) renglones.push(`${lado.mas.por}: ${quien === 'yo' ? 'tu' : 'su'} siguiente carta entra con ${lado.mas.cuanto} más.`);
        if (lado.ve) renglones.push(quien === 'yo' ? 'Rumbo: en la siguiente ronda ves su carta antes de elegir.' : `Rumbo: en la siguiente ronda ${escapa(rival.nombre)} elige después de ver tu carta.`);
        if (fallo[quien].vuelve) renglones.push(`Otra vez: ${deQuien.toLowerCase()} ${base.enFrase(escapa(laCarta.nombre))} vuelve al mazo.`);
      }
      return renglones.map((renglon) => `<li>${renglon}</li>`).join('');
    }

    function pintaMesa() {
      enLaMesa(true);
      const { rival, duelo, fase, fallo, final } = mesa;
      const entra = mesa.recien ? 'ts-entra' : '';
      mesa.recien = false;
      const suCarta = fase === 'fallo' ? carta(fallo.suya, entra) : mesa.suLugar >= 0 ? carta(duelo.el.mano[mesa.suLugar]) : reves();
      const miCarta = fase === 'fallo' ? carta(fallo.mia, entra) : '<span class="ts-carta ts-hueco">Tu carta</span>';
      const vale = (cuanto) => (cuanto > 1 ? ` (vale ${cuanto} puntos)` : '');
      const titulo = fase !== 'fallo' ? `Ronda ${duelo.ronda} de ${duelo.ronda - 1 + rondasQueQuedan(duelo)}${vale(duelo.enJuego)}` :
        fallo.gana === 'yo' ? `¡Ganas la ronda!${vale(fallo.vale)}` : fallo.gana === 'el' ? `La ronda es de ${escapa(rival.nombre)}${vale(fallo.vale)}` : 'Empate';
      let abajo;
      if (final) {
        abajo = `<div class="ts-final ${final.resultado}">${retrato(rival, 72)}<div><h3>${final.titulo}</h3>${final.porque ? `<p>${final.porque}</p>` : ''}<p class="ts-dicho">«${escapa(final.dicho)}»</p>` +
          `<p class="ts-ganado">${final.premio}</p><p class="ts-final-botones"><button type="button" class="chico gris ts-sale">Volver a la sala</button><button type="button" class="chico verde-b ts-reta" data-rival="${rival.clave}">Revancha</button></p></div></div>`;
      } else if (fase === 'fallo') {
        abajo = `<ul class="ts-cronica">${cronica(fallo)}</ul><p class="centro"><button type="button" class="verde-b ts-sigue">${terminado(duelo) ? 'Ver el resultado' : 'Siguiente ronda'}</button></p>`;
      } else {
        const elegida = mesa.elegida >= 0 ? duelo.yo.mano[mesa.elegida] : null;
        abajo = `<p class="ts-mano-rotulo">Tu mano${duelo.yo.mas ? ` · <b>${duelo.yo.mas.por}: tu carta entra con ${duelo.yo.mas.cuanto} más</b>` : ''}</p>` +
          `<ul class="ts-mano">${duelo.yo.mano.map((laCarta, lugar) => `<li><button type="button" class="ts-plano ts-naipe${lugar === mesa.elegida ? ' elegida' : ''}" data-lugar="${lugar}" aria-pressed="${lugar === mesa.elegida}">${carta(laCarta)}</button></li>`).join('')}</ul>` +
          `<div class="ts-detalle" role="status">${elegida ? `<p>${leyenda(elegida)}</p><button type="button" class="verde-b ts-juega">Jugar esta carta</button>` : '<p>Toca una carta de tu mano para ver lo que hace.</p>'}</div>`;
      }
      zona.innerHTML = `<div class="ts-mesa" data-fase="${final ? 'final' : fase}">` +
        `<div class="ts-lado">${retrato(rival, 56)}<span><b class="ts-nombre">${escapa(rival.nombre)}</b><small>${duelo.el.mano.length} en la mano · ${duelo.el.mazo.length} en el mazo${duelo.el.mas ? ` · ${duelo.el.mas.por} +${duelo.el.mas.cuanto}` : ''}</small></span>${puntos(duelo.el.puntos)}</div>` +
        `<div class="ts-tapete"><h3 class="ts-ronda${fase === 'fallo' && fallo.gana ? ` ${fallo.gana}` : ''}">${titulo}</h3>` +
        `<div class="ts-jugadas"><div class="ts-jugada">${suCarta}${fase === 'fallo' ? laCuenta(fallo.el) : `<small>${mesa.suLugar >= 0 ? 'Rumbo: esta es la carta que va a jugar.' : `${escapa(rival.nombre)} ya eligió.`}</small>`}</div>` +
        `<span class="ts-contra" aria-hidden="true">contra</span>` +
        `<div class="ts-jugada">${miCarta}${fase === 'fallo' ? laCuenta(fallo.yo) : '<small>Elige una carta de tu mano.</small>'}</div></div></div>` +
        `<div class="ts-lado ts-mio"><span><b class="ts-nombre">Tú</b><small>${duelo.yo.mano.length} en la mano · ${duelo.yo.mazo.length} en el mazo</small></span>${puntos(duelo.yo.puntos)}` +
        `${final ? '' : '<button type="button" class="chico gris ts-sale">Dejar el duelo</button>'}</div>${abajo}</div>`;
    }

    function juegaLaRonda() {
      const { duelo, rival } = mesa;
      const suLugar = mesa.suLugar >= 0 ? mesa.suLugar : eligeRival(duelo, rival.astucia, base.vence, Math.random, duelo.el.ve ? duelo.yo.mano[mesa.elegida] : null);
      mesa.fallo = juega(duelo, mesa.elegida, suLugar, base.vence, Math.random);
      mesa.fase = 'fallo';
      mesa.recien = true;              // las dos cartas se voltean solo la primera vez que se pintan
      pintaMesa();
    }

    function sigue() {
      const resultado = terminado(mesa.duelo);
      if (resultado) {
        termina(resultado);
      } else {
        mesa.fase = 'elige';
        preparaLaRonda();
      }
      pintaMesa();
    }

    /**
     * Paga una victoria. La primera contra cada rival da el premio de su liga, una sola vez. Las repetidas dan el
     * premio diario, que entra al medidor del día de los juegos y por eso puede pagarse a medias o no caber.
     * Devuelve lo que se le dice al jugador.
     */
    function cobraLaVictoria(liga, yaVencido, elMarcador) {
      const premio = premioDe(liga, yaVencido, elMarcador.pagados | 0);
      if (!yaVencido) {
        portal.paga(premio);
        return `Ganaste <b>${portal.numero(premio)} MP</b> por vencerle por primera vez.`;
      }
      if (!premio) return 'Hoy ya cobraste tus victorias del día: esta fue por el gusto de jugar.';
      const pagado = portal.cobraDelDia(EN_EL_MEDIDOR, premio);
      if (!pagado) return 'Tu medidor de hoy ya está lleno: esta victoria fue por el gusto de jugar.';
      elMarcador.pagados = (elMarcador.pagados | 0) + 1;
      return `Ganaste <b>${portal.numero(pagado)} MP</b>${pagado < premio ? ', lo que le faltaba a tu medidor de hoy' : ''}.`;
    }

    /** Cierra el duelo: premio, marcador, experiencia y la bitácora de las legendarias que ganaron una ronda. */
    function termina(resultado) {
      const { rival, liga, duelo } = mesa, elMarcador = marcador(), yaVencido = !!elMarcador.vencidos[rival.clave];
      elMarcador.jugados = (elMarcador.jugados | 0) + 1;
      portal.termina('duelo');
      let loGanado = 'No hay premio esta vez, pero la revancha es gratis.';
      if (resultado === 'yo') {
        loGanado = cobraLaVictoria(liga, yaVencido, elMarcador);
        if (!yaVencido) {
          elMarcador.vencidos[rival.clave] = portal.hoy();
          portal.diario(`Vencí a ${rival.nombre} en el Duelo de tesoros.`);
        }
        elMarcador.ganados = (elMarcador.ganados | 0) + 1;
        for (const id of new Set(duelo.ganadoras)) {
          if (elMarcador.anotadas[id] !== portal.hoy() && base.hoja(id)) {
            elMarcador.anotadas[id] = portal.hoy();
            base.anota(id, 'duelo', rival.nombre);
          }
        }
      }
      const avisos = portal.experiencia(EXPERIENCIA[resultado]);
      portal.guarda();
      mesa.final = {
        resultado,
        ...comoTermino(duelo, resultado, escapa(rival.nombre)),
        dicho: resultado === 'yo' ? rival.pierde : resultado === 'el' ? rival.gana : 'Quedamos a mano. La siguiente lo decide.',
        premio: loGanado + (avisos.length ? ` ${avisos.map(escapa).join(' ')}` : ''),
      };
    }

    zona.addEventListener('click', (toque) => {
      const boton = toque.target.closest('button');
      if (!boton) return;
      const rival = RIVALES.find((uno) => uno.clave === boton.dataset.rival);
      if (boton.matches('.ts-reta') && rival) reta(rival);
      else if (boton.matches('.ts-ve-mazo') && rival) veMazo(rival);
      else if (boton.matches('.ts-arma')) armaMazo(LIGAS.find((liga) => String(liga.clave) === boton.dataset.liga));
      else if (boton.matches('.ts-naipe') && mesa && mesa.fase === 'elige') {
        mesa.elegida = +boton.dataset.lugar;
        pintaMesa();
        zona.querySelector('.ts-juega').focus({ preventScroll: true });
        // En celular «Jugar esta carta» queda bajo la barra de abajo: la página se acerca lo justo para verlo.
        zona.querySelector('.ts-detalle').scrollIntoView({ block: 'nearest' });
      } else if (boton.matches('.ts-juega') && mesa && mesa.elegida >= 0) juegaLaRonda();
      else if (boton.matches('.ts-sigue') && mesa) sigue();
      else if (boton.matches('.ts-sale')) {
        mesa = null;
        pintaSala();
      }
    });
    enCelular.addEventListener('change', () => (mesa ? pintaMesa() : pintaSala()));
    pintaSala();
    return { pintaSala };
  };

  tesoros.duelo.reglas = {
    MAZO, MANO, VENTAJA, POR_TESORO, PAGADOS_AL_DIA, PASAN, PRACTICA, HABILIDADES,
    cartaDe, completa, pesoDe, cabe, armaSolo, mazoDe, baraja, empieza, cuenta, resuelve, juega, rondasQueQuedan, terminado, comoTermino, eligeRival, premioDe,
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
