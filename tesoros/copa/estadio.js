// Mitopía · la Copa del Gran Árbol: el Estadio de la Raíz (página copa.html?hoja=estadio), el centro de todo.
//
// Aquí se ve en qué va la Copa: el torneo de hoy, el duelo en vivo, la tabla de Los Diez, la Fronda (la afición, por tierra) y
// la leyenda de dónde salió el Duelo. En la grada hay once asientos de rival y diez combatientes.
//
// El undécimo asiento (#undecimo-asiento) y el hueco del Muro (#hueco-del-muro, en campeones.js) son el principio de una
// historia que sigue en otras partes de Mitopía: aquí solo se ven. No se explican.
//
// Usa de `portal`: copa, escapa, guarda, numero, tierras y uno. Sin cuenta solo falta escoger qué tierra apoyas: eso se cuenta en el servidor.
(function (tesoros) {
  'use strict';

  const EN_LA_TABLA = 10;
  const EL_ESTADIO = { carpeta: 'img/duelo', escena: 'estadio', dice: 'El Estadio de la Raíz: la mesa al pie del Gran Árbol y los asientos tallados en sus raíces' };

  tesoros.estadio = function (portal, base, publicado) {
    const zona = portal.uno('#estadio-dyn');
    if (!zona) return null;
    const { copa, escapa, tierras } = portal, { datos } = copa, { comun, combatientes, tabla, campos } = publicado, { escudo } = publicado.cartas;
    const conCuenta = copa.conCuenta();
    let fronda = null;             // cuántas personas apoyan a cada tierra, cuando contesta el servidor: { isla: 12, … }

    // --- la grada

    /** Las tres placas del tablero de la Copa: la grande lleva su letrero; las otras dos, su dibujo. */
    const PLACAS = [
      ['copa.html?hoja=estelar', 'vivo', 'Duelos en vivo'],
      ['copa.html?hoja=campeones', 'muro', 'Muro de Campeones'],
    ];

    /** En pantallas anchas es el tablero de la Copa, con el reloj en su ventana; en celular, el emblema y los botones de siempre. */
    const elCartel = () => {
      const { fase, torneo, cambia } = copa.enQueVa();
      const { cuenta, dice, jugar = 'Ver las copas' } = {
        antes: () => ({ cuenta: `<p>Empieza en</p>${copa.reloj(cambia)}`, dice: 'Tres días. Diez rivales. Una Copa.' }),
        abierta: () => ({
          cuenta: `<p>${cambia >= copa.cierra ? 'La primera edición se cierra en' : 'La siguiente copa abre en'}</p>${copa.reloj(cambia)}`,
          dice: `Hoy abrió la <b>${escapa(torneo.nombre)}</b>`, jugar: 'Jugar la Copa',
        }),
        despues: () => ({ cuenta: '<p>La primera edición ya es historia</p>', dice: 'Los nombres se quedan en el Muro.' }),
      }[fase]();
      return '<div class="co-cartel"><div class="co-tablero">' +
        '<picture><source media="(min-width:701px)" srcset="img/duelo/tablero-976.webp 976w,img/duelo/tablero.webp 1952w" sizes="(max-width:1100px) 760px, 976px">' +
        '<img src="img/duelo/emblema.webp" alt="Emblema de la Copa del Gran Árbol"></picture>' +
        `<h2>Copa del Gran Árbol</h2><div class="co-cuenta">${cuenta}</div><a class="co-boton jugar" href="copa.html">${jugar}</a>` +
        `${PLACAS.map(([enlace, cual, nombre]) => `<a class="co-boton ${cual}" href="${enlace}" title="${nombre}" aria-label="${nombre}"></a>`).join('')}</div>` +
        `<div class="co-dice"><p class="co-edicion">${escapa(datos.edicion)} · 29, 30 y 31 de diciembre de 2026</p><p>${dice}</p>` +
        `<p class="co-botones"><a class="btn verde-b" href="copa.html">${jugar}</a> <a class="btn azul" href="copa.html?hoja=estelar">Duelos en vivo</a></p></div></div>`;
    };

    const elAsiento = (quien) => `<li><a class="co-asiento" href="copa.html?hoja=los-diez#${quien.clave}" style="--suyo:${quien.colores[0]};--suyo2:${quien.colores[1]}">${combatientes.cara(quien, 72)}<b>${escapa(quien.nombre)}</b></a></li>`;

    const losAsientos = () => `<section class="co-grada"><h2>Los once asientos</h2><p>El Gran Árbol talló un asiento para cada rival. Diez ya tienen a quien se siente.</p><ol>${combatientes.DIEZ.map(elAsiento).join('')}` +
      '<li id="undecimo-asiento"><span class="co-asiento vacio"><span class="co-hueco" aria-hidden="true"></span><b class="co-placa">…vuelve cuando la hoja caiga al revés</b></span><small>El undécimo está vacío. Es de la misma raíz que la mesa, y a su placa le rasparon el principio.</small></li></ol></section>';

    // --- lo de hoy

    function elEnVivo() {
      const { vivo, vienen } = copa.duelos(), duelo = vivo || vienen[0];
      if (!duelo) return '';
      const completo = duelo.final && !vivo ? null : tabla.completo(duelo);
      const caras = completo ? `<span class="co-caras">${combatientes.cara(combatientes.por(completo.yo), 64)}<b class="co-vs">contra</b>${combatientes.cara(combatientes.por(completo.el), 64)}</span>` : '<img src="img/duelo/emblema.webp" width="72" height="72" alt="">';
      const quienes = completo ? `${escapa(combatientes.por(completo.yo).nombre)} contra ${escapa(combatientes.por(completo.el).nombre)}` : 'La Gran Final';
      return comun.caja('campana', vivo ? 'Ahora, en la Mesa Raíz' : 'El siguiente duelo en vivo', `<div class="co-ahora">${caras}<div><h3>${vivo ? '<b class="co-vivo">En vivo</b> ' : ''}${quienes}</h3><p>${escapa(campos.por(duelo.campo).nombre)} · ${comun.cuando(duelo.empieza)}</p>` +
        `<p><a class="btn chico ${vivo ? 'verde-b' : 'azul'}" href="copa.html?hoja=estelar">${vivo ? 'Entrar a verlo' : 'Decir a quién le vas'}</a></p></div></div>`);
    }

    function laTabla() {
      const { fueron } = copa.duelos(), filas = tabla.hasta(fueron).slice(0, EN_LA_TABLA);
      if (!fueron.length) return comun.caja('trofeo', 'La tabla de Los Diez', `<p>El primer duelo en vivo es ${comun.cuando(copa.programa[0].empieza)}, y con él empieza a moverse la tabla. Todos juegan contra todos y los dos primeros lugares llegan a la Gran Final del 31 de diciembre.</p>`);
      return comun.caja('trofeo', 'La tabla de Los Diez', `<div class="co-tabla"><table><caption class="vh">Los Diez, por puntos</caption><thead><tr><th scope="col">Lugar</th><th scope="col">Rival</th><th scope="col"><abbr title="Duelos jugados">J</abbr></th><th scope="col"><abbr title="Duelos ganados">G</abbr></th><th scope="col">Hojas</th><th scope="col">Puntos</th></tr></thead><tbody>` +
        filas.map(({ clave, puntos, jugados, ganados, hojas }, lugar) => `<tr${lugar < 2 ? ' class="finalista"' : ''}><td>${lugar + 1}</td><th scope="row">${combatientes.cara(combatientes.por(clave), 32)} ${escapa(combatientes.por(clave).nombre)}</th><td>${jugados}</td><td>${ganados}</td><td>${hojas}</td><td><b>${puntos}</b></td></tr>`).join('') +
        '</tbody></table></div><p class="ts-nota">Ganar da 3 puntos y empatar, 1. Si las hojas quedan iguales, gana quien se llevó la última ronda. Los dos primeros lugares juegan la Gran Final.</p>');
    }

    // --- la Fronda

    function laFronda() {
      const { aficion } = copa.lee(), total = fronda ? Object.values(fronda).reduce((suma, uno) => suma + uno, 0) : 0;
      const opciones = Object.keys(tierras).map((clave) => {
        const cuantos = fronda ? fronda[clave] | 0 : null, suya = clave === aficion, quien = combatientes.DIEZ.find((uno) => uno.tierra === clave);
        return `<li><button type="button" class="ts-plano co-apoya${suya ? ' elegida' : ''}" data-tierra="${clave}" aria-pressed="${suya}"${conCuenta ? '' : ' disabled'}>${escudo(clave, 44)}<b>${escapa(tierras[clave])}</b><small>con ${escapa(quien.nombre)}</small>` +
          `${fronda ? `<span class="co-barra" aria-hidden="true"><i style="width:${total ? Math.round(100 * cuantos / total) : 0}%"></i></span><small>${portal.numero(cuantos)} ${cuantos === 1 ? 'hoja' : 'hojas'} en la grada</small>` : ''}</button></li>`;
      }).join('');
      const porra = aficion ? combatientes.DIEZ.find((uno) => uno.tierra === aficion).porra : '';
      return comun.caja('hoja', 'La Fronda', `<p>Así se llama la afición del Duelo: cada persona es una hoja y, juntas, dan sombra. ${conCuenta ? 'Escoge la tierra que apoyas; puedes cambiarla cuando quieras.' : '<a href="entrar.html">Entra a tu cuenta</a> para escoger la tierra que apoyas.'}</p>` +
        `${porra ? `<p class="co-porra"><img src="img/personajes/r-retumbo-c.webp" width="48" height="48" alt=""><span>Tu porra: <b>${escapa(porra)}</b></span></p>` : ''}<ul class="co-fronda">${opciones}</ul>`, '', aficion ? `Apoyas ${escapa(portal.enFrase('a', aficion))}` : '');
    }

    // --- lo que se dice en la grada

    /** Tres rumores del día. Cambian con la Copa; lo que insinúan es del misterio del undécimo asiento. */
    const RUMORES = {
      antes: [
        ['azulin', 'Exclusiva: la Copa ya empezó. Bueno, empieza el 29, pero yo ya tengo la crónica.'],
        ['rayitas', 'Conté once asientos y diez nombres. Conté otra vez, por si acaso. Once y diez.'],
        ['retumbo', 'Dicen que Mechas baja de la montaña sin ver el camino. Se guía por mi tambor.'],
      ],
      raiz: [
        ['azulin', 'Le ofrecieron asiento a Don Sabio cuatro veces. Cuatro veces dijo que está bien de pie.'],
        ['retumbo', 'Que nadie le regale un empate a Avellana. Se los está guardando.'],
        ['rayitas', 'En el Muro hay un hueco viejo, del tamaño de una placa. Nadie lo quiere limpiar.'],
      ],
      rama: [
        ['azulin', 'Colmillo buscó en la biblioteca quién jugó el primer duelo. Esa página no está. Quedó la orilla.'],
        ['rayitas', 'Torito riega el pasto antes de cada ronda. Por eso en el Estadio hasta quien pierde echa raíz.'],
        ['retumbo', 'Anoche cayó una hoja dorada con el revés para arriba. Alguien la recogió antes de que preguntáramos.'],
      ],
      estrella: [
        ['azulin', 'Los jueves Colmillo no sale de casa: es noche de lectura. Hoy sí viene. Trae el libro a la mesa.'],
        ['rayitas', 'Cosmo pasa frente al asiento vacío y saluda. Muy educado, ese Cosmo.'],
        ['retumbo', 'Hoy se cierra la primera edición. La Fronda no se va hasta que caiga la última hoja.'],
      ],
      despues: [
        ['azulin', 'Ya empecé la crónica de la segunda edición. No me pregunten quién gana.'],
        ['rayitas', 'El Estadio se quedó solo y la mesa sigue tibia. De un solo lado.'],
        ['retumbo', 'Barrieron las hojas del Estadio. Una no se dejó barrer.'],
      ],
    };

    function losRumores() {
      const { fase, torneo } = copa.enQueVa(), deHoy = RUMORES[fase === 'abierta' ? torneo.clave : fase];
      return comun.caja('personas', 'Lo que se dice en la grada', `<ul class="co-voces">${deHoy.map(([quien, texto]) => comun.dice(quien, texto)).join('')}</ul>`);
    }

    // --- la leyenda

    const LEYENDA = [
      'Hace muchísimo, antes de las tiendas y de los mapas, dos vecinos discutían bajo el Gran Árbol. Cada quien juraba que su tesoro valía más. Discutieron hasta que anocheció, y el Árbol, que quería dormir, bajó una raíz entre los dos, lisa como una mesa.',
      'Pusieron ahí sus tesoros, uno contra otro, y entendieron algo: ninguno ganaba siempre. Lo que vencía a la piedra perdía con la vela, y lo que vencía a la vela perdía con la piedra. Jugaron toda la noche. Por cada ronda, el Árbol dejaba caer una hoja dorada.',
      'A la mitad de la última ronda, uno se levantó de su asiento. «Ahorita vuelvo», dijo.',
      'La mesa sigue ahí. Desde entonces, en Mitopía los pleitos se arreglan jugando: se llega rival y se sale vecino.',
    ];

    const laLeyenda = () => comun.caja('libro', 'La Mesa Raíz', `<div class="co-leyenda"><img src="img/duelo/emblema.webp" width="96" height="96" alt="" loading="lazy">${LEYENDA.map((parrafo) => `<p>${parrafo}</p>`).join('')}</div>` +
      '<div class="co-juez"><img src="img/tenderos22/centro-retrato.webp" width="72" height="72" alt="" loading="lazy"><p><b>Don Sabio</b> lleva el libro de los duelos y es el juez de la Copa. En su liga juega con quien se lo pida. En el Estadio nunca se sienta: si le ofreces un asiento, dice que está bien de pie.</p></div>');

    const LOS_CAMINOS = [
      ['copa.html', 'img/duelo/copa-raiz.webp', 'La Copa', 'Tres torneos con premios de una sola edición'],
      ['copa.html?hoja=estelar', 'img/duelo/hoja.webp', 'Duelos en vivo', 'Uno cada hora, con narración y pronósticos gratis'],
      ['copa.html?hoja=los-diez', 'img/personajes/r-avellana-c.webp', 'Los Diez', 'Quién es quién, su jugada y tus estampas'],
      ['copa.html?hoja=campeones', 'img/duelo/corona.webp', 'Muro de Campeones', 'Los nombres que ya se quedaron en la raíz'],
      ['duelo.html', 'img/duelo/banderin.webp', 'Duelo de tesoros', 'Arma tu mazo y practica con toda la liga'],
    ];
    const losCaminos = () => `<ul class="co-caminos">${LOS_CAMINOS.map(([enlace, dibujo, nombre, dice]) => `<li><a href="${enlace}"><img src="${dibujo}" width="64" height="64" alt="" loading="lazy"><b>${nombre}</b><small>${dice}</small></a></li>`).join('')}</ul>`;

    function pinta() {
      zona.innerHTML = `<div class="co-escena">${campos.escena(EL_ESTADIO, '(max-width:700px) 100vw, 960px')}${elCartel()}</div>${losCaminos()}${elEnVivo()}${losAsientos()}${losRumores()}${laTabla()}<div class="co-la-fronda">${laFronda()}</div>${laLeyenda()}`;
    }

    zona.addEventListener('click', (toque) => {
      const boton = toque.target.closest('.co-apoya');
      if (!boton) return;
      const antes = copa.lee().aficion, { tierra } = boton.dataset;
      if (tierra === antes) return;
      copa.apunta().aficion = tierra;
      portal.guarda();
      if (fronda) {
        if (antes) fronda[antes] = Math.max(0, (fronda[antes] | 0) - 1);
        fronda[tierra] = (fronda[tierra] | 0) + 1;
      }
      portal.uno('.co-la-fronda', zona).innerHTML = laFronda();
      portal.uno(`.co-apoya[data-tierra="${tierra}"]`, zona).focus({ preventScroll: true });
      comun.pide('copa_apoya', { p_tierra: tierra });
    });
    document.addEventListener('mitopia-copa', pinta);
    pinta();
    comun.consulta('copa_muro').then((muro) => {
      if (!muro || !muro.fronda) return;
      ({ fronda } = muro);
      portal.uno('.co-la-fronda', zona).innerHTML = laFronda();
    });
    return { pinta };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
