// Mitopía · tesoros: el Duelo de tesoros (página duelo.html).
//
// Aquí está la sala: las ligas, el campo donde se juega y tu lugar en la afición. Las reglas están en cartas.js; tu mazo,
// en mazos.js, y el tablero, en mesa.js. Los rivales son doce tenderos en tres ligas (rivales.js) y Los Diez de la Copa
// del Gran Árbol en la Liga Nacional (copa/combatientes.js). Cada liga pone un tope al peso del mazo, para que las piezas
// comunes también jueguen.
//
// Se guarda en `clasico.tesoros.duelo`: { vencidos: { rival: día }, dia, pagados, jugados, ganados, campo: el que
// elegiste ('' es la casa del rival), anotadas: { id: día } }.
//
// Usa de `portal`: guarda, paga, cobraDelDia, experiencia, diario, escapa, numero, uno, hoy, empieza, termina, tierras y
// copa. De `base`: guardado, anota, hoja, ic, fechaLarga, deDonde y conMayuscula.
(function (tesoros) {
  'use strict';

  const PAGADOS_AL_DIA = 3;        // victorias repetidas que dan Mitopuntos cada día
  const EN_EL_MEDIDOR = 'duelo-de-tesoros';       // con este nombre anota el medidor del día lo que pagan esas victorias
  const PASAN = 3;                 // rivales de una liga que hay que vencer para abrir la siguiente
  const EXPERIENCIA = { yo: 3, el: 1, empate: 1 };
  const EN_EL_CIELO = 'cielo';     // el campo que no es de ninguna tierra, como se guarda

  // Tu lugar en la Fronda, la afición del Duelo: [victorias que pide, cómo se llama]. Crece como el Gran Árbol.
  const RANGOS = [[0, 'Semilla'], [1, 'Brote'], [5, 'Ramita'], [12, 'Rama'], [25, 'Tronco'], [50, 'Copa']];

  /** Los Mitopuntos de una victoria: el premio de la liga la primera vez; después, el diario mientras queden pagos hoy. */
  function premioDe(liga, yaVencido, pagadosHoy) {
    if (!yaVencido) return liga.premio;
    return pagadosHoy < PAGADOS_AL_DIA ? liga.diario : 0;
  }

  /** El rango de quien lleva esas victorias y lo que le falta para el siguiente: { nombre, lugar, faltan, sigue }. */
  function rangoDe(victorias) {
    const lugar = RANGOS.reduce((ultimo, [pide], cual) => (victorias >= pide ? cual : ultimo), 0), siguiente = RANGOS[lugar + 1];
    return { nombre: RANGOS[lugar][1], lugar, faltan: siguiente ? siguiente[0] - victorias : 0, sigue: siguiente ? siguiente[1] : '' };
  }

  tesoros.duelo = function (portal, base, publicado) {
    const zona = portal.uno('#duelo-dyn');
    if (!zona) return null;
    const { LIGAS, NACIONAL, RIVALES } = publicado.rivales, { escudo, estrellas, reglas } = publicado.cartas;
    const { campos, mazos, mesa, combatientes } = publicado, { MAZO, MANO, VENTAJA, EN_SU_CAMPO } = reglas;
    const escapa = portal.escapa, tierras = portal.tierras;

    // --- quiénes juegan

    const retrato = (rival, lado) => `<img class="ts-retrato" src="img/tenderos22/${rival.clave}-retrato.webp" width="${lado}" height="${lado}" alt="${escapa(rival.nombre)}" loading="lazy">`;
    const astucia = (rival) => `astucia ${estrellas(rival.astucia, 3)}`;

    // Los tenderos y Los Diez, con lo mismo de cada quien: su cara, su liga, sus cartas y dónde juega en casa.
    const TENDEROS = RIVALES.map((rival) => ({
      ...rival, liga: LIGAS.find((liga) => liga.clave === rival.liga), cara: (lado) => retrato(rival, lado), bajo: astucia(rival), mazo: () => mazos.mazoDelRival(rival),
    }));
    const LOS_DIEZ = combatientes.DIEZ.map((rival) => ({
      ...rival, liga: NACIONAL, cara: (lado) => combatientes.cara(rival, lado), bajo: `<b>${rival.firma.nombre}</b>`, mazo: () => combatientes.mazo(rival.clave, NACIONAL.peso, NACIONAL.ronda),
    }));
    const TODOS = [...TENDEROS, ...LOS_DIEZ];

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

    const deLaLiga = (liga) => TODOS.filter((rival) => rival.liga === liga);
    const vencidosEn = (liga) => deLaLiga(liga).filter((rival) => marcador().vencidos[rival.clave]).length;
    /** Una liga se abre al vencer a tres rivales de la anterior; la primera y la Nacional están abiertas siempre. */
    const abierta = (liga) => liga === NACIONAL || liga === LIGAS[0] || vencidosEn(LIGAS[LIGAS.indexOf(liga) - 1]) >= PASAN;

    /** La tierra del campo donde se juega contra ese rival: la que elegiste o, si no, la suya. */
    function campoContra(rival) {
      const { campo = '' } = marcador();
      return campo === EN_EL_CIELO ? '' : campo || rival.tierra;
    }

    // --- la sala

    function tuLugar() {
      const { jugados = 0, ganados = 0 } = marcador(), rango = rangoDe(ganados);
      return `<div class="ts-tu-lugar"><img src="img/duelo/emblema.webp" width="120" height="120" alt="Emblema del Duelo de tesoros"><div><p class="ts-grito">Cada tesoro cuenta</p>` +
        `<p>En la Fronda eres <b>${rango.nombre}</b>. Duelos jugados: ${jugados} · ganados: ${ganados}.${rango.sigue ? ` Con ${rango.faltan} ${rango.faltan === 1 ? 'victoria' : 'victorias'} más llegas a ${rango.sigue}.` : ''}</p>` +
        `<ol class="ts-rangos" aria-label="Los rangos de la Fronda">${RANGOS.map(([pide, nombre], lugar) => `<li class="${lugar <= rango.lugar ? 'tuyo' : ''}"${lugar === rango.lugar ? ' aria-current="true"' : ''}><b>${nombre}</b><small>${pide}</small></li>`).join('')}</ol></div></div>`;
    }

    const comoSeJuega = () => `<details class="ts-como"><summary>Cómo se juega</summary><ol><li>Armas un mazo de ${MAZO} cartas con tus objetos. Cada liga pone un tope al peso del mazo, que es la suma de las fuerzas.</li>` +
      `<li>Empiezas con ${MANO} cartas en la mano. Cada ronda tú y tu rival ponen una carta a la vez en la Mesa Raíz y la más fuerte gana una hoja dorada.</li>` +
      `<li>La tierra de tu carta suma ${VENTAJA} si vence a la de la carta rival, y cada familia tiene su habilidad.</li>` +
      `<li>Cada campo es de una tierra: la primera carta de esa tierra que pongas suma ${EN_SU_CAMPO}. A tu rival también.</li>` +
      '<li>Si empatan, la hoja se queda en la mesa y la ronda siguiente vale una más.</li>' +
      `<li>Se juegan las ${MAZO} cartas y gana el duelo quien junte más hojas. Si quedan iguales, gana quien se llevó la última ronda con ganador.</li></ol>` +
      '<p><a href="tesoros.html#familias">Ver las once habilidades y la rueda de las tierras</a></p></details>';

    /** Los campos para escoger, cada uno con su ilustración entera. */
    function losCampos() {
      const { campo = '' } = marcador();
      const opcion = (clave, nombre, dibujo) => `<li><button type="button" class="ts-plano ts-elige-campo${clave === campo ? ' elegida' : ''}" data-campo="${clave}" aria-pressed="${clave === campo}">${dibujo}<b>${escapa(nombre)}</b></button></li>`;
      return `<div class="caja ts-campos"><h2>${base.ic('mapa')} El campo</h2><div class="in"><p class="ts-nota">En cada campo, la primera carta de su tierra que ponga cada quien suma ${EN_SU_CAMPO}.</p><ul>` +
        opcion('', 'La casa del rival', '<img src="img/duelo/emblema.webp" width="80" height="80" alt="">') +
        campos.CAMPOS.map((uno) => opcion(uno.clave || EN_EL_CIELO, uno.nombre, campos.escena(uno, '200px'))).join('') + '</ul></div></div>';
    }

    function tarjetaDelRival(rival, liga, sePuede) {
      const vencido = marcador().vencidos[rival.clave], esDeLosDiez = liga === NACIONAL;
      const quien = esDeLosDiez ? `${escapa(rival.apodo)} · ${rival.tierra ? `${escudo(rival.tierra)} ${escapa(tierras[rival.tierra])}` : 'Viene de las estrellas'} · ${astucia(rival)}` :
        `${escapa(base.conMayuscula(base.deDonde(rival.local)))} · ${escudo(rival.tierra)} ${escapa(tierras[rival.tierra])} · ${astucia(rival)}`;
      return `<li class="ts-rival${vencido ? ' vencido' : ''}">${rival.cara(96)}<div><b class="ts-nombre">${escapa(rival.nombre)}</b><small>${quien}</small>` +
        (esDeLosDiez ? `<p class="ts-firma"><b>${rival.firma.nombre}:</b> ${rival.firma.dice}</p>` : `<p class="ts-dicho">«${escapa(rival.saluda)}»</p>`) +
        `<p class="ts-rival-pie">${vencido ? `<span class="ts-vencido">Vencido el ${base.fechaLarga(vencido)}</span>` : `<span class="ts-premio">Premio: ${portal.numero(liga.premio)} MP</span>`}` +
        `<button type="button" class="chico gris ts-ve-mazo" data-rival="${rival.clave}">Ver su mazo</button>` +
        (sePuede ? `<button type="button" class="chico verde-b ts-reta" data-rival="${rival.clave}">${vencido ? 'Revancha' : 'Retar'}</button>` : '') + '</p></div></li>';
    }

    function laLiga(liga) {
      const seAbre = abierta(liga), anterior = LIGAS[LIGAS.indexOf(liga) - 1];
      const candado = seAbre ? '' : `<p class="ts-novedad">Se abre al vencer a ${PASAN} rivales de la ${escapa(anterior.nombre)} (llevas ${vencidosEn(anterior)}).</p>`;
      const deQueVa = liga === NACIONAL ? '<p class="ts-nota">Los Diez que compiten por la Copa del Gran Árbol. Cada quien trae una jugada con firma: una regla que solo se cumple de su lado. <a href="copa.html?hoja=los-diez">Conocerlos a todos</a></p>' : '';
      return `<div class="caja ts-liga${seAbre ? '' : ' cerrada'}${liga === NACIONAL ? ' nacional' : ''}" data-liga="${liga.clave}"><h2>${base.ic('trofeo')} ${escapa(liga.nombre)} <small>${vencidosEn(liga)} de ${deLaLiga(liga).length} vencidos</small></h2>` +
        `<div class="in">${deQueVa}${candado}${seAbre ? mazos.renglon(liga) : ''}<ul class="ts-rivales">${deLaLiga(liga).map((rival) => tarjetaDelRival(rival, liga, seAbre)).join('')}</ul></div></div>`;
    }

    function pintaSala() {
      mesa.cierra();
      const quedan = Math.max(0, PAGADOS_AL_DIA - (marcador().pagados | 0));
      zona.innerHTML = `${portal.copa ? portal.copa.anuncio('duelo') : ''}${tuLugar()}${comoSeJuega()}` +
        (mazos.misCartas().length ? '' : '<p class="ts-novedad">Todavía no tienes objetos de colección: jugarás con cartas de práctica. Los objetos se consiguen en la Tienda de Magia, en las tiendas de cada tierra y en las expediciones.</p>') +
        `<p class="ts-nota centro">Vencer a un rival por primera vez da el premio de su liga; ` +
        `después, las ${PAGADOS_AL_DIA} primeras victorias del día dan Mitopuntos, que entran a tu medidor de los juegos ` +
        `(hoy te ${quedan === 1 ? 'queda 1' : `quedan ${quedan}`}).</p>${losCampos()}${[NACIONAL, ...LIGAS].map(laLiga).join('')}`;
    }

    // --- el duelo

    function reta(rival) {
      portal.empieza('duelo');
      mesa.abre({
        zona, rival, mias: mazos.miMazo(rival.liga), suyas: rival.mazo(), campo: campoContra(rival), rotulo: rival.liga.nombre,
        alTerminar: (resultado, duelo) => ({
          premio: cobra(rival, resultado, duelo),
          botones: `<button type="button" class="chico gris ts-sale">Volver a la sala</button><button type="button" class="chico verde-b ts-reta" data-rival="${rival.clave}">Revancha</button>`,
        }),
      });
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

    /** Cierra las cuentas del duelo: premio, marcador, experiencia y la bitácora de las piezas que ganaron una ronda. */
    function cobra(rival, resultado, duelo) {
      const elMarcador = marcador(), yaVencido = !!elMarcador.vencidos[rival.clave], renglones = [];
      elMarcador.jugados = (elMarcador.jugados | 0) + 1;
      portal.termina('duelo');
      if (resultado === 'yo') {
        const antes = rangoDe(elMarcador.ganados | 0);
        renglones.push(cobraLaVictoria(rival.liga, yaVencido, elMarcador));
        if (!yaVencido) {
          elMarcador.vencidos[rival.clave] = portal.hoy();
          portal.diario(`Vencí a ${rival.nombre} en el Duelo de tesoros.`);
        }
        elMarcador.ganados = (elMarcador.ganados | 0) + 1;
        const rango = rangoDe(elMarcador.ganados);
        if (rango.lugar > antes.lugar) renglones.push(`En la Fronda ya eres <b>${rango.nombre}</b>.`);
        for (const id of new Set(duelo.ganadoras)) {
          if (elMarcador.anotadas[id] !== portal.hoy() && base.hoja(id)) {
            elMarcador.anotadas[id] = portal.hoy();
            base.anota(id, 'duelo', rival.nombre);
          }
        }
      } else renglones.push('No hay premio esta vez, pero la revancha es gratis.');
      renglones.push(...portal.experiencia(EXPERIENCIA[resultado]).map(escapa));
      portal.guarda();
      return renglones.join(' ');
    }

    zona.addEventListener('click', (toque) => {
      const boton = toque.target.closest('button');
      if (!boton || mesa.atiende(boton)) return;
      const rival = TODOS.find((uno) => uno.clave === boton.dataset.rival);
      if (boton.matches('.ts-reta') && rival) reta(rival);
      else if (boton.matches('.ts-ve-mazo') && rival) mazos.ve(rival.nombre, rival.mazo(), { tierra: rival.tierra, alReves: !rival.tierra });
      else if (boton.matches('.ts-arma')) mazos.arma([NACIONAL, ...LIGAS].find((liga) => String(liga.clave) === boton.dataset.liga), pintaSala);
      else if (boton.matches('.ts-elige-campo')) {
        marcador().campo = boton.dataset.campo;
        portal.guarda();
        pintaSala();
        portal.uno(`.ts-elige-campo[data-campo="${boton.dataset.campo}"]`, zona).focus({ preventScroll: true });
      } else if (boton.matches('.ts-sale')) pintaSala();
    });
    /** Con «?rival=avellana» en la dirección (así llega quien viene de su ficha), la sala abre en la tarjeta de ese rival. */
    function vaConElRival() {
      const reto = portal.uno(`.ts-reta[data-rival="${String(new URLSearchParams(window.location.search).get('rival')).replace(/[^\w-]/g, '')}"]`, zona);
      if (!reto) return;
      const tarjeta = reto.closest('.ts-rival');
      tarjeta.classList.add('ts-te-espera');
      tarjeta.scrollIntoView({ block: 'center' });
    }

    pintaSala();
    vaConElRival();
    return { pintaSala };
  };

  tesoros.duelo.reglas = { PAGADOS_AL_DIA, PASAN, RANGOS, premioDe, rangoDe };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
