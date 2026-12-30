// Mitopía · tesoros: la Flota (página expediciones.html?hoja=flota).
//
// Los vehículos de la colección llevan a un Mitpet a lugares a los que no se llega a pie: unos por aire, otros por agua y
// otros sobre ruedas o patines. Cada tierra tiene uno. El viaje es una expedición de las de siempre (cuenta entre las del
// día), con un destino propio: la primera visita trae su postal y su historia, y las tres de un mismo camino, un premio.
// Qué piezas son vehículos y por dónde andan está en papeles.js.
//
// Las postales son rincones de los mapas de Mitopía (img/flota/, las recorta cambios/postales.py).
//
// El viaje se guarda en la criatura (`exp`, con `vehiculo` y `destino` además de lo que pone el portal). En
// `clasico.tesoros.flota`: `sellos` ({ destino: momento en que se llega }) y `caminos` ({ camino: 1 si ya se premió }).
//
// Usa de `portal`: partida, guarda, saleDeExpedicion, duraciones, tierras, enFrase, retrato, pintaRetratos, paga, tarjeta,
// avisa, icono, escapa, numero y uno. De `base`: pieza, mias, fuera, guardado, anota, elige, ventana y los textos.
(function (tesoros) {
  'use strict';

  const DESTINOS = [
    { clave: 'globos', nombre: 'El Paso de los Globos', tierra: 'isla', camino: 'aire',
      historia: 'Arriba de las colinas pasa una corriente tibia que siempre va despacio. Ahí se saludan los globos: uno sube la canasta, el otro la baja, y nadie se va sin preguntar cómo está la familia.' },
    { clave: 'islotes', nombre: 'Los Islotes Sueltos', tierra: 'draco', camino: 'aire',
      historia: 'Se desprendieron de la isla hace mucho y nunca quisieron volver. En el más grande hay dos piedras frente a frente: dicen que son dos gárgolas que siguen platicando.' },
    { clave: 'mesa', nombre: 'La Mesa del Viento', tierra: 'oasis', camino: 'aire',
      historia: 'Es tan alta y tan pareja que el viento del desierto la usa para comer. Si llegas temprano encuentras las migajas: arena en montoncitos, muy bien puestos.' },
    { clave: 'templo', nombre: 'La Isla de la Casa Blanca', tierra: 'heroes', camino: 'agua',
      historia: 'Desde el puerto se ve chiquita y nadie sabe quién vive ahí. La puerta está abierta, hay pan en la mesa y una nota: «Siéntate. Quien rema hasta aquí ya es de la casa».' },
    { clave: 'palacio', nombre: 'El Palacio del Fondo', tierra: 'coralina', camino: 'agua',
      historia: 'La gran burbuja de su cúpula se enciende cuando alguien llega. Los peces dicen que no es una lámpara: es el palacio, que se pone contento.' },
    { clave: 'molino', nombre: 'El Molino Dormido', tierra: 'aurora', camino: 'agua',
      historia: 'Su rueda se heló a media vuelta y así se quedó. Si le cantas bajito, suelta un carámbano, da media vuelta más y se vuelve a dormir.' },
    { clave: 'ositos', nombre: 'La Loma de los Ositos', tierra: 'dulce', camino: 'tierra',
      historia: 'Los ositos de goma suben a ver el atardecer y se quedan pegados hasta la mañana. Les encanta que alguien pase rodando: es la única hora en que hay aire.' },
    { clave: 'hongos', nombre: 'La Vereda de los Hongos', tierra: 'cempasuchil', camino: 'tierra',
      historia: 'Los hongos se encienden para quien va despacio. Si vas con prisa se apagan, y entonces el árbol torcido te señala el camino con todas sus ramas. A veces señala mal.' },
    { clave: 'puente', nombre: 'El Puente de Hierro', tierra: 'caldera', camino: 'tierra',
      historia: 'Lo forjaron en una sola noche y todavía está tibio. A la mitad hay una placa con el nombre de quien lo ha cruzado sobre ruedas. Ahora también dice el tuyo.' },
  ];

  const DURA = 'aventura';                      // el viaje del portal con el que salen
  const MAS_POR_LEJOS = 30;                     // por ciento más de Mitopuntos que una aventura a pie
  const MAS_RAPIDO = 10;                        // por ciento menos de tiempo por cada tono de rareza del vehículo
  const PRIMERA_VEZ = 5000, CAMINO_COMPLETO = 15000;

  /** Los minutos que tarda un vehículo, según lo que dura una aventura a pie: mientras más raro, más rápido. */
  const loQueTarda = (milisegundos, tono) => Math.round(milisegundos * (100 - MAS_RAPIDO * tono) / 100);

  /** Cambia el viaje que acaba de armar el portal para que vaya a ese destino en ese vehículo. */
  function encamina(viaje, destino, vehiculo, { tono, esNueva, su, enFrase }) {
    viaje.fin = viaje.ini + loQueTarda(viaje.fin - viaje.ini, tono);
    viaje.mp = Math.round(viaje.mp * (100 + MAS_POR_LEJOS) / 10000) * 100 + (esNueva ? PRIMERA_VEZ : 0);
    viaje.vehiculo = vehiculo.id;
    viaje.destino = destino.nombre;
    viaje.relato = `Llegó a ${enFrase(destino.nombre)} con ${su(vehiculo.nombre)} ${enFrase(vehiculo.nombre)}.${esNueva ? ' Trajo una postal: su historia está en la página de la Flota.' : ''}`;
  }

  /** Los caminos con sus tres postales ya en la mano y sin premiar. */
  function caminosPorPremiar(sellos, premiados, ahora) {
    const caminos = [...new Set(DESTINOS.map(({ camino }) => camino))];
    return caminos.filter((camino) => !premiados[camino] && DESTINOS.every((uno) => uno.camino !== camino || sellos[uno.clave] <= ahora));
  }

  tesoros.flota = function (portal, base, publicado) {
    const zona = portal.uno('#flota-dyn'), reglas = tesoros.flota.reglas;
    if (!zona) return { reglas };
    const { escapa, numero } = portal, papeles = publicado.papeles, mio = base.guardado().flota;
    const sellos = mio.sellos || (mio.sellos = {}), premiados = mio.caminos || (mio.caminos = {});
    const TITULOS = { aire: ['nube', 'Por aire'], agua: ['gota', 'Por agua'], tierra: ['rueda', 'Sobre ruedas o patines'] };
    const criaturas = () => portal.partida().pets || [];
    const laFlota = () => base.mias().filter((ficha) => papeles.caminosDe(ficha).length).sort((una, otra) => otra.nivel - una.nivel || una.nombre.localeCompare(otra.nombre, 'es'));
    const conocida = ({ clave }) => sellos[clave] && sellos[clave] <= Date.now();
    const vaPara = ({ nombre }) => criaturas().find(({ exp }) => exp && exp.destino === nombre);
    const tarda = (ficha) => base.cuantoFalta(loQueTarda(portal.duraciones()[DURA][1], base.tono(ficha.nivel)));

    /** Paga los caminos completos que falte premiar. */
    function premia() {
      for (const camino of caminosPorPremiar(sellos, premiados, Date.now())) {
        premiados[camino] = 1;
        portal.paga(CAMINO_COMPLETO);
        portal.guarda();
        portal.tarjeta(base.ic('mapa'), '¡Camino completo!', `Ya tienes las tres postales ${papeles.CAMINOS[camino]}. Los viajeros te regalan ${numero(CAMINO_COMPLETO)} MP.`);
      }
    }

    // ------------------------------------------------------------ lo que se ve

    function postal(destino) {
      const ya = conocida(destino), viajera = vaPara(destino), tierra = escapa(portal.tierras[destino.tierra]);
      let pie;
      if (viajera) pie = `<p class="nota">${escapa(viajera.name)} va en camino. Vuelve en ${base.cuantoFalta(Math.max(0, viajera.exp.fin - Date.now()))}.</p>`;
      else pie = `<button type="button" class="${ya ? 'azul' : 'verde-b'} ts-ve" data-destino="${destino.clave}">${ya ? 'Volver a ir' : 'Ir por la postal'}</button>`;
      return `<li class="ts-postal${ya ? '' : ' falta'}"><figure><img src="img/flota/${destino.clave}.webp" width="640" height="400" loading="lazy" alt="${ya ? escapa(destino.nombre) : `${escapa(destino.nombre)}, todavía sin visitar`}">` +
        `<figcaption><b>${escapa(destino.nombre)}</b><small><img src="img/escudos/esc-${destino.tierra}-64.webp" width="20" height="20" alt=""> ${tierra}</small></figcaption></figure>` +
        `${ya ? `<p class="ts-historia">${escapa(destino.historia)}</p>` : ''}${pie}</li>`;
    }

    function pinta() {
      const mios = laFlota(), tengo = DESTINOS.filter(conocida).length;
      const vehiculos = mios.length ? `<ul class="ts-fichas">${mios.map((ficha) => {
        const fuera = base.fuera(ficha.id);
        return `<li class="ts-vehiculo${fuera ? ' fuera' : ''}">${portal.icono(ficha.id, 88)}<b class="ts-nombre">${escapa(ficha.nombre)}</b><small>${escapa(base.enSerie(papeles.caminosDe(ficha).map((camino) => papeles.CAMINOS[camino])))}</small><small>${fuera ? escapa(base.conMayuscula(fuera)) : `Va y vuelve en ${tarda(ficha)}`}</small></li>`;
      }).join('')}</ul>` : `<p class="ts-vacio">Todavía no tienes un vehículo. Estos son los que hay:</p><ul class="ts-lista ts-donde">${dondeHay(Object.keys(papeles.VEHICULOS))}</ul>`;
      zona.innerHTML = `<div class="caja ts-mi-flota"><h2>${base.ic('mapa')} Tu flota <small>${mios.length} de ${Object.keys(papeles.VEHICULOS).length} vehículos</small></h2><div class="in">` +
        `<p class="ts-nota">Elige en qué viaja tu Mitpet y mándalo a donde no se llega a pie. Cada viaje cuenta como una de tus expediciones del día y trae más Mitopuntos. Tienes <b>${tengo} de ${DESTINOS.length}</b> postales.</p>${vehiculos}</div></div>` +
        Object.entries(TITULOS).map(([camino, [icono, titulo]]) => {
          const suyos = DESTINOS.filter((uno) => uno.camino === camino);
          return `<div class="caja ts-camino"><h2>${base.ic(icono)} ${titulo} <small>${suyos.filter(conocida).length} de ${suyos.length} postales</small></h2><div class="in"><ul class="ts-postales">${suyos.map(postal).join('')}</ul></div></div>`;
        }).join('');
      portal.pintaRetratos();
    }

    const dondeHay = (ids) => ids.map(base.pieza).filter(Boolean).sort((una, otra) => una.precio - otra.precio).map((ficha) => {
      const donde = base.dondeSeConsigue(ficha);
      return `<li>${portal.icono(ficha.id, 48)}<span><b class="ts-nombre">${escapa(ficha.nombre)}</b><small>${escapa(base.enSerie(papeles.caminosDe(ficha).map((camino) => papeles.CAMINOS[camino])))} · ${donde.enlace ? `<a href="${escapa(donde.enlace)}">${escapa(donde.texto)}</a>` : escapa(donde.texto)}</small></span></li>`;
    }).join('');

    // ------------------------------------------------------------ salir

    function eligeVehiculo(destino) {
      const sirven = laFlota().filter((ficha) => papeles.caminosDe(ficha).includes(destino.camino));
      if (!sirven.length) {
        const ids = Object.keys(papeles.VEHICULOS).filter((id) => papeles.VEHICULOS[id].includes(destino.camino));
        base.ventana(escapa(destino.nombre), `<p class="ts-nota">Ahí solo se llega ${papeles.CAMINOS[destino.camino]}, y todavía no tienes en qué. Te llevan:</p><ul class="ts-lista ts-donde">${dondeHay(ids)}</ul>`);
        return;
      }
      base.elige({
        titulo: `¿En qué va a ${escapa(base.enFrase(destino.nombre))}?`, fichas: sirven, nota: `Se llega ${papeles.CAMINOS[destino.camino]}. Mientras más raro es el vehículo, más rápido va.`,
        impide: (ficha) => base.fuera(ficha.id), detalle: (ficha) => `Va y vuelve en ${tarda(ficha)}`, alElegir: (ficha) => eligeMitpet(destino, ficha),
      });
    }

    function eligeMitpet(destino, vehiculo) {
      const todas = criaturas();
      const filas = todas.map((criatura, indice) => `<li><button type="button" class="ts-plano ts-viajero" data-indice="${indice}"${criatura.exp ? ' disabled' : ''}>${portal.retrato(indice, 72, criatura.name)}<b class="ts-nombre">${escapa(criatura.name)}</b>${criatura.exp ? '<small>Anda de expedición</small>' : ''}</button></li>`).join('');
      const marco = base.ventana('¿Quién viaja?', todas.length ? `<p class="ts-nota">En ${escapa(base.enFrase(vehiculo.nombre))}, hasta ${escapa(base.enFrase(destino.nombre))}.</p><ul class="ts-viajeros">${filas}</ul>` :
        '<p class="ts-vacio">Todavía no tienes un Mitpet que viaje. <a href="adoptar.html">Adoptar uno</a></p>');
      portal.pintaRetratos();
      marco.addEventListener('click', (toque) => {
        const boton = toque.target.closest('.ts-viajero');
        if (!boton || boton.disabled) return;
        marco.close();
        sale(destino, vehiculo, +boton.dataset.indice);
      });
    }

    function sale(destino, vehiculo, indice) {
      const [aviso, fallo] = portal.saleDeExpedicion(indice, destino.tierra, DURA);
      if (fallo) { portal.avisa(aviso, true); return; }
      const criatura = criaturas()[indice], esNueva = !sellos[destino.clave];
      encamina(criatura.exp, destino, vehiculo, { tono: base.tono(vehiculo.nivel), esNueva, su: base.su, enFrase: base.enFrase });
      if (esNueva) sellos[destino.clave] = criatura.exp.fin;
      base.anota(vehiculo.id, 'viaje', destino.tierra);
      portal.guarda();
      pinta();
      portal.avisa(`${criatura.name} salió en ${base.enFrase(vehiculo.nombre)}. Vuelve en ${base.cuantoFalta(criatura.exp.fin - Date.now())}${esNueva ? ' con una postal' : ''}.`);
    }

    zona.addEventListener('click', (toque) => {
      const boton = toque.target.closest('.ts-ve');
      if (boton) eligeVehiculo(DESTINOS.find(({ clave }) => clave === boton.dataset.destino));
    });
    premia();
    pinta();
    return { pinta, reglas };
  };

  tesoros.flota.reglas = { DESTINOS, DURA, MAS_POR_LEJOS, PRIMERA_VEZ, CAMINO_COMPLETO, loQueTarda, encamina, caminosPorPremiar };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
