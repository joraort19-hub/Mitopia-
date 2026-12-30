// Mitopía · tesoros: «Tus tesoros» (página tesoros.html) y la bitácora de las piezas legendarias.
//
// Es la página que explica y reúne todo lo que hacen los objetos de colección: cómo va cada uso (maleta, flota, sueños,
// amuletos, ayudantes, préstamos, orquesta, subastas, rincones, duelo, cápsulas y botellas), la colección del jugador con la ficha de cada pieza, lo que sabe hacer cada
// familia y la rueda de las tierras. La ficha de una pieza legendaria enseña su BITÁCORA: lo que ha vivido (viajes,
// duelos ganados, su rincón, el sueño de un Mitpet, cápsulas, dueños), los puntos de historia que eso le da y el
// grado que alcanzó, que la hace valer más. Los puntos y los grados los lleva el portal, que calcula el valor.
//
// Esta página no cambia la partida: solo la lee. Usa lo que publican maleta.js, duelo.js, orquesta.js y flota.js (sus
// reglas), papeles.js (para qué sirve cada pieza) y resonancias.js (los rincones).
//
// Usa de `portal`: partida, consulta, valor, historia, anejo, grados, puntosDeHistoria, icono, deCerca, escapa, numero, uno,
// datos y tierras. De `base`: casi todo.
(function (tesoros) {
  'use strict';

  const DUENOS_SIN_TI = 1;           // la bitácora cuenta dueños desde 1 (tú); los anteriores son los que pasan de ahí

  tesoros.cofre = function (portal, base, publicado) {
    const zona = portal.uno('#tesoros-dyn');
    if (!zona) return null;
    const escapa = portal.escapa, tierras = portal.tierras, numero = portal.numero;
    const { EFECTOS, CABEN } = tesoros.maleta.reglas, { HABILIDADES, MAZO, VENTAJA, POR_TESORO } = tesoros.cartas.reglas;
    const { DESTINOS } = tesoros.flota.reglas, { tierraDelDia } = tesoros.orquesta.reglas, papeles = publicado.papeles;
    const rincones = publicado.resonancias.reglas;
    const mio = base.guardado();
    let familiaVista = '';           // la familia que filtra la colección; '' las enseña todas

    const criaturas = () => portal.partida().pets || [];
    const plural = (cuantos, uno, varios) => `${numero(cuantos)} ${cuantos === 1 ? uno : varios}`;
    const escudo = (tierra, lado = 20) => (tierra ? `<img class="ts-escudo" src="img/escudos/esc-${tierra}-64.webp" width="${lado}" height="${lado}" alt="">` : '');

    // ------------------------------------------------------------ cómo va cada uso

    function deLaMaleta() {
      const viajeras = criaturas().filter((criatura) => criatura.exp && (criatura.exp.maleta || []).length);
      const descansan = base.mias().filter((ficha) => base.descansaHasta(ficha.id)).length;
      if (viajeras.length) return `${escapa(base.enSerie(viajeras.map((criatura) => criatura.name)))} ${viajeras.length === 1 ? 'anda' : 'andan'} de viaje con piezas tuyas.`;
      if (descansan) return `${plural(descansan, 'pieza descansa', 'piezas descansan')} de su último viaje.`;
      return `Tu Mitpet empaca hasta ${CABEN} objetos y cada familia cambia el viaje.`;
    }

    function deLosSuenos() {
      const partida = portal.partida(), criatura = criaturas()[partida.active], suyos = criaturas().reduce((suma, una) => suma + (una.tesoros || []).length, 0);
      const ficha = criatura && criatura.sueno ? base.pieza(criatura.sueno.id) : null;
      if (ficha && !criatura.sueno.ok) return `${escapa(criatura.name)} sueña con «${escapa(ficha.nombre)}».${suyos ? ` Tus Mitpets ya guardan ${plural(suyos, 'tesoro', 'tesoros')}.` : ''}`;
      if (suyos) return `Tus Mitpets guardan ${plural(suyos, 'tesoro', 'tesoros')}.`;
      return 'Cada mañana tu Mitpet te cuenta con qué objeto soñó.';
    }

    function deLosRincones() {
      const despiertas = Object.keys(mio.ecos).length, esperan = base.mias().filter((ficha) => !mio.ecos[ficha.id]).length;
      return `Has despertado ${despiertas} de ${Object.keys(portal.datos.acc).length}.${esperan ? ` ${plural(esperan, 'pieza tuya espera', 'piezas tuyas esperan')} su rincón.` : ''}`;
    }

    function delDuelo() {
      const vencidos = Object.keys(mio.duelo.vencidos || {}).length;
      return vencidos ? `Has vencido a ${plural(vencidos, 'rival', 'rivales')}.` : `Arma un mazo de ${MAZO} cartas y reta a los tenderos y a Los Diez de la Copa.`;
    }

    function deLasCapsulas() {
      const ahora = Date.now(), listas = mio.capsulas.filter((capsula) => capsula.ini + capsula.dias * base.DIA <= ahora).length;
      if (listas) return `${plural(listas, 'cápsula lista', 'cápsulas listas')} para desenterrar.`;
      if (mio.capsulas.length) return `${plural(mio.capsulas.length, 'objeto', 'objetos')} bajo tierra, añejándose.`;
      return 'Entierra un objeto en el Jardín y vuelve por él: sale añejo y vale más.';
    }

    function delMar() {
      const ahora = Date.now(), llegaron = mio.mar.enCamino.filter((botella) => botella.llega <= ahora).length;
      if (llegaron) return `La marea te trajo ${plural(llegaron, 'botella', 'botellas')}: ve a pescar.`;
      if (mio.mar.enCamino.length) return `La marea te trae ${plural(mio.mar.enCamino.length, 'botella', 'botellas')} en camino.`;
      return 'Lanza un objeto al mar para que alguien más lo pesque, y pesca el que la marea te traiga.';
    }

    function deLaFlota() {
      const viajera = criaturas().find((criatura) => criatura.exp && criatura.exp.vehiculo), ahora = Date.now();
      if (viajera) return `${escapa(viajera.name)} va a ${escapa(base.enFrase(viajera.exp.destino))}.`;
      const postales = DESTINOS.filter(({ clave }) => (mio.flota.sellos || {})[clave] <= ahora).length;
      return postales ? `Tienes ${postales} de ${DESTINOS.length} postales.` : 'En globo, en velero o en trineo, tu Mitpet llega a donde no se llega a pie.';
    }

    function deLosAmuletos() {
      const cuidada = criaturas().find(({ amuleto }) => amuleto && amuleto.hasta > Date.now() && base.tengo(amuleto.id));
      return cuidada ? `${escapa(base.conMayuscula(base.enFrase(base.pieza(cuidada.amuleto.id).nombre)))} cuida a ${escapa(cuidada.name)}.` : 'Una joya a la semana cuida la energía o la felicidad de tu Mitpet.';
    }

    function deLosAyudantes() {
      const { id, nombre, tarea, hasta } = mio.ayudante;
      if (id && hasta > Date.now() && base.tengo(id)) return `${escapa(nombre)} ${tarea === 'riego' ? 'riega tu jardín' : 'da de comer'}. Le quedan ${base.cuantoFalta(hasta - Date.now())} de cuerda.`;
      return 'Un autómata riega tu jardín o da de comer mientras no estás.';
    }

    function deLosPrestamos() {
      const { fuera = [], dia, pedidos = [] } = mio.prestamos, listos = fuera.filter(({ vuelve }) => vuelve <= Date.now()).length;
      if (listos) return `${plural(listos, 'objeto volvió', 'objetos volvieron')} con su pago: ve por ${listos === 1 ? 'él' : 'ellos'}.`;
      if (fuera.length) return `${plural(fuera.length, 'objeto prestado', 'objetos prestados')} ahora mismo.`;
      return dia === portal.hoy() && pedidos.every(({ listo }) => listo) ? 'Hoy ya le ayudaste a los tres. Mañana llegan otros.' : 'Hoy tres tenderos necesitan algo. A ver si lo tienes.';
    }

    function deLaOrquesta() {
      const hoy = portal.hoy();
      if (mio.orquesta.dia === hoy) return 'Ya diste el concierto de hoy. Mañana toca en otra tierra.';
      return `Tus instrumentos forman una banda. Hoy el concierto es ${escapa(portal.enFrase('en', tierraDelDia(hoy, Object.keys(tierras))))}.`;
    }

    function deLasSubastas() {
      const { dia, lotes = [], hechos = {} } = mio.subastas, quedan = dia === portal.hoy() ? lotes.filter((id) => !hechos[id]).length : 3;
      return quedan ? `Hoy ${quedan === 1 ? 'queda una pieza' : `hay ${quedan} piezas`} por pujar. También puedes vender una tuya.` : 'Mañana salen otras tres piezas.';
    }

    const USOS = [
      ['mochila', 'La maleta de expedición', 'expediciones.html', deLaMaleta],
      ['mapa', 'La Flota', 'expediciones.html?hoja=flota', deLaFlota],
      ['luna', 'Los sueños del Mitpet', 'criatura.html', deLosSuenos],
      ['corazon', 'Amuleto de la semana', 'criatura.html#amuleto', deLosAmuletos],
      ['engrane', 'Ayudantes de cuerda', 'jardin.html#ayudantes', deLosAyudantes],
      ['personas', 'Se presta', 'tesoros.html?hoja=prestamos', deLosPrestamos],
      ['campana', 'La Orquesta', 'tesoros.html?hoja=orquesta', deLaOrquesta],
      ['tienda', 'Casa de Subastas', 'subastas.html', deLasSubastas],
      ['libro', 'Libro de resonancias', 'album.html?hoja=resonancias', deLosRincones],
      ['trofeo', 'Duelo de tesoros', 'duelo.html', delDuelo],
      ['calendario', 'Cápsulas del tiempo', 'jardin.html#capsulas', deLasCapsulas],
      ['gota', 'Botellas al mar', 'tesoros.html?hoja=botellas', delMar],
    ];

    const usos = () => `<ul class="ts-usos">${USOS.map(([icono, titulo, enlace, estado]) => `<li><a class="ts-uso" href="${enlace}">${base.ic(icono)}<b>${titulo}</b><span>${estado()}</span></a></li>`).join('')}</ul>`;

    // ------------------------------------------------------------ la colección

    /** Las señas de una pieza: de quién es tesoro, si es añeja, su grado y por qué no está disponible. */
    function senas(ficha) {
      const historia = portal.historia(ficha.id), marca = mio.anejo[ficha.id], guardian = base.tesoroDe(ficha.id), ocupada = base.ocupada(ficha.id);
      return [
        guardian ? `<span class="ts-sena tesoro">★ Tesoro de ${escapa(guardian.name)}</span>` : '',
        historia.grado ? `<span class="ts-sena grado">${escapa(base.conMayuscula(historia.grado))}</span>` : '',
        marca ? `<span class="ts-sena aneja">Añeja ${marca.a}</span>` : '',
        mio.ecos[ficha.id] ? '<span class="ts-sena eco">Despertó</span>' : '',
        ocupada ? `<span class="ts-sena ocupada">${escapa(base.conMayuscula(ocupada))}</span>` : '',
      ].join('');
    }

    function coleccion() {
      const todas = base.mias().sort((una, otra) => otra.nivel - una.nivel || una.nombre.localeCompare(otra.nombre, 'es'));
      if (!todas.length) {
        return '<div class="caja" id="coleccion"><h2>Tu colección</h2><div class="in"><p class="ts-vacio">Todavía no tienes objetos de colección. Los consigues en la Tienda de Magia, en las tiendas de cada tierra, ' +
          'en el Bazar y como premio de las expediciones.</p><p class="centro"><a class="btn verde-b" href="tiendas.html?hoja=boutique">Ir a la Tienda de Magia</a></p></div></div>';
      }
      const porFamilia = {};
      for (const ficha of todas) porFamilia[ficha.familia] = (porFamilia[ficha.familia] | 0) + 1;
      if (!porFamilia[familiaVista]) familiaVista = '';
      const filtros = [['', 'Todas', todas.length], ...base.FAMILIAS.filter((familia) => porFamilia[familia.clave]).map((familia) => [familia.clave, familia.nombre, porFamilia[familia.clave]])];
      const vistas = todas.filter((ficha) => !familiaVista || ficha.familia === familiaVista);
      const valen = todas.reduce((suma, ficha) => suma + portal.valor(ficha.id), 0);
      return `<div class="caja" id="coleccion"><h2>${base.ic('caja')} Tu colección <small>${plural(todas.length, 'objeto', 'objetos')} · ${numero(valen)} MP</small></h2><div class="in">` +
        `<div class="ts-familias" role="group" aria-label="Ver una familia">${filtros.map(([clave, nombre, cuantas]) => `<button type="button" class="ts-plano ts-familia${clave === familiaVista ? ' abierta' : ''}" ` +
          `data-familia="${clave}" aria-pressed="${clave === familiaVista}">${clave ? base.dibujo(clave) : ''}${nombre} <small>${cuantas}</small></button>`).join('')}</div>` +
        `<ul class="ts-fichas">${vistas.map((ficha) => `<li><button type="button" class="ts-plano ts-ficha" data-id="${escapa(ficha.id)}">${portal.icono(ficha.id, 64)}` +
          `<b class="ts-nombre">${escapa(ficha.nombre)}</b><small>${base.rareza(ficha)}</small><small>${base.dibujo(ficha.familia, 14)} ${escapa(base.familia(ficha.familia).nombre)}</small>${senas(ficha)}</button></li>`).join('')}</ul>` +
        '<p class="nota">Toca un objeto para ver lo que sabe hacer y, si es legendario, lo que ha vivido.</p></div></div>';
    }

    // ------------------------------------------------------------ la ficha de una pieza

    function loQueVale(ficha) {
      const historia = portal.historia(ficha.id), vale = portal.valor(ficha.id), deCatalogo = Math.max(1000, ficha.precio);
      const porQue = [historia.porHistoria ? `${historia.porHistoria} % por su historia` : '', historia.porAnejo ? `${historia.porAnejo} % por añeja` : ''].filter(Boolean);
      if (!porQue.length) return `Vale <b>${numero(vale)} MP</b>.`;
      if (vale === deCatalogo) return `Vale <b>${numero(vale)} MP</b>. Tienes otra igual: mientras no te quedes con una sola, ninguna vale más por su historia.`;
      return `Vale <b>${numero(vale)} MP</b>: ${numero(deCatalogo)} de catálogo, más ${base.enSerie(porQue)}.`;
    }

    /** Lo que esa pieza en particular puede hacer, además de lo de su familia (papeles.js). */
    const susPapeles = (ficha) => papeles.usosDe(ficha).map(({ titulo, texto, enlace, ir }) => `<li><b>${titulo}:</b> ${escapa(texto)} <a href="${enlace}">${ir}</a></li>`).join('');

    function enLaMaleta(ficha) {
      const efecto = EFECTOS[ficha.familia], [primero, , tercero] = efecto.valores;
      return `<b>En la maleta · ${efecto.lema}:</b> tu Mitpet ${efecto.dice(primero)}. Con todo a favor, ${efecto.dice(tercero)}.`;
    }

    function enElDuelo(ficha) {
      const habilidad = HABILIDADES[ficha.familia], lugar = base.RUEDA.findIndex(([tierra]) => tierra === ficha.tierra);
      const vencida = lugar >= 0 ? base.RUEDA[(lugar + 1) % base.RUEDA.length][0] : '';
      return `<b>En el duelo:</b> fuerza ${ficha.nivel}${base.tesoroDe(ficha.id) ? ` (+${POR_TESORO} por ser un tesoro)` : ''}.` +
        (vencida ? ` Suma ${VENTAJA} contra cartas ${escapa(portal.enFrase('de', vencida))}.` : '') + ` <b>${habilidad.nombre}:</b> ${habilidad.dice}`;
    }

    function suRincon(ficha) {
      const lugar = rincones.rinconDe(ficha), eco = mio.ecos[ficha.id], seSabe = mio.pistas[ficha.id] && mio.pistas[ficha.id] <= Date.now();
      if (eco) return `<b>Su rincón:</b> despertó en ${escapa(rincones.nombreDe(lugar))}.`;
      if (seSabe) return `<b>Su rincón:</b> despierta en ${escapa(rincones.nombreDe(lugar))}. <a href="${rincones.direccionDe(lugar)}">Ir allá</a>`;
      return `<b>Su rincón:</b> despierta en algún lugar ${escapa(portal.enFrase('de', rincones.tierraDe(lugar)))}. <a href="album.html?hoja=resonancias">Ver el Libro de resonancias</a>`;
    }

    function enCapsula(ficha) {
      const marca = mio.anejo[ficha.id];
      return marca ? `<b>Añeja de ${marca.a}:</b> pasó ${marca.d} días en una cápsula del tiempo.` : '<b>En una cápsula del tiempo:</b> todavía no ha pasado por una. <a href="jardin.html#capsulas">Ir al Jardín</a>';
    }

    /** La bitácora de una pieza legendaria: sus cuentas, su grado y los renglones, del más nuevo al más viejo. */
    function bitacora(ficha) {
      if (!ficha.conHistoria) return '<p class="nota">Solo los objetos legendarios guardan una bitácora de lo que viven.</p>';
      const hoja = mio.bitacora[ficha.id], historia = portal.historia(ficha.id), grados = [...portal.grados].reverse();
      const siguiente = grados.find(([puntos]) => puntos > historia.puntos);
      const anteriores = hoja ? Math.max(0, (hoja.u | 0) - DUENOS_SIN_TI) : 0;
      const cuentas = hoja ? [`contigo desde el ${base.fechaLarga(hoja.desde)}`, anteriores ? plural(anteriores, 'dueño antes que tú', 'dueños antes que tú') : '',
        hoja.v ? plural(hoja.v, 'viaje', 'viajes') : '', hoja.g ? plural(hoja.g, 'duelo ganado', 'duelos ganados') : ''].filter(Boolean).join(' · ') : '';
      const grado = `<p class="ts-grado"><b>${plural(historia.puntos, 'punto', 'puntos')} de historia</b>${historia.grado ? `: es una pieza <b>${historia.grado}</b> y vale ${historia.porHistoria} % más` : ''}. ` +
        (siguiente ? `Con ${siguiente[0]} será «${siguiente[2]}» (+${siguiente[1]} %).` : 'Ya no hay grado más alto.') + '</p>';
      const renglones = hoja && hoja.n.length ? `<ol class="ts-bitacora">${[...hoja.n].reverse().map(([dia, tipo, dato]) => `<li><time datetime="${escapa(dia)}">${base.fechaLarga(dia)}</time>` +
        `<span>${escapa(base.SUCESOS[tipo] ? portal.conArticulos(base.SUCESOS[tipo].cuenta(dato, tierras)) : '')}</span></li>`).join('')}</ol>` :
        '<p class="nota">Todavía no ha vivido nada contigo. Llévala de expedición, gana un duelo con ella o despiértala en su rincón.</p>';
      return `${cuentas ? `<p class="ts-nota">${base.conMayuscula(cuentas)}.</p>` : ''}${grado}${renglones}`;
    }

    function abreLaFicha(id) {
      const ficha = base.tengo(id) ? base.pieza(id) : null;
      if (!ficha) return;
      const familia = base.familia(ficha.familia);
      base.ventana(escapa(ficha.nombre),
        `<div class="ts-ficha-cab">${base.conLupa(ficha, 112)}<div><p>${base.rareza(ficha)} ${base.dibujo(ficha.familia, 16)} ${escapa(familia.nombre)}` +
        `${ficha.tierra ? ` · ${escudo(ficha.tierra)} ${escapa(tierras[ficha.tierra])}` : ''}</p><p class="ts-valor">${loQueVale(ficha)}</p><p class="ts-senas">${senas(ficha)}</p></div></div>` +
        `<h3>Lo que sabe hacer</h3><ul class="ts-sabe">${susPapeles(ficha)}<li>${enLaMaleta(ficha)}</li><li>${enElDuelo(ficha)}</li><li>${suRincon(ficha)}</li><li>${enCapsula(ficha)}</li></ul>` +
        `<h3>Lo que ha vivido</h3>${bitacora(ficha)}`, 'ts-ventana-ficha');
    }

    // ------------------------------------------------------------ lo que sabe cada familia, la rueda y los grados

    function familias() {
      const tengo = {};
      for (const ficha of base.mias()) tengo[ficha.familia] = (tengo[ficha.familia] | 0) + 1;
      const tarjetas = base.FAMILIAS.map((familia) => {
        const efecto = EFECTOS[familia.clave], habilidad = HABILIDADES[familia.clave], [primero, , tercero] = efecto.valores;
        return `<li class="ts-fam"><h3>${base.dibujo(familia.clave, 22)} ${familia.nombre} <small>${tengo[familia.clave] ? `tienes ${tengo[familia.clave]}` : 'no tienes'}</small></h3>` +
          `<p><b>En la maleta · ${efecto.lema}:</b> tu Mitpet ${efecto.dice(primero)}; a nivel 3, ${efecto.dice(tercero)}.</p>` +
          `<p><b>En el duelo · ${habilidad.nombre}:</b> ${habilidad.dice}</p></li>`;
      }).join('');
      return `<div class="caja" id="familias"><h2>${base.ic('estrella')} Lo que sabe hacer cada familia</h2><div class="in">` +
        '<p class="ts-nota">Cada objeto pertenece a una de once familias, según lo que es. En la maleta rinde más (nivel 2 o 3) si viaja a su tierra, si es Súper raro o mejor, o si es el tesoro de ese Mitpet.</p>' +
        `<ul class="ts-fams">${tarjetas}</ul></div></div>`;
    }

    function rueda() {
      const paso = 360 / base.RUEDA.length;
      const escudos = base.RUEDA.map(([tierra], lugar) => `<li style="--giro:${lugar * paso}deg" title="${escapa(tierras[tierra])}"><img src="img/escudos/esc-${tierra}-128.webp" width="56" height="56" alt="${escapa(tierras[tierra])}" loading="lazy"></li>`).join('');
      const renglones = base.RUEDA.map(([tierra, razon], lugar) => {
        const vencida = base.RUEDA[(lugar + 1) % base.RUEDA.length][0];
        return `<li>${escudo(tierra)} <b>${escapa(tierras[tierra])}</b> vence a ${escudo(vencida)} <b>${escapa(tierras[vencida])}</b>: ${razon}.</li>`;
      }).join('');
      return `<div class="caja" id="rueda"><h2>${base.ic('rueda')} La rueda de las nueve tierras</h2><div class="in ts-rueda-caja">` +
        `<ul class="ts-rueda" aria-hidden="true">${escudos}<li class="ts-rueda-centro">cada una vence a la que sigue</li></ul>` +
        `<div><p class="ts-nota">La tierra de un objeto es su elemento. En el duelo, una carta suma ${VENTAJA} si su tierra vence a la de la carta rival.</p><ol class="ts-rueda-lista">${renglones}</ol></div></div></div>`;
    }

    function grados() {
      const puntos = portal.puntosDeHistoria;
      const escalones = [...portal.grados].reverse().map(([pide, sube, nombre]) => `<li><b>${base.conMayuscula(nombre)}</b>: ${pide} puntos, vale ${sube} % más.</li>`).join('');
      const legendarias = Object.keys(portal.datos.acc).map(base.pieza).filter((ficha) => ficha.conHistoria).length;
      return `<div class="caja" id="historia"><h2>${base.ic('pluma')} Objetos con historia</h2><div class="in">` +
        `<p class="ts-nota">Los ${legendarias} objetos legendarios del catálogo guardan una bitácora de lo que viven contigo, y valen más por lo vivido. Suman puntos de historia: ` +
        `cada expedición (${puntos.viaje}), cada duelo ganado (${puntos.duelo}), cada dueño anterior (${puntos.dueno}) y, una sola vez, despertar en su rincón, ser el tesoro de un Mitpet y salir de una cápsula del tiempo (${puntos.hito} cada uno).</p>` +
        `<ul class="ts-grados">${escalones}</ul><p class="nota">La bitácora es de ese ejemplar: si lo vendes o lo lanzas al mar, su historia se va con él.</p></div></div>`;
    }

    // ------------------------------------------------------------ la página

    function pinta() {
      zona.innerHTML = `${usos()}${coleccion()}${familias()}${rueda()}${grados()}`;
    }

    zona.addEventListener('click', (toque) => {
      const filtro = toque.target.closest('.ts-familia'), ficha = toque.target.closest('.ts-ficha');
      if (filtro) {
        familiaVista = filtro.dataset.familia;
        pinta();
        zona.querySelector(`.ts-familia[data-familia="${familiaVista}"]`).focus({ preventScroll: true });
      } else if (ficha) abreLaFicha(ficha.dataset.id);
    });

    pinta();
    // La página se pinta después de cargar: el ancla de la dirección (#familias, #rueda…) se atiende aquí.
    const ancla = /^#[a-z]+$/.test(location.hash) ? zona.querySelector(location.hash) : null;
    if (ancla) ancla.scrollIntoView();
    if (portal.consulta.get('pieza')) abreLaFicha(portal.consulta.get('pieza'));
    return { pinta };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
