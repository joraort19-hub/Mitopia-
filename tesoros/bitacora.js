// Mitopía · tesoros: la BITÁCORA de los objetos legendarios.
//
// Es lo que ha vivido una pieza legendaria (viajes, duelos ganados, su rincón, el sueño de un Mitpet, cápsulas, dueños), los puntos
// de historia que eso le da y el grado que alcanzó, que la hace valer más. Los puntos y los grados los lleva el portal, que calcula
// el valor. Se ve en dos lugares: en la ficha de una pieza, dentro de «Tus tesoros» (cofre.js), y en el Cuaderno de misterios
// (cuaderno.html?hoja=bitacora), que las reúne todas.
//
// No cambia la partida: solo la lee. Usa de `portal`: historia, grados, puntosDeHistoria, conArticulos, icono, escapa, numero, uno,
// datos y tierras.
(function (tesoros) {
  'use strict';

  const DUENOS_SIN_TI = 1;           // la bitácora cuenta dueños desde 1 (tú); los anteriores son los que pasan de ahí

  tesoros.bitacora = function (portal, base) {
    const escapa = portal.escapa, tierras = portal.tierras, numero = portal.numero, mio = base.guardado();
    const plural = (cuantos, uno, varios) => `${numero(cuantos)} ${cuantos === 1 ? uno : varios}`;

    /** Un suceso, dicho en una frase; '' si no se conoce. */
    const loQuePaso = ([, tipo, dato]) => (base.SUCESOS[tipo] ? escapa(portal.conArticulos(base.SUCESOS[tipo].cuenta(dato, tierras))) : '');

    /** La bitácora de una pieza legendaria: sus cuentas, su grado y los renglones, del más nuevo al más viejo. */
    function deLaPieza(ficha) {
      if (!ficha.conHistoria) return '<p class="nota">Solo los objetos legendarios guardan una bitácora de lo que viven.</p>';
      const hoja = mio.bitacora[ficha.id], historia = portal.historia(ficha.id), grados = [...portal.grados].reverse();
      const siguiente = grados.find(([puntos]) => puntos > historia.puntos);
      const anteriores = hoja ? Math.max(0, (hoja.u | 0) - DUENOS_SIN_TI) : 0;
      const cuentas = hoja ? [`contigo desde el ${base.fechaLarga(hoja.desde)}`, anteriores ? plural(anteriores, 'dueño antes que tú', 'dueños antes que tú') : '',
        hoja.v ? plural(hoja.v, 'viaje', 'viajes') : '', hoja.g ? plural(hoja.g, 'duelo ganado', 'duelos ganados') : ''].filter(Boolean).join(' · ') : '';
      const grado = `<p class="ts-grado"><b>${plural(historia.puntos, 'punto', 'puntos')} de historia</b>${historia.grado ? `: es una pieza <b>${historia.grado}</b> y vale ${historia.porHistoria} % más` : ''}. ` +
        (siguiente ? `Con ${siguiente[0]} será «${siguiente[2]}» (+${siguiente[1]} %).` : 'Ya no hay grado más alto.') + '</p>';
      const renglones = hoja && hoja.n.length ? `<ol class="ts-bitacora">${[...hoja.n].reverse().map((suceso) => `<li><time datetime="${escapa(suceso[0])}">${base.fechaLarga(suceso[0])}</time>` +
        `<span>${loQuePaso(suceso)}</span></li>`).join('')}</ol>` :
        '<p class="nota">Todavía no ha vivido nada contigo. Llévala de expedición, gana un duelo con ella o despiértala en su rincón.</p>';
      return `${cuentas ? `<p class="ts-nota">${base.conMayuscula(cuentas)}.</p>` : ''}${grado}${renglones}`;
    }

    /** Qué da puntos de historia y cuánto vale de más cada grado. */
    function losGrados() {
      const puntos = portal.puntosDeHistoria;
      const escalones = [...portal.grados].reverse().map(([pide, sube, nombre]) => `<li><b>${base.conMayuscula(nombre)}</b>: ${pide} puntos, vale ${sube} % más.</li>`).join('');
      const legendarias = Object.keys(portal.datos.acc).map(base.pieza).filter((ficha) => ficha.conHistoria).length;
      return `<div class="caja" id="historia"><h2>${base.ic('pluma')} Objetos con historia</h2><div class="in">` +
        `<p class="ts-nota">Los ${legendarias} objetos legendarios del catálogo guardan una bitácora de lo que viven contigo, y valen más por lo vivido. Suman puntos de historia: ` +
        `cada expedición (${puntos.viaje}), cada duelo ganado (${puntos.duelo}), cada dueño anterior (${puntos.dueno}) y, una sola vez, despertar en su rincón, ser el tesoro de un Mitpet y salir de una cápsula del tiempo (${puntos.hito} cada uno).</p>` +
        `<ul class="ts-grados">${escalones}</ul><p class="nota">La bitácora es de ese ejemplar: si lo vendes o lo lanzas al mar, su historia se va con él.</p></div></div>`;
    }

    /** Una pieza en la página: lo último que vivió y, plegado, todo lo demás. */
    function renglon(ficha) {
      const hoja = mio.bitacora[ficha.id], historia = portal.historia(ficha.id), ultimo = hoja && hoja.n[hoja.n.length - 1];
      const senas = [`${plural(historia.puntos, 'punto', 'puntos')} de historia`, historia.grado].filter(Boolean).join(' · ');
      return `<li class="ts-vivida">${portal.icono(ficha.id, 72)}<div><b class="ts-nombre">${escapa(ficha.nombre)}</b><small>${escapa(senas)}</small>` +
        `<p>${ultimo ? loQuePaso(ultimo) : 'Todavía no ha vivido nada contigo.'}</p><details><summary>Toda su bitácora</summary>${deLaPieza(ficha)}</details></div></li>`;
    }

    function pinta(zona) {
      const puntos = (ficha) => portal.historia(ficha.id).puntos;
      const suyas = base.mias().filter((ficha) => ficha.conHistoria).sort((una, otra) => puntos(otra) - puntos(una) || una.nombre.localeCompare(otra.nombre, 'es'));
      const lista = suyas.length ? `<ul class="ts-vividas">${suyas.map(renglon).join('')}</ul>` :
        '<p class="ts-vacio">Todavía no tienes un objeto legendario. Llegan de uno en uno a las vitrinas de las tiendas.</p><p class="centro"><a class="btn verde-b" href="tiendas.html">Ver las tiendas</a></p>';
      zona.innerHTML = `<p class="centro">Los objetos legendarios guardan lo que viven contigo.${suyas.length ? ` Tienes <b>${numero(suyas.length)}</b>.` : ''}</p>${lista}${losGrados()}`;
    }

    const zona = portal.uno('#bitacora-dyn');
    if (zona) pinta(zona);
    return { deLaPieza };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
