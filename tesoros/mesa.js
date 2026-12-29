// Mitopía · tesoros: la Mesa Raíz, el tablero donde se juega el Duelo de tesoros.
//
// La usan la página del Duelo, la llave de la Copa y los duelos en vivo del Estadio. Aquí se dibuja el tablero (el campo
// ilustrado, la mesa con una casilla por ronda, las dos bandas y tu mano) y se lleva un duelo de principio a fin; las
// reglas están en cartas.js. Quien abre un duelo dice contra quién, con qué cartas y qué hacer al terminar.
//
//   mesa.abre({ zona, rival, mias, suyas, de, campo, rotulo, alTerminar, porque })
//     rival       { nombre, cara(lado), astucia, firma, bajo, gana, pierde, saluda, pista }
//     de          lo que trae cada lado al empezar (`empieza` de cartas.js)
//     alTerminar  (resultado, duelo) → { premio, botones }: lo que se ganó y qué se puede hacer después
//   mesa.atiende(boton)  si el botón es de la mesa, lo atiende y responde true
//   mesa.tablero(…) y mesa.alDia(nodo, …)   solo el dibujo, para quien lleva el duelo por su cuenta (los duelos en vivo)
//   mesa.tuCara(lado)    el Mitpet que está contigo
//
// Usa de `portal`: uno, escapa, azar, quieto, sonido, confeti, partida, criaturaVista, retrato y pintaRetratos.
(function (tesoros) {
  'use strict';

  const VUELO = 420;               // milisegundos que tarda una carta en llegar a su casilla
  const HOJA = 'img/duelo/hoja.webp';

  // Los sonidos de la mesa: [frecuencia, desde cuándo, cuánto dura, onda, volumen].
  const SONIDOS = {
    choque: [[98, 0.38, 0.22, 'triangle', 0.16], [147, 0.38, 0.12, 'square', 0.03]],
    yo: [[659, 0.5, 0.12, 'triangle', 0.1], [880, 0.6, 0.24, 'triangle', 0.1]],
    el: [[330, 0.5, 0.14, 'triangle', 0.09], [262, 0.62, 0.26, 'triangle', 0.09]],
    empate: [[440, 0.5, 0.12, 'triangle', 0.08], [440, 0.64, 0.16, 'triangle', 0.08]],
    // Las cuatro primeras notas del himno de la Copa.
    triunfo: [[392, 0, 0.18, 'triangle', 0.12], [523, 0.16, 0.18, 'triangle', 0.12], [659, 0.32, 0.18, 'triangle', 0.12], [784, 0.48, 0.55, 'triangle', 0.14], [523, 0.48, 0.55, 'sine', 0.08]],
  };

  tesoros.mesa = function (portal, base, publicado) {
    const { reglas, carta, reves, leyenda, enCelular } = publicado.cartas;
    const { empieza, juega, conSusFirmas, rondasQueQuedan, terminado, comoTermino, eligeRival } = reglas;
    const { campos } = publicado, escapa = portal.escapa;
    let mesa = null;               // el duelo en curso: lo que se dijo en `abre` y { duelo, fase, elegida, suLugar, jugadas, final, recien }

    const hojas = (cuantas) => `${cuantas} ${cuantas === 1 ? 'hoja' : 'hojas'}`;
    const vale = (cuanto) => (cuanto > 1 ? ` (vale ${hojas(cuanto)})` : '');
    const conSigno = (cuanto) => (cuanto > 0 ? `+${cuanto}` : `−${-cuanto}`);

    /** En la mesa, la criatura que te acompaña no pasea por la pantalla (como en los demás juegos): taparía tu mano. */
    const enLaMesa = (si) => document.body.classList.toggle('ts-en-la-mesa', si);

    function suena(nombre) {
      const { sonido } = portal;
      if (sonido.ok() && sonido.ctx()) for (const nota of SONIDOS[nombre]) sonido.nota(...nota);
    }

    // --- el tablero

    /** El Mitpet que está contigo, en la banda de abajo. */
    function tuCara(lado) {
      const { pets } = portal.partida(), mitpet = pets[portal.criaturaVista()] || pets[0];
      return mitpet ? `<span class="ts-retrato ts-mitpet" style="width:${lado}px;height:${lado}px">${portal.retrato(mitpet, lado)}</span>` : '';
    }

    const lasHojas = (puntos) => `<span class="ts-puntos" role="img" aria-label="${hojas(puntos)}"><img src="${HOJA}" width="30" height="30" alt=""><b>${puntos}</b></span>`;

    /** Lo que cambia en la banda de un lado: lo que trae, cuántas cartas le quedan y sus hojas. */
    function losDatos({ nombre, bajo = '', boton = '' }, { mano, mazo, puntos, mas }) {
      const enLaMano = Array.from({ length: mano.length }, () => '<i></i>').join('');
      return `<span class="ts-jugador"><b class="ts-nombre">${escapa(nombre)}</b><small>${bajo}${mas ? ` <b class="ts-trae">${mas.por} ${conSigno(mas.cuanto)}</b>` : ''}</small></span>` +
        `<span class="ts-monton" role="img" aria-label="${mano.length} en la mano y ${mazo.length} en el mazo"><span>${enLaMano}</span><small>${mazo.length ? `y ${mazo.length} en el mazo` : 'mazo vacío'}</small></span>` +
        `${lasHojas(puntos)}${boton}`;
    }

    /** La banda de un lado. `quien`: { nombre, cara(lado), bajo, boton }. */
    const banda = (quien, lado, clase) => `<div class="ts-lado ${clase}">${quien.cara(enCelular.matches ? 44 : 56)}<div class="ts-datos">${losDatos(quien, lado)}</div></div>`;

    /** La carta que ya se jugó, en su casilla, con la fuerza a la que llegó. */
    const jugada = (laCarta, { fuerza }, clase) => `${carta(laCarta, clase)}<b class="ts-suma">${fuerza}</b>`;

    /** Una ronda en el tablero: arriba la carta del rival, abajo la tuya y en medio la hoja que se juega. */
    function casilla(lugar, fallo, recien, { nombres, vale: enJuego, suya, mia, activa }) {
      if (fallo) {
        const deQuien = fallo.gana || 'nadie', cuenta = `Ronda ${lugar + 1}: ${nombres.el}, ${fallo.suya.nombre} (${fallo.el.fuerza}). ${nombres.yo}, ${fallo.mia.nombre} (${fallo.yo.fuerza}). `;
        return `<li class="ts-ronda-jugada${recien ? ' recien' : ''}" data-gana="${deQuien}" aria-label="${escapa(cuenta)}${fallo.gana ? `Gana ${escapa(nombres[fallo.gana])}` : 'Empate'}">` +
          `<span class="ts-casilla suya">${jugada(fallo.suya, fallo.el, fallo.gana === 'yo' ? 'vencida' : '')}</span>` +
          `<span class="ts-medalla">${fallo.gana ? `<img src="${HOJA}" width="24" height="24" alt="">${fallo.vale > 1 ? `<b>${fallo.vale}</b>` : ''}` : '<b>=</b>'}</span>` +
          `<span class="ts-casilla mia">${jugada(fallo.mia, fallo.yo, fallo.gana === 'el' ? 'vencida' : '')}</span></li>`;
      }
      return `<li class="${activa ? 'ts-activa' : 'ts-por-jugar'}"${activa ? '' : ' aria-hidden="true"'}><span class="ts-casilla suya">${activa ? suya : ''}</span>` +
        `<span class="ts-medalla">${activa ? `<img src="${HOJA}" width="24" height="24" alt="">${enJuego > 1 ? `<b>${enJuego}</b>` : ''}` : `<b>${lugar + 1}</b>`}</span>` +
        `<span class="ts-casilla mia">${activa ? mia : ''}</span></li>`;
    }

    /** La tabla de la Mesa Raíz: el letrero de la ronda y las casillas. */
    function laRaiz({ duelo, jugadas, el, yo, titulo, suya = '', mia = '', recien = false }) {
      const rondas = jugadas.length + rondasQueQuedan(duelo);
      const lasCasillas = Array.from({ length: rondas }, (_, lugar) => casilla(lugar, jugadas[lugar], recien && lugar === jugadas.length - 1, {
        nombres: { el: el.nombre, yo: yo.nombre }, vale: duelo.enJuego, suya, mia, activa: !!suya && lugar === jugadas.length,
      })).join('');
      return `<h3 class="ts-ronda">${titulo}</h3><ol class="ts-casillas" style="--rondas:${Math.max(6, rondas)}">${lasCasillas}</ol>`;
    }

    /**
     * El dibujo del tablero. `el` y `yo` son las dos bandas ({ nombre, cara, bajo, boton }); `jugadas`, lo que devolvió
     * `juega` en cada ronda; `suya` y `mia`, lo que hay en la casilla de esta ronda; `recien`, si la última se acaba de jugar.
     */
    function tablero(como) {
      const { duelo, el, yo, presenta = '' } = como, campo = campos.por(duelo.campo);
      return `<div class="ts-tablero" data-campo="${campo.clave || 'cielo'}">${campos.escena(campo, '(max-width:700px) 100vw, 960px', 'ts-campo')}` +
        `${banda(el, duelo.el, 'ts-suyo')}<div class="ts-raiz">${laRaiz(como)}</div>${banda(yo, duelo.yo, 'ts-mio')}${presenta}</div>`;
    }

    /** Pone al día un tablero ya pintado: el campo y los retratos se quedan donde están. */
    function alDia(nodo, como) {
      const { duelo, el, yo } = como;
      portal.uno('.ts-raiz', nodo).innerHTML = laRaiz(como);
      portal.uno('.ts-suyo .ts-datos', nodo).innerHTML = losDatos(el, duelo.el);
      portal.uno('.ts-mio .ts-datos', nodo).innerHTML = losDatos(yo, duelo.yo);
    }

    /** Lo que se ve un momento al sentarse: el campo entero y quién contra quién. */
    function presentacion({ rival, campo, rotulo }) {
      const lado = enCelular.matches ? 84 : 132, lugar = campos.por(campo);
      return `<div class="ts-presenta" aria-hidden="true">${campos.escena(lugar, '(max-width:700px) 100vw, 960px', 'ts-campo')}<span class="ts-contra">${rival.cara(lado)}<img src="img/duelo/emblema.webp" width="${lado}" height="${lado}" alt="">${tuCara(lado)}</span>` +
        `<b>${rotulo ? `${escapa(rotulo)} · ` : ''}${escapa(lugar.nombre)}</b></div>`;
    }

    // --- lo que se lee

    const laCuenta = ({ partes, fuerza }) => `<ul class="ts-cuenta">${partes.map(([porQue, cuanto], lugar) => `<li><span>${porQue}</span><b>${lugar ? conSigno(cuanto) : cuanto}</b></li>`).join('')}` +
      `<li class="ts-total"><span>Total</span><b>${fuerza}</b></li></ul>`;

    /** Lo que las firmas van a hacer en esta ronda. `mia` es la carta que tienes elegida, si hay. */
    function avisosDeLasFirmas({ duelo, rival }, mia) {
      const sinCarta = { familia: '', tierra: '', nivel: 0 }, { trae, alReves } = conSusFirmas(duelo, { yo: mia || sinCarta, el: sinCarta }, { yo: 0, el: 0 });
      const renglones = [], suNombre = escapa(rival.nombre);
      for (const [quien, deQuien] of [['yo', 'tu carta'], ['el', `la carta de ${suNombre}`]]) {
        for (const [firma, cuanto] of trae[quien].porFirma) renglones.push(`<b>${firma}:</b> ${deQuien} ${cuanto > 0 ? `suma ${cuanto}` : `pierde ${-cuanto}`} en esta ronda.`);
        if (trae[quien].callada) renglones.push(`<b>${duelo[quien === 'yo' ? 'el' : 'yo'].firma.nombre}:</b> ${deQuien} juega sin habilidad en esta ronda.`);
      }
      if (alReves) renglones.push('<b>Cielo volteado:</b> la rueda de las tierras gira al revés.');
      return { renglones, alReves };
    }

    /** Lo que se cuenta al terminar una ronda: quién ganó y lo que cada carta dejó para después. */
    function cronica({ duelo, rival }, fallo) {
      const renglones = [], suNombre = escapa(rival.nombre);
      if (fallo.como === 'vuelo') renglones.push(fallo.gana === 'yo' ? 'Empataron en fuerza, y tu carta con «Vuelo» gana los empates.' : `Empataron en fuerza, y la carta con «Vuelo» de ${suNombre} gana los empates.`);
      if (fallo.como === 'aguante') renglones.push('Faltó muy poco: el abrigo aguantó y la ronda queda en empate.');
      if (fallo.como === 'firma') renglones.push(`${duelo[fallo.deQuien].firma.nombre}: la primera ronda que pierde ${fallo.deQuien === 'yo' ? 'tu lado' : suNombre} queda en empate.`);
      if (!fallo.gana && !terminado(duelo)) renglones.push(`La hoja se queda en la mesa: la siguiente ronda vale ${duelo.enJuego}.`);
      for (const [quien, deQuien, laCarta] of [['yo', 'Tu', fallo.mia], ['el', 'Su', fallo.suya]]) {
        const { mas, ve } = duelo[quien];
        if (laCarta.familia === 'defensas' && !fallo[quien].callada) renglones.push(`${deQuien} ${base.enFrase(escapa(laCarta.nombre))} bloqueó la habilidad y la ventaja de tierra de la carta de enfrente.`);
        if (mas) renglones.push(`${mas.por}: ${deQuien.toLowerCase()} siguiente carta entra con ${Math.abs(mas.cuanto)} ${mas.cuanto > 0 ? 'más' : 'menos'}.`);
        if (ve) renglones.push(quien === 'yo' ? 'Rumbo: en la siguiente ronda ves su carta antes de elegir.' : `Rumbo: en la siguiente ronda ${suNombre} elige después de ver tu carta.`);
        if (fallo[quien].vuelve) renglones.push(`Otra vez: ${deQuien.toLowerCase()} ${base.enFrase(escapa(laCarta.nombre))} vuelve al mazo.`);
      }
      return renglones.map((renglon) => `<li>${renglon}</li>`).join('');
    }

    // --- lo que va debajo del tablero

    function tuMano() {
      const { duelo, elegida } = mesa, laElegida = elegida >= 0 ? duelo.yo.mano[elegida] : null;
      const { renglones, alReves } = avisosDeLasFirmas(mesa, laElegida), campo = duelo.yo.enCasa ? '' : duelo.campo;
      return `<ul class="ts-mano" aria-label="Tu mano">${duelo.yo.mano.map((laCarta, lugar) => `<li><button type="button" class="ts-plano ts-naipe${lugar === elegida ? ' elegida' : ''}" data-lugar="${lugar}" aria-pressed="${lugar === elegida}">${carta(laCarta, campo && laCarta.tierra === campo ? 'en-casa' : '')}</button></li>`).join('')}</ul>` +
        `<div class="ts-detalle" role="status">${laElegida ? `<p>${leyenda(laElegida, { campo, alReves })}</p>` : '<p>Toca una carta de tu mano para ver lo que hace.</p>'}` +
        `${renglones.length ? `<ul class="ts-avisos">${renglones.map((renglon) => `<li>${renglon}</li>`).join('')}</ul>` : ''}` +
        `${laElegida ? '<button type="button" class="verde-b ts-juega">Jugar esta carta</button>' : ''}</div>`;
    }

    function elVeredicto() {
      const { duelo, rival } = mesa, fallo = mesa.jugadas[mesa.jugadas.length - 1];
      return `<div class="ts-veredicto" data-gana="${fallo.gana || 'nadie'}"><div class="ts-jugadas"><div class="ts-jugada"><b>${escapa(fallo.mia.nombre)}</b><small>Tu carta</small>${laCuenta(fallo.yo)}</div>` +
        `<div class="ts-jugada"><b>${escapa(fallo.suya.nombre)}</b><small>La de ${escapa(rival.nombre)}</small>${laCuenta(fallo.el)}</div></div>` +
        `<ul class="ts-cronica">${cronica(mesa, fallo)}</ul><p class="centro"><button type="button" class="verde-b ts-sigue">${terminado(duelo) ? 'Ver el resultado' : 'Siguiente ronda'}</button></p></div>`;
    }

    function elFinal() {
      const { rival, final } = mesa;
      return `<div class="ts-final ${final.resultado}">${rival.cara(72)}<div><h3>${final.titulo}</h3>${final.porque ? `<p>${final.porque}</p>` : ''}<p class="ts-dicho">«${escapa(final.dicho)}»</p>` +
        `<div class="ts-ganado">${final.premio}</div>${final.resultado === 'yo' && rival.pista ? `<p class="ts-pista">Antes de irse, ${escapa(rival.nombre)} te dice bajito: «${escapa(rival.pista)}»</p>` : ''}` +
        `<p class="ts-final-botones">${final.botones}</p></div></div>`;
    }

    // --- el duelo en curso

    function elTitulo() {
      const { duelo, fase, jugadas, rival } = mesa, ultima = jugadas[jugadas.length - 1];
      if (fase === 'elige') return `Ronda ${duelo.ronda} de ${duelo.ronda - 1 + rondasQueQuedan(duelo)}${vale(duelo.enJuego)}`;
      if (ultima.gana === 'yo') return `¡Ganas la ronda!${vale(ultima.vale)}`;
      return ultima.gana === 'el' ? `La ronda es de ${escapa(rival.nombre)}${vale(ultima.vale)}` : 'Empate';
    }

    /** Lo que hay que dibujar en el tablero ahora mismo. */
    function elTablero() {
      const { rival, duelo, fase, final, jugadas, suLugar, elegida, recien, tuBajo } = mesa;
      const enJuego = fase === 'elige' && {
        suya: suLugar >= 0 ? carta(duelo.el.mano[suLugar], 'a-la-vista') : reves(),
        mia: elegida >= 0 ? carta(duelo.yo.mano[elegida], 'fantasma') : '<span class="ts-carta ts-hueco">Tu carta</span>',
      };
      return {
        duelo, jugadas, recien, titulo: elTitulo(), ...enJuego,
        el: { nombre: rival.nombre, cara: rival.cara, bajo: rival.bajo },
        yo: { nombre: 'Tú', cara: tuCara, bajo: tuBajo, boton: final ? '' : '<button type="button" class="chico gris ts-sale">Dejar el duelo</button>' },
      };
    }

    /** Pinta la mesa: entera al sentarse (`desdeCero`) y, después, solo lo que cambió. */
    function pinta(desdeCero = false) {
      const { zona, fase, final } = mesa, abajo = final ? elFinal() : fase === 'fallo' ? elVeredicto() : tuMano();
      if (desdeCero) {
        zona.innerHTML = `<div class="ts-mesa">${tablero({ ...elTablero(), presenta: presentacion(mesa) })}<div class="ts-abajo"></div></div>`;
        portal.pintaRetratos();
      } else alDia(portal.uno('.ts-tablero', zona), elTablero());
      portal.uno('.ts-abajo', zona).innerHTML = abajo;
      portal.uno('.ts-mesa', zona).dataset.fase = final ? 'final' : fase;
      mesa.recien = false;
    }

    /** Si tu Rumbo te deja ver su carta, el rival la decide desde ahora. */
    function preparaLaRonda() {
      mesa.elegida = -1;
      mesa.suLugar = mesa.duelo.yo.ve ? eligeRival(mesa.duelo, mesa.rival.astucia, base.vence, Math.random) : -1;
    }

    /** Lleva una carta desde donde estaba (`desde`, su caja en la pantalla) hasta la casilla donde ya está pintada. */
    function vuela(laCarta, desde, volteando) {
      if (portal.quieto() || !laCarta || !laCarta.animate || !desde) return;
      const hasta = laCarta.getBoundingClientRect();
      const x = desde.left + desde.width / 2 - hasta.left - hasta.width / 2, y = desde.top + desde.height / 2 - hasta.top - hasta.height / 2;
      laCarta.animate([
        { transform: `translate(${x}px,${y}px) scale(${desde.width / hasta.width}) rotateY(${volteando ? 180 : 0}deg)` },
        { transform: `translate(${x * 0.1}px,${y * 0.1}px) scale(1.25) rotateY(0)`, offset: 0.75 },
        { transform: 'none' },
      ], { duration: VUELO, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' });
    }

    function juegaLaRonda() {
      const { zona, duelo, rival, elegida } = mesa;
      const cajaDe = (selector) => { const nodo = portal.uno(selector, zona); return nodo && nodo.getBoundingClientRect(); };
      const deTuMano = cajaDe('.ts-naipe.elegida .ts-carta'), deSuMano = cajaDe('.ts-suyo .ts-monton span');
      const suLugar = mesa.suLugar >= 0 ? mesa.suLugar : eligeRival(duelo, rival.astucia, base.vence, Math.random, duelo.el.ve ? duelo.yo.mano[elegida] : null);
      const fallo = juega(duelo, elegida, suLugar, base.vence, Math.random);
      mesa.jugadas.push(fallo);
      Object.assign(mesa, { fase: 'fallo', recien: true });
      pinta();
      vuela(portal.uno('.recien .mia .ts-carta', zona), deTuMano, false);
      vuela(portal.uno('.recien .suya .ts-carta', zona), deSuMano, true);
      suena('choque');
      suena(fallo.gana || 'empate');
      portal.uno('.ts-sigue', zona).focus({ preventScroll: true });
      portal.uno('.ts-tablero', zona).scrollIntoView({ block: 'nearest' });
    }

    function sigue() {
      const { zona, duelo, rival } = mesa, resultado = terminado(duelo);
      if (!resultado) {
        mesa.fase = 'elige';
        preparaLaRonda();
        pinta();
        return;
      }
      const dicho = resultado === 'yo' ? rival.pierde : resultado === 'el' ? rival.gana : 'Quedamos a mano. La siguiente lo decide.';
      mesa.final = { resultado, dicho, ...comoTermino(duelo, resultado, escapa(rival.nombre)), ...mesa.alTerminar(resultado, duelo) };
      pinta();
      if (resultado === 'yo') {
        suena('triunfo');
        portal.confeti(portal.uno('.ts-mesa', zona), 70, 50, 40);
      }
      portal.uno('.ts-final', zona).scrollIntoView({ block: 'nearest' });
    }

    function abre({ zona, rival, mias, suyas, de = {}, campo = '', rotulo = '', tuBajo = '', alTerminar }) {
      mesa = {
        zona, rival, campo, rotulo, tuBajo, alTerminar, duelo: empieza(mias, suyas, Math.random, { ...de, el: { firma: rival.firma || null, ...de.el }, campo }),
        fase: 'elige', elegida: -1, suLugar: -1, jugadas: [], final: null, recien: false,
      };
      preparaLaRonda();
      enLaMesa(true);
      pinta(true);
      zona.scrollIntoView({ block: 'start' });
    }

    function cierra() {
      mesa = null;
      enLaMesa(false);
    }

    /** Lo que hace cada botón de la mesa. Devuelve si el botón era suyo. */
    function atiende(boton) {
      if (!mesa) return false;
      const { zona, fase } = mesa;
      if (boton.matches('.ts-naipe') && fase === 'elige') {
        mesa.elegida = +boton.dataset.lugar;
        pinta();
        portal.uno('.ts-juega', zona).focus({ preventScroll: true });
        // En celular «Jugar esta carta» queda bajo la barra de abajo: la página se acerca lo justo para verlo.
        portal.uno('.ts-detalle', zona).scrollIntoView({ block: 'nearest' });
      } else if (boton.matches('.ts-juega') && mesa.elegida >= 0) juegaLaRonda();
      else if (boton.matches('.ts-sigue')) sigue();
      else return false;
      return true;
    }

    enCelular.addEventListener('change', () => { if (mesa) pinta(true); });
    return { abre, cierra, atiende, tablero, alDia, tuCara, abierta: () => !!mesa };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
