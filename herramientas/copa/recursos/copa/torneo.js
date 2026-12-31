// Mitopía · la Copa del Gran Árbol: los torneos (página copa.html).
//
// Tres copas, una por día; cada una abre en su día y las tres cierran juntas. Se entra gratis y cuantas veces quieras: hay que
// ganar tres duelos seguidos de la llave (llave.js). Los premios se entregan una vez; quien ya ganó puede seguir jugando por
// gusto. Aquí se pinta la página y se cobra; el duelo se juega en la mesa de siempre (mesa.js).
//
// Usa de `portal`: copa, guarda, experiencia, diario, escapa, numero, uno, tierras, empieza, termina, consulta y confeti.
(function (tesoros) {
  'use strict';

  const EXPERIENCIA = { yo: 5, el: 2, empate: 1 };
  const COMO_SE_DICE = { cuartos: 'Cuartos de final', semifinal: 'Semifinal', final: 'Final' };
  const DONDE_SE_JUEGA = { cuartos: 'los cuartos de final', semifinal: 'la semifinal', final: 'la final' };

  tesoros.torneo = function (portal, base, publicado) {
    const zona = portal.uno('#copa-dyn');
    if (!zona) return null;
    const { copa, escapa, tierras } = portal, { datos } = copa, { comun, combatientes, campos, mazos, mesa, llave: reglas } = publicado;
    const { YO, RONDAS } = reglas, { escudo } = publicado.cartas;
    const estado = (torneo) => ({ intentos: 0, llave: null, ganada: 0, ...copa.lee().torneos[torneo.clave] });
    /** El mazo de una copa es el mismo de la liga con su tope de peso. */
    const laLiga = (torneo) => ({ clave: torneo.clave, mazo: torneo.mazo, nombre: torneo.nombre, peso: torneo.peso });

    // La copa que se está viendo: la que dice la dirección, la que abrió hoy o la primera que falta por ganar.
    let elegida = comun.porClave(portal.consulta.get('copa')) || porJugar();

    function porJugar() {
      const { torneo, abiertos } = copa.enQueVa();
      if (torneo && !estado(torneo).ganada) return torneo;
      return abiertos.find((uno) => !estado(uno).ganada) || torneo || datos.torneos[0];
    }

    // --- la página

    const lasCopas = () => `<ul class="co-copas">${datos.torneos.map((torneo) => {
      const { ganada } = estado(torneo), { fase, abiertos } = copa.enQueVa(), abierta = abiertos.includes(torneo), suya = torneo === elegida;
      const como = ganada ? '¡Ya es tuya!' : abierta ? 'Abierta' : fase === 'despues' ? 'Terminó' : `Abre ${comun.cuando(copa.abre(torneo.clave))}`;
      return `<li><button type="button" class="ts-plano co-copa${suya ? ' elegida' : ''}${ganada ? ' ganada' : ''}" data-copa="${torneo.clave}" aria-pressed="${suya}">${comun.trofeo(torneo.trofeo, 72)}<b>${escapa(torneo.nombre)}</b><small>${como}</small></button></li>`;
    }).join('')}</ul>`;

    const losPremios = (torneo) => `<ul class="co-premios"><li>${comun.trofeo(torneo.trofeo, 56)}<span><b>${escapa(torneo.trofeo.nombre)}</b>, que también es una carta de fuerza ${torneo.trofeo.nivel} para tus mazos</span></li>` +
      `<li><i class="ts-puntos"><img src="img/duelo/hoja.webp" width="30" height="30" alt=""></i><span><b>${portal.numero(torneo.premio)} MP</b>, fuera de tu medidor del día</span></li>` +
      `<li><img src="img/duelo/emblema.webp" width="56" height="56" alt=""><span>El título <b>${escapa(datos.titulos.copa)}</b>, un marco para tu retrato y tu placa en el <a href="copa.html?hoja=campeones">Muro de Campeones</a></span></li></ul>`;

    const laCorona = () => `<p class="co-corona">${comun.trofeo(datos.corona.trofeo, 64)}<span>Con las tres copas ganas la <b>${escapa(datos.corona.trofeo.nombre)}</b>: una carta de fuerza ${datos.corona.trofeo.nivel}, ${portal.numero(datos.corona.premio)} MP más, su marco y el título <b>${escapa(datos.titulos.corona)}</b>. ` +
      `${copa.lee().corona ? 'Ya la tienes.' : `Llevas ${copa.ganadas()} de ${datos.torneos.length}.`}</span></p>`;

    /** Un lugar de la llave: su cara y su nombre, y si pasó o se quedó. */
    function lugar(clave, { gana, puntos }, lado) {
      const suerte = gana ? (gana === lado ? ' pasa' : ' fuera') : '', marcador = puntos ? `<small>${puntos[lado === 'yo' ? 0 : 1]}</small>` : '';
      if (!clave) return `<span class="co-lugar vacio">Por decidir</span>`;
      if (clave === YO) return `<span class="co-lugar tuyo${suerte}">${publicado.mesa.tuCara(36)}<b>Tú</b></span>`;
      const quien = combatientes.por(clave);
      return `<span class="co-lugar${suerte}">${combatientes.cara(quien, 36)}<b>${escapa(quien.nombre)}</b>${marcador}</span>`;
    }

    const elCuadro = (torneo, llave) => `<ol class="co-llave" aria-label="Tu llave">${reglas.cuadro(torneo, llave).map(({ nombre, campo, partidos }, cual) => `<li class="${cual === llave.ronda ? 'ahora' : ''}"><h3>${COMO_SE_DICE[nombre]} <small>${escapa(campos.por(campo).nombre)}</small></h3>` +
      `<ul>${partidos.map((partido) => `<li>${lugar(partido.yo, partido, 'yo')}${lugar(partido.el, partido, 'el')}</li>`).join('')}</ul></li>`).join('')}</ol>`;

    const laPorra = ({ porra, ronda }) => (porra && !ronda ? `<p class="co-porra"><img src="img/personajes/r-retumbo-c.webp" width="40" height="40" alt=""><span>La Fronda te echa porras: tu primera carta entra con <b>${porra} más</b>.</span></p>` : '');

    function tuDuelo(torneo, llave) {
      const { rival: clave, ronda, campo } = reglas.tuPartido(torneo, llave), rival = combatientes.por(clave), lugarDelDuelo = campos.por(campo);
      return `<div class="co-tu-duelo">${combatientes.cara(rival, 96)}<div><h3>${COMO_SE_DICE[ronda]}: contra ${escapa(rival.nombre)}</h3>` +
        `<p>Se juega en <b>${escapa(lugarDelDuelo.nombre)}</b>${campo ? `, el campo ${escudo(campo)} ${escapa(portal.enFrase('de', campo))}` : ', que no es de ninguna tierra'}. ${rival.tierra === campo && campo ? 'Juega en su casa.' : ''}</p>` +
        `<p class="ts-firma"><b>${rival.firma.nombre}:</b> ${rival.firma.dice}</p><p class="co-consejo">${escapa(rival.consejo)}</p>${laPorra(llave)}` +
        `<p class="co-botones"><button type="button" class="chico gris ts-ve-mazo" data-rival="${clave}">Ver su mazo</button><button type="button" class="verde-b co-juega">¡A la raíz!</button></p></div></div>`;
    }

    /** Lo que se puede hacer con la copa que se está viendo. */
    function elTorneo(torneo) {
      const { fase, abiertos } = copa.enQueVa(), { intentos, llave, ganada } = estado(torneo);
      if (!abiertos.includes(torneo)) {
        return fase === 'despues' ? `<p class="ts-novedad">La primera edición ya terminó. ${ganada ? 'Esta copa es tuya para siempre.' : 'Estas copas no se vuelven a entregar.'} Los Diez te esperan todo el año en la <a href="duelo.html">Liga Nacional</a>.</p>` :
          `<div class="co-falta"><p>Abre en</p>${copa.reloj(copa.abre(torneo.clave))}<p>Mientras tanto, <a href="duelo.html">practica con Los Diez en la Liga Nacional</a>.</p></div>`;
      }
      const deGusto = ganada ? '<p class="ts-nota">Esta copa ya es tuya. Puedes seguir jugando por gusto: los premios se entregan una vez.</p>' : '';
      if (llave) return `${deGusto}${tuDuelo(torneo, llave)}${elCuadro(torneo, llave)}`;
      return `${deGusto}<div class="co-entra"><p>Tres duelos seguidos y la copa es tuya. Entrar es gratis y puedes intentarlo cuantas veces quieras.${intentos ? ` Llevas ${intentos} ${intentos === 1 ? 'intento' : 'intentos'}.` : ''}</p><button type="button" class="verde-b co-entrar">${intentos ? 'Volver a la llave' : 'Entrar a la llave'}</button></div>`;
    }

    function pinta() {
      mesa.cierra();
      const { fase } = copa.enQueVa(), torneo = elegida;
      zona.innerHTML = `${lasCopas()}<section class="caja co-torneo" data-copa="${torneo.clave}"><h2>${base.ic('trofeo')} ${escapa(torneo.nombre)} <small>peso hasta ${torneo.peso}</small></h2><div class="in"><p>${escapa(torneo.dice)}</p>${mazos.renglon(laLiga(torneo))}${elTorneo(torneo)}</div></section>` +
        comun.caja('regalo', 'Lo que se gana', `<p class="ts-nota">Solo existe en la primera edición: del 29 al 31 de diciembre de 2026.${fase === 'abierta' ? ' Las tres copas cierran juntas, al terminar el día 31.' : ''}</p>${losPremios(torneo)}${laCorona()}`, 'co-lo-que-se-gana', escapa(datos.edicion));
      portal.pintaRetratos();
    }

    // --- el duelo

    function juega(torneo) {
      const { llave } = estado(torneo), { rival: clave, ronda, campo } = reglas.tuPartido(torneo, llave), rival = combatientes.por(clave);
      portal.empieza('copa');
      mesa.abre({
        zona, campo, rival: { ...rival, cara: (lado) => combatientes.cara(rival, lado), bajo: `<b>${rival.firma.nombre}</b>` },
        mias: mazos.miMazo(laLiga(torneo)), suyas: combatientes.mazo(clave, torneo.peso, ronda), rotulo: `${COMO_SE_DICE[ronda]} · ${torneo.nombre}`,
        de: { yo: { mas: llave.porra && !llave.ronda ? { por: 'Porra', cuanto: llave.porra } : null } },
        alTerminar: (resultado) => ({ premio: cobra(torneo, rival, ronda, resultado), botones: losBotones(torneo, resultado) }),
      });
    }

    function losBotones(torneo, resultado) {
      if (resultado === 'empate') return '<button type="button" class="chico verde-b co-juega">Jugarlo otra vez</button>';
      if (resultado === 'el') return '<button type="button" class="chico gris ts-sale">Ver la copa</button><button type="button" class="chico verde-b co-entrar">Volver a la llave</button>';
      return estado(torneo).llave ? '<button type="button" class="chico verde-b ts-sale">Seguir en la llave</button>' : '<button type="button" class="chico gris ts-sale">Ver la copa</button><a class="btn chico verde-b" href="copa.html?hoja=campeones">Ir al Muro de Campeones</a>';
    }

    /** Lo que se dice al ganar la final. */
    function ganaLaCopa(torneo) {
      const { trofeo, premio, corona } = copa.entrega(torneo), renglones = [];
      if (!trofeo) return ['Ganaste la final otra vez. La copa ya era tuya: esta fue por gusto.'];
      renglones.push(`${comun.trofeo(trofeo, 96, 'co-ganado')}<b>¡La ${escapa(torneo.nombre)} es tuya!</b> Ganaste ${portal.numero(premio)} MP, el título «${escapa(datos.titulos.copa)}» y una carta de fuerza ${trofeo.nivel} para tus mazos.`);
      if (corona) renglones.push(`${comun.trofeo(datos.corona.trofeo, 96, 'co-ganado')}<b>¡Y con ella, la ${escapa(datos.corona.trofeo.nombre)}!</b> Juntaste las tres copas: ${portal.numero(datos.corona.premio)} MP más y el título «${escapa(datos.titulos.corona)}».`);
      return renglones;
    }

    /** Cierra las cuentas de un duelo de la llave. Devuelve lo que se dice en la tarjeta final. */
    function cobra(torneo, rival, ronda, resultado) {
      const mio = copa.torneo(torneo.clave), renglones = [];
      portal.termina('copa');
      if (resultado === 'empate') renglones.push('Nadie ganó una ronda. En la llave alguien tiene que pasar: se juega otra vez.');
      else if (resultado === 'el') {
        mio.llave = null;
        renglones.push(`Hasta aquí llegó esta llave. Vuelve a entrar cuando quieras: la Fronda te va a echar ${mio.intentos >= datos.porra_a_lo_mas ? 'todas las porras' : 'más porras'}.`);
      } else {
        if (copa.estampa(rival.clave, true)) renglones.push(`Ganaste la estampa dorada de <a href="copa.html?hoja=los-diez#${rival.clave}">${escapa(rival.nombre)}</a>.`);
        mio.llave.ronda++;
        if (mio.llave.ronda < RONDAS.length) renglones.unshift(`¡Pasas a ${DONDE_SE_JUEGA[RONDAS[mio.llave.ronda]]}!`);
        else {
          mio.llave = null;
          renglones.unshift(...ganaLaCopa(torneo));
        }
      }
      renglones.push(...portal.experiencia(EXPERIENCIA[resultado]).map(escapa));
      portal.guarda();
      comun.ponLasPlacas();
      return renglones.map((renglon) => `<p>${renglon}</p>`).join('');
    }

    /** Empieza una llave nueva en esa copa. */
    function entra(torneo) {
      const mio = copa.torneo(torneo.clave);
      mio.llave = reglas.nueva(mio.intentos);
      mio.intentos++;
      portal.guarda();
      pinta();
      portal.uno('.co-tu-duelo', zona).scrollIntoView({ block: 'start' });
    }

    zona.addEventListener('click', (toque) => {
      const boton = toque.target.closest('button');
      if (!boton || mesa.atiende(boton)) return;
      if (boton.matches('.co-copa')) {
        elegida = comun.porClave(boton.dataset.copa);
        pinta();
        portal.uno(`.co-copa[data-copa="${elegida.clave}"]`, zona).focus({ preventScroll: true });
      } else if (boton.matches('.ts-arma')) mazos.arma(laLiga(elegida), pinta);
      else if (boton.matches('.ts-ve-mazo')) {
        const rival = combatientes.por(boton.dataset.rival), { ronda } = reglas.tuPartido(elegida, estado(elegida).llave);
        mazos.ve(rival.nombre, combatientes.mazo(rival.clave, elegida.peso, ronda), { tierra: rival.tierra, alReves: !rival.tierra });
      } else if (boton.matches('.ts-sale')) pinta();
      // La copa pudo cerrar con la página abierta: antes de entrar o de sentarse se vuelve a ver la hora.
      else if (!copa.enQueVa().abiertos.includes(elegida)) pinta();
      else if (boton.matches('.co-entrar')) entra(elegida);
      else if (boton.matches('.co-juega')) juega(elegida);
    });
    document.addEventListener('mitopia-copa', () => { if (!mesa.abierta()) pinta(); });
    pinta();
    comun.ponLasPlacas();
    return { pinta };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
