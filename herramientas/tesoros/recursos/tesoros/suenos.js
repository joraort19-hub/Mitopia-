// Mitopía · tesoros: los sueños del Mitpet (página de la criatura y un aviso al empezar el día).
//
// Cada mañana el Mitpet cuenta con qué objeto de colección soñó. Sueña con lo mismo hasta tres noches, para que
// dé tiempo de conseguirlo. Si se lo enseñas, su vínculo sube, lo anota en su diario y la pieza queda como su
// tesoro: sigue en tu mochila, y en la maleta de ese Mitpet rinde un nivel más.
//
// Con qué sueña depende de quién es: su personalidad le hace preferir dos familias y su tierra favorita pesa más.
// Casi siempre sueña con piezas que se pueden comprar sin esperar (las tiendas de siempre y las de su tierra), a veces con una rara y
// muy de vez en cuando con una de las grandes.
//
// Se guarda en la criatura: `sueno` ({ id, d: día en que empezó, ok: día en que se cumplió }) y `tesoros` ([ids]).
// Usa de `portal`: partida, guarda, hoy, azar, escapa, icono, uno, tierras, gustos, criaturaVista, sumaVinculo,
// experiencia, diario, dialogo, tarjeta y pagina. De `base`: pieza, tengo, ocupada, guardado, anota, dondeSeConsigue.
(function (tesoros) {
  'use strict';

  const NOCHES = 3;                // las que un Mitpet sigue soñando con lo mismo
  const VINCULO = 8;               // lo que sube el vínculo al cumplirle un sueño
  const EXPERIENCIA = 3;
  // Qué tan seguido sueña con cada escalón de rareza: [nivel más alto del escalón, cuántas veces de cada 100].
  const ESCALONES = [[3, 70], [6, 25], [11, 5]];
  const SE_COMPRA = /^(b:|t:|z$)/;   // lo que venden las tiendas del Centro, las de las tierras y Kiko: lo que se puede salir a buscar
  // Las dos familias que más le llaman a cada personalidad.
  const LE_LLAMAN = {
    juguetona: ['juguetes', 'instrumentos'], valiente: ['defensas', 'alas'], timida: ['abrigos', 'luces'],
    curiosa: ['guias', 'oficios'], dormilona: ['relojes', 'joyas'], glotona: ['mochilas', 'oficios'],
  };
  const PESO_DE_LO_SUYO = 3;       // cuánto más pesa una pieza de su familia o de su tierra favorita

  const UN_DIA = 24 * 3600e3;
  const diasEntre = (antes, despues) => Math.round((new Date(`${despues}T12:00:00`) - new Date(`${antes}T12:00:00`)) / UN_DIA);

  /** Elige uno de la lista según su peso. `pesoDe(elemento)` da el peso; `azar()`, un número entre 0 y 1. */
  function alPeso(lista, pesoDe, azar) {
    const total = lista.reduce((suma, elemento) => suma + pesoDe(elemento), 0);
    let resto = azar() * total;
    for (const elemento of lista) {
      resto -= pesoDe(elemento);
      if (resto < 0) return elemento;
    }
    return lista[lista.length - 1];
  }

  /**
   * La pieza con la que sueña una criatura. `fichas` son las que puede soñar; `persona`, su personalidad;
   * `tierraFavorita`, la suya. Devuelve una ficha, o null si no hay con qué soñar.
   */
  function elige(fichas, persona, tierraFavorita, azar) {
    if (!fichas.length) return null;
    const delEscalon = (tope, desde) => fichas.filter((ficha) => ficha.nivel <= tope && ficha.nivel > desde);
    const escalones = ESCALONES.map(([tope, veces], lugar) => ({ veces, fichas: delEscalon(tope, lugar ? ESCALONES[lugar - 1][0] : 0) }))
      .filter((escalon) => escalon.fichas.length);
    const escalon = alPeso(escalones, (uno) => uno.veces, azar);
    const leLlaman = LE_LLAMAN[persona] || [];
    return alPeso(escalon.fichas, (ficha) => (leLlaman.includes(ficha.familia) ? PESO_DE_LO_SUYO : 1) * (ficha.tierra === tierraFavorita ? PESO_DE_LO_SUYO : 1), azar);
  }

  /** ¿Le toca soñar algo nuevo? Sí, si no sueña nada, si ya pasaron sus noches o si su sueño se cumplió otro día. */
  function tocaOtro(sueno, hoy, existe) {
    if (!sueno || !existe(sueno.id)) return true;
    if (sueno.ok) return sueno.ok !== hoy;
    return diasEntre(sueno.d, hoy) >= NOCHES;
  }

  tesoros.suenos = function (portal, base) {
    const escapa = portal.escapa, hoy = portal.hoy();
    const criaturas = () => portal.partida().pets;

    /** Las piezas con las que se puede soñar: las que se pueden salir a comprar o ya son tuyas, y no son tesoro de nadie. */
    function sonables() {
      const deAlguien = new Set(criaturas().flatMap((criatura) => criatura.tesoros || []));
      return Object.keys(portal.datos.acc).map(base.pieza)
        .filter((ficha) => !deAlguien.has(ficha.id) && (base.tengo(ficha.id) || (SE_COMPRA.test(ficha.fuente) && ficha.precio > 0)));
    }

    /** El sueño de hoy de esa criatura; si le toca uno nuevo, lo sueña ahora. Devuelve true si cambió. */
    function suena(criatura, indice) {
      if (!tocaOtro(criatura.sueno, hoy, base.pieza)) return false;
      const azar = portal.azar(`sueno${criatura.born || criatura.name}${hoy}`);
      const ficha = elige(sonables(), criatura.persona, (portal.gustos(indice) || {}).tie, azar);
      if (ficha) criatura.sueno = { id: ficha.id, d: hoy };
      else delete criatura.sueno;
      return true;
    }

    function suenanTodas() {
      const cambios = criaturas().map(suena);
      return cambios.some(Boolean);
    }

    /** Le enseña a la criatura la pieza con la que soñó: sube su vínculo y la pieza queda como su tesoro. */
    function cumple(indice) {
      const criatura = criaturas()[indice], sueno = criatura.sueno, ficha = sueno && base.pieza(sueno.id);
      if (!ficha || sueno.ok || !base.tengo(ficha.id) || base.ocupada(ficha.id)) return;
      const avisos = [...portal.sumaVinculo(criatura, VINCULO), ...portal.experiencia(EXPERIENCIA)];
      criatura.tesoros = [...(criatura.tesoros || []), ficha.id];
      sueno.ok = hoy;
      portal.diario(`Soñé con ${base.enFrase(ficha.nombre)} y me lo trajeron. Ya es mi tesoro.`);
      base.anota(ficha.id, 'sueno', criatura.name);
      portal.guarda();
      pintaLaCaja();
      portal.dialogo({
        titulo: '¡Su sueño se cumplió!', icono: portal.icono(ficha.id, 76), nombre: ficha.nombre,
        texto: `${criatura.name} no lo puede creer: «${ficha.nombre}» ya es su tesoro. Sigue en tu mochila y, cuando lo lleve en su maleta, le rinde un nivel más. ${avisos.join(' ')}`.trim(),
        botones: [{ txt: '¡Qué bonito!', cls: 'verde-b' }],
      });
    }

    // ------------------------------------------------------------ la caja en la página de la criatura

    function delSueno(criatura, indice) {
      const sueno = criatura.sueno, ficha = sueno && base.pieza(sueno.id);
      if (!ficha) return '<p class="nota">Anoche durmió sin soñar. Mañana te cuenta.</p>';
      const nombre = escapa(criatura.name), pieza = escapa(ficha.nombre);
      const deLaPieza = `<small class="nota">${escapa(ficha.rareza)}${ficha.tierra ? ` · ${escapa(portal.tierras[ficha.tierra])}` : ''} · ${base.dibujo(ficha.familia, 14)} ${base.familia(ficha.familia).nombre}</small>`;
      if (sueno.ok) {
        return `<div class="ts-sueno-hoy cumplido"><span class="ts-nube">${portal.icono(ficha.id, 76)}</span><div><p><b>${nombre} durmió feliz:</b> soñó con «${pieza}» y se lo enseñaste. Ya es su tesoro.</p>${deLaPieza}<p class="nota">Mañana soñará con otra cosa.</p></div></div>`;
      }
      const noches = diasEntre(sueno.d, hoy) + 1, quedan = NOCHES - noches;
      const cuanto = noches === 1 ? 'Anoche' : `Lleva ${noches} noches y`;
      const plazo = quedan > 0 ? `Seguirá soñando con lo mismo ${quedan === 1 ? 'una noche más' : `${quedan} noches más`}.` : 'Mañana soñará con otra cosa.';
      let queHacer;
      if (!base.tengo(ficha.id)) {
        const donde = base.dondeSeConsigue(ficha);
        queHacer = `<p>Todavía no lo tienes. Lo encuentras en ${escapa(donde.texto)}.</p>` + (donde.enlace ? `<p><a class="btn azul" href="${escapa(donde.enlace)}">Ir a buscarlo</a></p>` : '');
      } else if (base.ocupada(ficha.id)) {
        queHacer = `<p>Lo tienes, pero ahora ${escapa(base.ocupada(ficha.id))}. Enséñaselo cuando esté en tu mochila.</p>`;
      } else {
        queHacer = `<p>¡Lo tienes en tu mochila!</p><p><button type="button" class="verde-b ts-cumple" data-indice="${indice}">Enseñárselo</button></p>`;
      }
      return `<div class="ts-sueno-hoy"><span class="ts-nube">${portal.icono(ficha.id, 76)}</span><div><p><b>${cuanto} soñó con «${pieza}».</b> Si se lo enseñas, su vínculo sube ${VINCULO} puntos y será su tesoro.</p>${deLaPieza}${queHacer}<p class="nota">${plazo}</p></div></div>`;
    }

    function deLosTesoros(criatura) {
      const suyos = (criatura.tesoros || []).filter(base.tengo).map(base.pieza).filter(Boolean);
      if (!suyos.length) return `<p class="nota">${escapa(criatura.name)} todavía no tiene tesoros. Cúmplele un sueño y tendrá el primero.</p>`;
      return `<ul class="ts-suyos">${suyos.map((ficha) => `<li><a href="tesoros.html?pieza=${encodeURIComponent(ficha.id)}" title="${escapa(ficha.nombre)}">${portal.icono(ficha.id, 48)}<span>${escapa(ficha.nombre)}</span></a></li>`).join('')}</ul>`;
    }

    function pintaLaCaja() {
      const zona = portal.uno('#criatura-dyn');
      if (!zona || !criaturas().length) return;
      const indice = portal.criaturaVista(), criatura = criaturas()[indice];
      const contenido = `<h2>${base.ic('luna')} Sueños y tesoros</h2><div class="in">${delSueno(criatura, indice)}<h3>Tesoros de ${escapa(criatura.name)}</h3>${deLosTesoros(criatura)}` +
        '<p class="nota">Los tesoros son objetos de tu colección. <a href="tesoros.html">Ver todo lo que saben hacer</a></p></div>';
      let caja = zona.querySelector('.ts-sueno');
      if (!caja) {
        caja = document.createElement('div');
        caja.className = 'caja ts-sueno';
        const trasElVinculo = zona.querySelector('.vinculo237');
        if (trasElVinculo) trasElVinculo.after(caja);
        else zona.append(caja);
        caja.addEventListener('click', (toque) => {
          const boton = toque.target.closest('.ts-cumple');
          if (boton) cumple(+boton.dataset.indice);
        });
      }
      caja.innerHTML = contenido;
    }

    // ------------------------------------------------------------ el aviso de la mañana

    /** Una vez al día, la criatura activa cuenta su sueño en una tarjeta (menos en su página, que ya lo dice). */
    function cuentaElDeHoy() {
      const mio = base.guardado(), partida = portal.partida(), activa = partida.pets[partida.active];
      if (mio.suenoContado === hoy) return false;
      mio.suenoContado = hoy;
      const ficha = activa && activa.sueno && !activa.sueno.ok && activa.sueno.d === hoy && base.pieza(activa.sueno.id);
      if (ficha && portal.pagina !== 'criatura') {
        portal.tarjeta(portal.icono(ficha.id, 48), `${activa.name} soñó con «${ficha.nombre}»`,
          base.tengo(ficha.id) ? 'Lo tienes en tu mochila: enséñaselo en su página y será su tesoro.' : 'Si se lo consigues, será su tesoro. En su página te dice dónde encontrarlo.');
      }
      return true;
    }

    if (!criaturas().length) return null;
    const sonaron = suenanTodas(), contado = cuentaElDeHoy();
    if (sonaron || contado) portal.guarda();
    pintaLaCaja();
    return { cumple };
  };

  // Las reglas, sin nada de la página: las usan las pruebas.
  tesoros.suenos.reglas = { NOCHES, ESCALONES, LE_LLAMAN, elige, tocaOtro, diasEntre };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
