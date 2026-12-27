// Mitopía · tesoros: la maleta de expedición (página expediciones.html).
//
// Antes de salir, el Mitpet empaca hasta tres objetos de colección y cada familia cambia el viaje: las alas lo
// traen antes, las mochilas traen más Mitopuntos, las guías encuentran cosas. Una pieza rinde más (nivel 1 a 3) si
// es de la tierra a la que va, si es Súper rara o mejor, o si es el tesoro de ese Mitpet.
//
// El portal arma el viaje con sus reglas de siempre y aquí se le cambia lo que la maleta mejora. Todo queda
// decidido al salir y se guarda en el viaje (`exp.maleta`, `exp.relato`, `exp.animo`, `exp.vin`); al volver, el
// portal lo entrega y cuenta el relato. Cada pieza descansa un día después de volver.
//
// Usa de `portal`: partida, guarda, pinta, avisa, azar, escapa, numero, icono, uno, todos, tierras, datos,
// saleDeExpedicion y duraciones. De `base`: pieza, mias, ocupada, tesoroDe, guardado, anota, familia y los textos.
(function (tesoros) {
  'use strict';

  const CABEN = 3;                 // piezas por maleta, una por familia
  const ANTES_A_LO_MAS = 50;       // por ciento que la maleta puede acortar un viaje
  const NIVEL_MAXIMO = 3;
  const RAREZA_QUE_SUBE = 5;       // desde «Súper raro», la pieza rinde un nivel más

  // Lo que hace cada familia, con su valor en los niveles 1, 2 y 3. `dice` es lo que lee quien la elige.
  const EFECTOS = {
    alas: { lema: 'Ruta por el aire', valores: [15, 25, 35], dice: (valor) => `vuelve ${valor} % antes` },
    relojes: { lema: 'Buen paso', valores: [10, 20, 30], dice: (valor) => `vuelve ${valor} % antes` },
    mochilas: { lema: 'Más equipaje', valores: [10, 20, 30], dice: (valor) => `trae ${valor} % más Mitopuntos` },
    defensas: {
      lema: 'Camino seguro', valores: [50, 75, 100],
      dice: (valor) => ({ 50: 'trae de la mitad para arriba de lo que da ese viaje', 75: 'trae casi lo más que da ese viaje', 100: 'trae lo más que da ese viaje' })[valor],
    },
    oficios: { lema: 'Manos a la obra', valores: [1, 2, 3], dice: (valor) => `trae ${valor} ${valor === 1 ? 'comida' : 'comidas'} más` },
    abrigos: { lema: 'Bien abrigado', valores: [20, 35, 50], dice: (valor) => `vuelve con ${valor} puntos más de energía` },
    juguetes: { lema: 'Buena compañía', valores: [10, 20, 30], dice: (valor) => `vuelve ${valor} puntos más feliz y más unido a ti` },
    instrumentos: { lema: 'Canción de viaje', valores: [4, 8, 12], dice: (valor) => `gana ${valor} puntos más de vínculo contigo` },
    luces: { lema: 'Luz en el camino', valores: [20, 40, 60], dice: (valor) => `tiene ${valor} % más de suerte para traer una estampa` },
    guias: { lema: 'Rumbo seguro', valores: [6, 12, 18], dice: (valor) => `tiene ${valor} % más de suerte para traer un objeto y averigua dónde despierta una de tus piezas` },
    joyas: { lema: 'Buena estrella', valores: [5, 10, 15], dice: (valor) => `tiene ${valor} % más de suerte para estampas y objetos` },
  };
  const VINCULO_POR_FELICIDAD = 5;   // los juguetes dan 1 punto de vínculo por cada 5 de felicidad

  // El renglón que cada familia pone en el relato del regreso. {su} y {pieza} se llenan con la pieza que viajó.
  const RELATOS = {
    alas: () => 'Con {su} {pieza} cruzó por el aire y volvió antes.',
    relojes: () => '{Su} {pieza} le marcó el paso y no perdió ni un minuto.',
    mochilas: () => 'En {su} {pieza} cupieron más Mitopuntos de los que esperaba.',
    defensas: () => 'Con {su} {pieza} nadie se atrevió a quitarle lo que juntó.',
    oficios: () => 'Con {su} {pieza} consiguió comida de más por el camino.',
    abrigos: () => '{Su} {pieza} le quitó el frío y el cansancio del camino.',
    juguetes: () => 'Jugó todo el camino con {su} {pieza} y volvió de muy buen humor.',
    instrumentos: () => 'Tocó {su} {pieza} en cada parada y se acordó de ti.',
    luces: (hallazgos) => (hallazgos.estampa ? '{Su} {pieza} alumbró un rincón donde había una estampa.' : '{Su} {pieza} le alumbró el camino de regreso.'),
    guias: (hallazgos) => (hallazgos.objeto ? 'Siguiendo {su} {pieza} dio con un objeto escondido.' : '{Su} {pieza} le enseñó un atajo.') +
      (hallazgos.pista ? ` Y averiguó dónde despierta «${hallazgos.pista}»: está en el Libro de resonancias.` : ''),
    joyas: () => '{Su} {pieza} le dio buena estrella.',
  };

  const aCientos = (puntos) => Math.round(puntos / 100) * 100;
  const conMayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

  /** El nivel (1 a 3) con el que rinde una pieza en un viaje a esa tierra. */
  function nivelDe(ficha, tierra, esTesoro) {
    const nivel = 1 + (ficha.tierra === tierra ? 1 : 0) + (ficha.nivel >= RAREZA_QUE_SUBE ? 1 : 0) + (esTesoro ? 1 : 0);
    return Math.min(NIVEL_MAXIMO, nivel);
  }

  /**
   * Lo que aporta la maleta: de cada familia cuenta su mejor pieza. Devuelve un Map de familia a
   * { ficha, nivel, valor }, en el orden en que se empacaron.
   */
  function efectosDe(fichas, tierra, esTesoro) {
    const efectos = new Map();
    for (const ficha of fichas) {
      const nivel = nivelDe(ficha, tierra, esTesoro(ficha.id)), antes = efectos.get(ficha.familia);
      if (!antes || nivel > antes.nivel) efectos.set(ficha.familia, { ficha, nivel, valor: EFECTOS[ficha.familia].valores[nivel - 1] });
    }
    return efectos;
  }

  /**
   * Cambia el viaje que acaba de armar el portal según lo que va en la maleta y devuelve lo que la maleta halló
   * ({ estampa, objeto }). `duracion` es la fila del portal para ese viaje ([nombre, milisegundos, [MP mínimos,
   * MP máximos], …]); `comidas`, las que se pueden traer; `azar`, un generador de números entre 0 y 1.
   */
  function equipa(viaje, efectos, duracion, comidas, azar) {
    const valor = (familia) => (efectos.has(familia) ? efectos.get(familia).valor : 0);
    const [minimo, maximo] = duracion[2];

    const antes = Math.min(ANTES_A_LO_MAS, valor('alas') + valor('relojes'));
    viaje.fin = viaje.ini + Math.round((viaje.fin - viaje.ini) * (100 - antes) / 100);

    const piso = valor('defensas') ? minimo + (maximo - minimo) * valor('defensas') / 100 : 0;
    viaje.mp = aCientos(Math.max(viaje.mp, piso) * (100 + valor('mochilas')) / 100);

    for (let extra = 0; extra < valor('oficios'); extra++) viaje.com.push(comidas[Math.floor(azar() * comidas.length)]);

    const suerte = valor('joyas');
    const hallazgos = {
      estampa: !viaje.est && azar() * 100 < valor('luces') + suerte,
      objeto: !viaje.acc && azar() * 100 < valor('guias') + suerte,
    };
    if (hallazgos.estampa) viaje.est = true;
    if (hallazgos.objeto) viaje.acc = true;

    const animo = {};
    if (valor('abrigos')) animo.e = valor('abrigos');
    if (valor('juguetes')) animo.f = valor('juguetes');
    if (Object.keys(animo).length) viaje.animo = animo;
    const vinculo = valor('instrumentos') + valor('juguetes') / VINCULO_POR_FELICIDAD;
    if (vinculo) viaje.vin = vinculo;
    return hallazgos;
  }

  /** El relato del regreso: un renglón por cada familia que viajó. */
  function relato(efectos, hallazgos, su, enFrase) {
    return [...efectos].map(([familia, { ficha }]) => RELATOS[familia](hallazgos)
      .replace('{Su}', conMayuscula(su(ficha.nombre))).replace('{su}', su(ficha.nombre))
      .replace('{pieza}', enFrase(ficha.nombre))).join(' ');
  }

  tesoros.maleta = function (portal, base) {
    const zona = portal.uno('#expediciones-dyn');
    if (!zona) return null;
    const escapa = portal.escapa;
    const elegidas = new Map();        // índice de la criatura → ids que van en su maleta

    const criaturas = () => portal.partida().pets;
    const esTesoroDe = (criatura) => (id) => (criatura.tesoros || []).includes(id);
    /** Las comidas que una expedición puede traer: todas menos los pedazos de los platos gigantes. */
    const comidas = () => Object.keys(portal.datos.com).filter((comida) => !(portal.datos.platoDe && portal.datos.platoDe[comida]));

    /** Las piezas que van en la maleta de esa criatura y siguen pudiendo viajar. */
    function carga(indice) {
      const ids = (elegidas.get(indice) || []).filter((id) => base.tengo(id) && !base.ocupada(id));
      elegidas.set(indice, ids);
      return ids.map(base.pieza);
    }

    function destinoDe(tarjeta) {
      const tierra = tarjeta.querySelector('select[name="tierra"]');
      return tierra ? tierra.value : '';
    }

    const puntos = (nivel) => `<span class="ts-nivel" role="img" aria-label="Nivel ${nivel} de ${NIVEL_MAXIMO}">${'●'.repeat(nivel)}${'○'.repeat(NIVEL_MAXIMO - nivel)}</span>`;

    function renglonDeEfecto(efecto) {
      const familia = base.familia(efecto.ficha.familia), regla = EFECTOS[efecto.ficha.familia];
      return `${base.dibujo(familia.clave, 16)} <b>${regla.lema}:</b> ${regla.dice(efecto.valor)} ${puntos(efecto.nivel)}`;
    }

    // ------------------------------------------------------------ lo que se ve en cada tarjeta

    function pintaCarga(tarjeta, indice) {
      const criatura = criaturas()[indice], fichas = carga(indice);
      const efectos = efectosDe(fichas, destinoDe(tarjeta), esTesoroDe(criatura));
      const cuenta = (ficha) => {
        const efecto = efectos.get(ficha.familia);
        return efecto.ficha === ficha ? renglonDeEfecto(efecto) : 'Ya va otra pieza de su familia: esta no suma.';
      };
      tarjeta.querySelector('.ts-maleta').innerHTML =
        `<button type="button" class="btn chico ts-abre">${base.ic('mochila')} ${fichas.length ? `Cambiar la maleta (${fichas.length} de ${CABEN})` : 'Preparar la maleta'}</button>` +
        (fichas.length ? `<ul class="ts-carga">${fichas.map((ficha) => `<li>${portal.icono(ficha.id, 40)}<span><b class="ts-nombre">${escapa(ficha.nombre)}</b><small>${cuenta(ficha)}</small></span>` +
          `<button type="button" class="ts-saca" data-id="${escapa(ficha.id)}" aria-label="Sacar ${escapa(ficha.nombre)} de la maleta">${base.ic('cerrar')}</button></li>`).join('')}</ul>`
          : '<small class="nota">Hasta tres objetos de tu colección. Cada familia cambia el viaje.</small>');
    }

    function decora() {
      base.limpiaDescansos();
      portal.todos('.exps237 > .exp237', zona).forEach((tarjeta, indice) => {
        const criatura = criaturas()[indice], cuerpo = tarjeta.lastElementChild;
        if (!criatura || tarjeta.querySelector('.ts-maleta, .ts-lleva')) return;
        tarjeta.dataset.indice = indice;
        if (criatura.exp) {
          const lleva = (criatura.exp.maleta || []).map(base.pieza).filter(Boolean);
          if (lleva.length) cuerpo.insertAdjacentHTML('beforeend', `<p class="ts-lleva">${base.ic('mochila')} En la maleta: ${lleva.map((ficha) => `<span class="ts-va">${portal.icono(ficha.id, 28)} ${escapa(ficha.nombre)}</span>`).join(' ')}</p>`);
        } else if (tarjeta.querySelector('.exp-form')) {
          cuerpo.insertAdjacentHTML('beforeend', '<div class="ts-maleta"></div>');
          pintaCarga(tarjeta, indice);
        }
      });
    }

    // ------------------------------------------------------------ la ventana para elegir

    function eligeLaMaleta(tarjeta, indice) {
      const criatura = criaturas()[indice], tierra = destinoDe(tarjeta), esTesoro = esTesoroDe(criatura);
      const todas = base.mias();
      if (!todas.length) {
        base.ventana(`La maleta de ${escapa(criatura.name)}`, '<p>Todavía no tienes objetos de colección. Los venden en la <a href="boutique.html">Tienda de Magia</a>, en el <a href="bazar.html">Bazar</a> y en <a href="biblia.html?ver=tiendas">las tiendas de cada tierra</a>.</p>');
        return;
      }
      const porFamilia = new Map(base.FAMILIAS.map((familia) => [familia.clave, todas.filter((ficha) => ficha.familia === familia.clave)]));
      let ids = carga(indice).map((ficha) => ficha.id);
      let abierta = base.FAMILIAS.find((familia) => porFamilia.get(familia.clave).length).clave;

      const marco = base.ventana(`La maleta de ${escapa(criatura.name)}`, '', 'ts-eligemaleta');
      const cuerpo = marco.querySelector('.ts-ventana-cuerpo');

      const fila = (ficha) => {
        const nivel = nivelDe(ficha, tierra, esTesoro(ficha.id)), regla = EFECTOS[ficha.familia], ocupada = base.ocupada(ficha.id), dentro = ids.includes(ficha.id);
        return `<li><button type="button" class="ts-plano ts-pieza${dentro ? ' elegida' : ''}" data-id="${escapa(ficha.id)}" aria-pressed="${dentro}"${ocupada ? ' disabled' : ''}>` +
          `${portal.icono(ficha.id, 48)}<span><b class="ts-nombre">${escapa(ficha.nombre)}</b><small>${escapa(ficha.rareza)}${ficha.tierra ? ` · ${escapa(portal.tierras[ficha.tierra])}` : ''}${esTesoro(ficha.id) ? ' · su tesoro' : ''}</small>` +
          `<small class="ts-efecto">${ocupada ? `No puede salir: ${escapa(ocupada)}.` : `${conMayuscula(regla.dice(regla.valores[nivel - 1]))} ${puntos(nivel)}`}</small></span></button></li>`;
      };

      const pinta = () => {
        const familia = base.familia(abierta), regla = EFECTOS[abierta];
        const lista = [...porFamilia.get(abierta)].sort((una, otra) =>
          Number(Boolean(base.ocupada(una.id))) - Number(Boolean(base.ocupada(otra.id))) ||
          nivelDe(otra, tierra, esTesoro(otra.id)) - nivelDe(una, tierra, esTesoro(una.id)) || otra.nivel - una.nivel || una.nombre.localeCompare(otra.nombre, 'es'));
        cuerpo.innerHTML =
          `<p class="ts-nota">Va a <b>${escapa(portal.tierras[tierra])}</b>. Caben ${CABEN} piezas, una de cada familia. Una pieza rinde más si es de esa tierra, si es Súper rara o mejor, o si es el tesoro de ${escapa(criatura.name)}.</p>` +
          `<div class="ts-familias">${base.FAMILIAS.filter((una) => porFamilia.get(una.clave).length).map((una) => `<button type="button" class="ts-plano ts-familia${una.clave === abierta ? ' abierta' : ''}" data-familia="${una.clave}" aria-pressed="${una.clave === abierta}">` +
            `${base.dibujo(una.clave, 18)} ${una.nombre} <small>${porFamilia.get(una.clave).length}</small></button>`).join('')}</div>` +
          `<p class="ts-lema">${base.dibujo(abierta, 20)} <b>${familia.nombre} · ${regla.lema}.</b> Con ${familia.una} en la maleta, ${escapa(criatura.name)} ${regla.dice(regla.valores[0])}. A nivel 3, ${regla.dice(regla.valores[NIVEL_MAXIMO - 1])}.</p>` +
          `<ul class="ts-lista">${lista.map(fila).join('')}</ul>` +
          `<div class="ts-pie"><span>${ids.length} de ${CABEN} piezas</span><button type="button" class="verde-b ts-listo">Listo</button></div>`;
      };

      cuerpo.addEventListener('click', (toque) => {
        const deFamilia = toque.target.closest('.ts-familia'), dePieza = toque.target.closest('.ts-pieza');
        if (toque.target.closest('.ts-listo')) { marco.close(); return; }
        if (deFamilia) abierta = deFamilia.dataset.familia;
        else if (dePieza) {
          const id = dePieza.dataset.id;
          if (ids.includes(id)) ids = ids.filter((otra) => otra !== id);
          else {
            // una por familia: la nueva toma el lugar de su hermana
            ids = ids.filter((otra) => base.pieza(otra).familia !== abierta);
            if (ids.length >= CABEN) { cuerpo.querySelector('.ts-pie span').textContent = `La maleta está llena: saca una pieza para meter otra.`; return; }
            ids.push(id);
          }
        } else return;
        pinta();
      });
      marco.addEventListener('close', () => {
        elegidas.set(indice, ids);
        pintaCarga(tarjeta, indice);
      });
      pinta();
    }

    // ------------------------------------------------------------ la salida

    /** A qué pieza de la colección le toca que una guía averigüe su rincón: una que aún no despierta ni tiene pista. */
    function piezaParaLaPista(azar) {
      const mio = base.guardado(), sinSaber = base.mias().filter((ficha) => !mio.ecos[ficha.id] && !mio.pistas[ficha.id]);
      return sinSaber.length ? sinSaber[Math.floor(azar() * sinSaber.length)] : null;
    }

    function sale(tarjeta, indice) {
      const tierra = destinoDe(tarjeta), duracion = tarjeta.querySelector('select[name="dur"]').value;
      const fichas = carga(indice);
      const [aviso, fallo] = portal.saleDeExpedicion(indice, tierra, duracion);
      if (fallo) { portal.avisa(aviso, true); return; }

      const criatura = criaturas()[indice], viaje = criatura.exp, fila = portal.duraciones()[duracion];
      let dicho = aviso;
      if (fichas.length) {
        const azar = portal.azar(`maleta${criatura.born || criatura.name}${viaje.ini}`);
        const efectos = efectosDe(fichas, tierra, esTesoroDe(criatura));
        const hallazgos = equipa(viaje, efectos, fila, comidas(), azar);
        const mio = base.guardado(), conPista = efectos.has('guias') ? piezaParaLaPista(azar) : null;
        if (conPista) { mio.pistas[conPista.id] = viaje.fin; hallazgos.pista = conPista.nombre; }
        viaje.maleta = fichas.map((ficha) => ficha.id);
        viaje.relato = relato(efectos, hallazgos, base.su, base.enFrase);
        for (const ficha of fichas) {
          mio.descanso[ficha.id] = viaje.fin + base.DIA;
          base.anota(ficha.id, 'viaje', tierra);
        }
        dicho = `${criatura.name} salió de ${fila[0].toLowerCase()} a ${portal.tierras[tierra]} con ${base.enSerie(fichas.map((ficha) => base.enFrase(ficha.nombre)))} en la maleta. Vuelve en ${base.cuantoFalta(viaje.fin - Date.now())}.`;
      }
      elegidas.delete(indice);
      portal.guarda();
      portal.pinta();
      decora();
      portal.avisa(dicho);
      portal.uno('#aviso').scrollIntoView({ block: 'nearest' });
    }

    const tarjetaDe = (elemento) => elemento.closest('.exp237');

    zona.addEventListener('submit', (envio) => {
      const tarjeta = tarjetaDe(envio.target);
      if (!tarjeta || !envio.target.matches('.exp-form')) return;
      envio.preventDefault();
      sale(tarjeta, +tarjeta.dataset.indice);
    });
    zona.addEventListener('click', (toque) => {
      const tarjeta = tarjetaDe(toque.target);
      if (!tarjeta) return;
      const indice = +tarjeta.dataset.indice, saca = toque.target.closest('.ts-saca');
      if (toque.target.closest('.ts-abre')) eligeLaMaleta(tarjeta, indice);
      else if (saca) {
        elegidas.set(indice, (elegidas.get(indice) || []).filter((id) => id !== saca.dataset.id));
        pintaCarga(tarjeta, indice);
      }
    });
    zona.addEventListener('change', (cambio) => {
      const tarjeta = tarjetaDe(cambio.target);
      if (tarjeta && cambio.target.name === 'tierra' && tarjeta.querySelector('.ts-maleta')) pintaCarga(tarjeta, +tarjeta.dataset.indice);
    });

    const presenta = zona.querySelector('p.centro');
    if (presenta) presenta.insertAdjacentHTML('afterend', `<p class="centro ts-novedad">${base.ic('mochila')} Ahora llevan maleta: empaca hasta tres objetos de tu colección y cada familia cambia el viaje. <a href="tesoros.html#familias">Ver qué hace cada una</a></p>`);
    decora();
    return { decora };
  };

  // Las reglas, sin nada de la página: las usan las pruebas y la página «Tus tesoros» para explicar cada familia.
  tesoros.maleta.reglas = { CABEN, EFECTOS, nivelDe, efectosDe, equipa, relato };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
