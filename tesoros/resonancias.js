// Mitopía · tesoros: cada objeto despierta en un lugar (el aviso en cada lugar y la página resonancias.html).
//
// Cada pieza tiene un rincón de Mitopía donde cobra vida (los datos están en ecos.js). Si entras a ese lugar con
// la pieza en la mochila, algo empieza a vibrar: al tocarlo la pieza despierta, cuenta lo que pasó, deja un
// premio y gana su página en el Libro de resonancias. El libro dice en qué tierra buscar; el lugar exacto se
// averigua con una pista (cuesta Mitopuntos) o lo trae una guía en la maleta de expedición.
//
// Se guarda en `clasico.tesoros`: `ecos` ({ id: día en que despertó }), `pistas` ({ id: desde cuándo se sabe su
// rincón, en milisegundos }) y, para que el portal sepa cuándo pedir este módulo sin cargar el catálogo,
// `llamadas` (los lugares donde despierta algo que tienes) y `cuenta` (cuántas piezas había al calcularlas).
//
// Usa de `portal`: partida, guarda, paga, avisa, hoy, lugar, escapa, numero, icono, uno, tierras, datos, experiencia y
// diario. De `base`: pieza, mias, tengo, quienLaLleva, guardado, anota, ventana, RUEDA, tu, enFrase y los textos.
(function (tesoros) {
  'use strict';

  const PREMIO = 1000;             // Mitopuntos por despertar una pieza (una sola vez por pieza)
  const EXPERIENCIA = 2;
  const PISTA = 500;               // lo que cuesta saber el rincón exacto
  const PESO_DE_LA_AFIN = 4;       // cuánto más probable es que una pieza despierte en un lugar afín a su familia
  const CENTRO = 'isla';           // donde despiertan las piezas sin tierra

  // El reparto de rincones no usa el azar: sale del nombre de cada pieza (base.js trae la cuenta).
  const numeroDe = (texto) => tesoros.numeroDe(texto);

  /** Las reglas de los rincones sobre unos datos (los de ecos.js) y unas tierras ({ id: nombre }). */
  function reglasCon({ LUGARES, ARRANQUES, UNICAS }, tierras) {
    const tierraDe = (clave) => {
      const prefijo = clave.split('-')[0];
      return clave.includes('-') && tierras[prefijo] ? prefijo : CENTRO;
    };
    const porTierra = {};
    for (const clave of Object.keys(LUGARES)) (porTierra[tierraDe(clave)] = porTierra[tierraDe(clave)] || []).push(clave);

    /** La clave del lugar donde despierta esa pieza. */
    function rinconDe(ficha) {
      if (UNICAS[ficha.id]) return UNICAS[ficha.id][0];
      const lugares = porTierra[ficha.tierra] || porTierra[CENTRO];
      const pesos = lugares.map((clave) => (LUGARES[clave][2].includes(ficha.familia) ? PESO_DE_LA_AFIN : 1));
      let resto = numeroDe(ficha.id) % pesos.reduce((suma, peso) => suma + peso, 0);
      return lugares.find((clave, lugar) => (resto -= pesos[lugar]) < 0);
    }

    /** Lo que se cuenta cuando esa pieza despierta. `tu(nombre)` da «tu» o «tus»; `enFrase`, el nombre a media frase. */
    function historiaDe(ficha, tu, enFrase) {
      if (UNICAS[ficha.id]) return UNICAS[ficha.id][1];
      const arranques = ARRANQUES[ficha.familia], pasa = LUGARES[rinconDe(ficha)][3];
      const arranque = arranques[numeroDe(`${ficha.id}·arranque`) % arranques.length];
      return `${arranque.replace('{tu}', tu(ficha.nombre)).replace('{pieza}', enFrase(ficha.nombre))} ${pasa[numeroDe(`${ficha.id}·lugar`) % pasa.length]}`;
    }

    const nombreDe = (clave) => LUGARES[clave][1];
    /** La dirección de un lugar: su página, vestida de ese lugar si es un interior («?en=…»). */
    const direccionDe = (clave) => `${LUGARES[clave][0]}.html${clave === LUGARES[clave][0] ? '' : `?en=${clave}`}`;

    return { tierraDe, rinconDe, historiaDe, nombreDe, direccionDe, lugares: Object.keys(LUGARES) };
  }

  tesoros.resonancias = function (portal, base, publicado) {
    const reglas = reglasCon(publicado.ecos, portal.tierras), escapa = portal.escapa, hoy = portal.hoy();
    const mio = base.guardado();
    const conMayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);

    const despierta = (id) => Boolean(mio.ecos[id]);
    const seSabeSuRincon = (id) => Boolean(mio.pistas[id]) && mio.pistas[id] <= Date.now();
    /** Las piezas de la mochila que todavía no despiertan. */
    const dormidas = () => base.mias().filter((ficha) => !despierta(ficha.id));

    /** Pone al día lo que el portal mira para saber si en un lugar despierta algo. Devuelve true si cambió. */
    function ponAlDia() {
      const llamadas = [...new Set(dormidas().map(reglas.rinconDe))].sort(), cuenta = portal.partida().owned.length;
      const cambio = cuenta !== mio.cuenta || llamadas.join() !== (mio.llamadas || []).join();
      mio.llamadas = llamadas;
      mio.cuenta = cuenta;
      return cambio;
    }

    // ------------------------------------------------------------ en el lugar

    /** Las piezas que despiertan en el lugar que se está viendo y están en la mochila (no de viaje). */
    const lasDeAqui = () => dormidas().filter((ficha) => reglas.rinconDe(ficha) === portal.lugar() && !base.quienLaLleva(ficha.id));

    function despiertaLa(ficha) {
      const lugar = reglas.rinconDe(ficha), historia = reglas.historiaDe(ficha, base.tu, base.enFrase);
      mio.ecos[ficha.id] = hoy;
      delete mio.pistas[ficha.id];
      const avisos = portal.experiencia(EXPERIENCIA);
      portal.paga(PREMIO);
      portal.diario(`${conMayuscula(base.enFrase(ficha.nombre))} despertó en ${reglas.nombreDe(lugar)}.`);
      base.anota(ficha.id, 'eco', reglas.nombreDe(lugar));
      ponAlDia();
      portal.guarda();
      pintaLaLlamada();
      const total = Object.keys(mio.ecos).length;
      base.ventana(`¡${escapa(ficha.nombre)} despertó!`,
        `<div class="ts-eco"><span class="ts-eco-pieza">${portal.icono(ficha.id, 96)}</span><p class="ts-eco-historia">${escapa(historia)}</p>` +
        `<p class="ts-eco-premio"><b>+${portal.numero(PREMIO)} MP</b> y una página nueva en tu Libro de resonancias (llevas ${total}).</p>` +
        (avisos.length ? `<p class="nota">${escapa(avisos.join(' '))}</p>` : '') +
        '<p class="ts-eco-botones"><a class="btn azul" href="resonancias.html">Ver el libro</a> <button type="button" class="verde-b ts-cierra">Seguir</button></p></div>', 'ts-ventana-eco');
    }

    function pintaLaLlamada() {
      const anterior = portal.uno('.ts-llamada');
      if (anterior) anterior.remove();
      const aqui = portal.pagina === 'resonancias' ? [] : lasDeAqui();
      const aviso = window.MITOPIA_AVISOS.lugarDelAviso();
      if (!aqui.length || !aviso) return;
      const llamada = document.createElement('div');
      llamada.className = 'ts-llamada';
      llamada.setAttribute('role', 'status');
      llamada.innerHTML = `<span class="ts-chispa" aria-hidden="true">✦</span><div><b>Algo en tu mochila está vibrando…</b><small>${aqui.length === 1 ? 'Uno de tus objetos reconoce este lugar.' : `${aqui.length} de tus objetos reconocen este lugar.`}</small></div>` +
        '<button type="button" class="verde-b ts-despierta">Ver qué es</button>';
      llamada.querySelector('.ts-despierta').addEventListener('click', () => despiertaLa(lasDeAqui()[0]));
      aviso.after(llamada);
    }

    // ------------------------------------------------------------ el libro

    function compraLaPista(id) {
      const partida = portal.partida();
      if (partida.coins < PISTA) { portal.avisa(`Te faltan Mitopuntos: la pista cuesta ${portal.numero(PISTA)} MP.`, true); return; }
      portal.paga(-PISTA);
      mio.pistas[id] = 1;
      portal.guarda();
      pintaElLibro();
    }

    function hojaDormida(ficha) {
      const lugar = reglas.rinconDe(ficha), tierra = portal.enFrase('de', reglas.tierraDe(lugar)), viajera = base.quienLaLleva(ficha.id);
      let pista;
      if (seSabeSuRincon(ficha.id)) pista = `<span>Despierta en <b>${escapa(reglas.nombreDe(lugar))}</b>.</span>${viajera ? `<small class="nota">Ahora está de viaje con ${escapa(viajera.name)}.</small>` : `<a class="btn chico verde-b" href="${escapa(reglas.direccionDe(lugar))}">Ir</a>`}`;
      else pista = `<span>Despierta en algún rincón <b>${escapa(tierra)}</b>.</span><button type="button" class="chico ts-pista" data-id="${escapa(ficha.id)}">Pista · ${portal.numero(PISTA)} MP</button>`;
      return `<li class="ts-hoja dormida">${portal.icono(ficha.id, 48)}<div><b class="ts-nombre">${escapa(ficha.nombre)}</b>${pista}</div></li>`;
    }

    function hojaDespierta(ficha) {
      const lugar = reglas.rinconDe(ficha);
      return `<li class="ts-hoja despierta">${portal.icono(ficha.id, 48)}<div><b class="ts-nombre">${escapa(ficha.nombre)}</b><span>Despertó en ${escapa(reglas.nombreDe(lugar))} el ${escapa(base.fechaLarga(mio.ecos[ficha.id]))}.</span>` +
        `<details><summary>Lo que pasó</summary><p>${escapa(reglas.historiaDe(ficha, base.tu, base.enFrase))}</p></details></div></li>`;
    }

    function pintaElLibro() {
      const zona = portal.uno('#resonancias-dyn');
      if (!zona) return;
      const todas = Object.keys(portal.datos.acc).map(base.pieza);
      const despiertas = todas.filter((ficha) => despierta(ficha.id));
      const tierras = [CENTRO, ...base.RUEDA.map(([tierra]) => tierra).filter((tierra) => tierra !== CENTRO)];
      const cajas = tierras.map((tierra) => {
        const suyas = todas.filter((ficha) => reglas.tierraDe(reglas.rinconDe(ficha)) === tierra);
        const yaDespiertas = suyas.filter((ficha) => despierta(ficha.id)), esperan = suyas.filter((ficha) => !despierta(ficha.id) && base.tengo(ficha.id));
        const faltan = suyas.length - yaDespiertas.length - esperan.length;
        return `<div class="caja ts-libro-tierra"><h2><img src="img/escudos/esc-${tierra}-64.webp" width="28" height="28" alt=""> ${escapa(portal.tierras[tierra])} <small>${yaDespiertas.length} de ${suyas.length}</small></h2><div class="in">` +
          (esperan.length ? `<h3>Esperan su rincón</h3><ul class="ts-hojas">${esperan.map(hojaDormida).join('')}</ul>` : '') +
          (yaDespiertas.length ? `<h3>Ya despertaron</h3><ul class="ts-hojas">${yaDespiertas.map(hojaDespierta).join('')}</ul>` : '') +
          `<p class="nota">${faltan ? `${faltan === 1 ? 'Queda 1 pieza' : `Quedan ${faltan} piezas`} de esta tierra por conseguir.` : '¡Ya conseguiste todas las piezas de esta tierra!'}</p></div></div>`;
      }).join('');
      zona.innerHTML = `<p class="centro">Cada objeto de colección tiene un rincón de Mitopía donde cobra vida. Entra a ese lugar con la pieza en tu mochila y toca lo que vibra: despierta, te cuenta lo que pasó y te deja <b>${portal.numero(PREMIO)} MP</b>.</p>` +
        `<p class="centro">Has despertado <b>${despiertas.length}</b> de ${todas.length} piezas.</p><div class="ts-barra" role="meter" aria-valuemin="0" aria-valuemax="${todas.length}" aria-valuenow="${despiertas.length}" aria-label="Piezas despiertas"><i style="width:${(100 * despiertas.length / todas.length).toFixed(1)}%"></i></div>` +
        '<p class="centro nota">El libro dice en qué tierra buscar. El lugar exacto lo averiguas con una pista, o lo trae una brújula, un mapa o un catalejo en la maleta de una expedición.</p>' +
        `<div class="ts-libro">${cajas}</div>`;
    }

    const zonaDelLibro = portal.uno('#resonancias-dyn');
    if (zonaDelLibro) {
      zonaDelLibro.addEventListener('click', (toque) => {
        const pista = toque.target.closest('.ts-pista');
        if (pista) compraLaPista(pista.dataset.id);
      });
    }
    if (ponAlDia()) portal.guarda();
    pintaElLibro();
    pintaLaLlamada();
    return { reglas };
  };

  // Las reglas, sin nada de la página: las usan las pruebas.
  tesoros.resonancias.reglas = { PREMIO, PISTA, numeroDe, reglasCon };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
