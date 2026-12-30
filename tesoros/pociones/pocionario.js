// Mitopía · pociones: el Pocionario (página album.html?hoja=pocionario).
//
// El mueble de la Botica: una repisa por tierra, con sus cinco frascos y el cuento que Doña Ruda cuenta al completarla, y arriba
// los Grandes Elixires. Lo que falta por descubrir se ve en silueta. Al tocar un frasco se abre su ficha.
(function (tesoros) {
  'use strict';

  /** De «2026-12-8», como guarda los días la partida, a un momento del día. */
  const enSuDia = (clave) => {
    const [ano, mes, dia] = clave.split('-');
    return new Date(+ano, mes - 1, +dia, 12).getTime();
  };

  tesoros.pocionario = function (portal, base, { recetario, alacena, trazos, cuentos }) {
    const zona = portal.uno('#pocionario-dyn');
    if (!zona) return true;
    const { escapa, pociones, tierras } = portal, aguas = pociones.aguas(), elixires = alacena.recetas.filter(({ clase }) => clase === 'elixir');
    const ELIXIR = 'elixir';                   // el nombre de la repisa de arriba, entre las de las tierras

    // ------------------------------------------------------------ las repisas

    function lugar(receta) {
      const { id, clase } = receta, sabe = alacena.laConoce(id), nombre = sabe ? receta.nombre : 'Por descubrir';
      return `<li><button type="button" class="ts-plano po-lugar${sabe ? '' : ' falta'}" data-id="${id}" style="--clase:${recetario.claseDe(clase).color}">${trazos.frasco(id, clase === ELIXIR ? 110 : 84, { velado: !sabe, gala: trazos.conGala(id) })}<span>${escapa(nombre)}</span></button></li>`;
    }

    function botonDelCuento(tierra) {
      const oido = alacena.yaLoOyo(tierra);
      return `<button type="button" class="chico${oido ? '' : ' verde-b'} po-cuenta" data-tierra="${tierra}">${oido ? 'Volver a oír' : 'Oír'} «${escapa(cuentos.titulo(tierra))}»</button>`;
    }
    /** Lo que va al pie de la repisa de una tierra: su cuento, o cuántas pociones faltan para oírlo. */
    function delCuento(tierra) {
      const faltan = alacena.deLaTierra(tierra).filter(({ id }) => !alacena.laConoce(id)).length;
      return faltan ? `<p>${faltan === 1 ? 'Te falta una poción' : `Te faltan ${faltan} pociones`} para oír su cuento.</p>` : botonDelCuento(tierra);
    }

    function repisa(clave) {
      const deElixires = clave === ELIXIR, suyas = deElixires ? elixires : alacena.deLaTierra(clave), sabe = suyas.filter(({ id }) => alacena.laConoce(id)).length;
      return `<section class="po-repisa${deElixires ? ' de-elixires' : ''}" aria-labelledby="po-r-${clave}"><header>${deElixires ? trazos.signo(ELIXIR, 26) : trazos.agua(clave, 34)}<h2 id="po-r-${clave}">${deElixires ? 'Grandes Elixires' : escapa(tierras[clave])}</h2><small>${sabe} de ${suyas.length}</small></header>` +
        `<ul>${suyas.map(lugar).join('')}</ul><div class="po-bajo">${deElixires ? '<p>Cada uno lleva tres pociones terminadas y una reliquia.</p>' : delCuento(clave)}</div></section>`;
    }

    function pinta() {
      const claves = Object.keys(aguas), sabe = alacena.conocidas().length, conGala = alacena.recetas.filter(({ gala }) => gala);
      const oidos = [...claves, alacena.EPILOGO].filter(alacena.yaLoOyo).length;
      zona.innerHTML = `<ul class="po-cuentas"><li><b>${sabe} de ${alacena.recetas.length}</b> pociones descubiertas</li><li><b>${conGala.filter(({ id }) => trazos.conGala(id)).length} de ${conGala.length}</b> frascos de gala</li><li><b>${oidos} de ${claves.length + 1}</b> cuentos de Doña Ruda</li></ul>` +
        `<div class="po-mueble">${[ELIXIR, ...claves].map(repisa).join('')}</div>` +
        `${alacena.puedeOir(alacena.EPILOGO) ? `<p class="po-cuento-pie">${botonDelCuento(alacena.EPILOGO)}</p>` : ''}`;
    }

    // ------------------------------------------------------------ la ficha de una poción

    /** Lo que lleva una receta que ya se sabe: [dibujo, nombre] de cada cosa. */
    function loQueLleva(receta) {
      if (receta.clase === ELIXIR) {
        return [...receta.pociones.map((id) => [trazos.frasco(id, 44, { velado: !alacena.laConoce(id) }), alacena.laConoce(id) ? alacena.receta(id).nombre : 'Una por descubrir']),
          [portal.icono(receta.reliquia, 44), base.pieza(receta.reliquia).nombre]];
      }
      return [[trazos.agua(receta.tierra, 44), aguas[receta.tierra].nombre], [portal.comida(receta.fruto, 44), alacena.nombreDelFruto(receta.fruto)],
        [`<span class="po-prestado po-familia">${base.dibujo(receta.familia, 28)}</span>`, base.familia(receta.familia).nombre]];
    }

    function laHistoria({ id, gala }) {
      const veces = alacena.vecesHecha(id), faltan = recetario.VECES_PARA_LA_GALA - veces, dosis = pociones.dosis(id);
      return [`La descubriste el ${base.fechaLarga(enSuDia(pociones.lee().recetas[id]))} y la has hecho ${veces === 1 ? 'una vez' : `${veces} veces`}.`,
        gala && faltan > 0 ? `Hazla ${faltan === 1 ? 'una vez más' : `${faltan} veces más`} y estrena su frasco de gala.` : '',
        dosis ? `Tienes ${dosis === 1 ? 'una dosis' : `${dosis} dosis`} en tu Botiquín.` : ''].filter(Boolean).join(' ');
    }

    function abreFicha(id) {
      const receta = alacena.receta(id), { clase, nombre } = receta, sabe = alacena.laConoce(id), abierto = alacena.abierto(clase), elixir = clase === ELIXIR;
      const { nombre: suClase, color } = recetario.claseDe(clase), deGala = trazos.conGala(id) && receta.gala;
      const dibujos = `<div class="po-frascos">${trazos.frasco(id, deGala ? 130 : 180, { velado: !sabe })}${deGala ? trazos.frasco(id, 180, { gala: true }) : ''}</div>`;
      const cual = `<p class="po-cual" style="--clase:${color}">${trazos.signo(clase, 22)} ${suClase}</p>`;
      const lleva = `<ul class="po-lleva">${sabe || (elixir && abierto) ? loQueLleva(receta).map(([dibujo, dice]) => `<li>${dibujo}<span>${escapa(dice)}</span></li>`).join('') : ''}</ul>`;
      const botones = sabe ? `<a class="btn" href="pociones.html?poc=${id}">Hacer otra</a>${pociones.dosis(id) ? `<a class="btn verde-b" href="pociones.html?hoja=botiquin&ver=${id}">Usarla</a>` : ''}` :
        abierto ? `<a class="btn verde-b" href="pociones.html?poc=${id}">${elixir ? 'Prepararlo en el caldero' : 'Buscarla en el caldero'}</a>` : '';
      base.ventana(sabe || elixir ? escapa(nombre) : 'Una poción por descubrir', dibujos + cual +
        (sabe ? `<p class="po-hace">${escapa(receta.hace)}</p>${lleva}<p class="po-porque">${escapa(receta.porque)}</p><p class="ts-nota">${laHistoria(receta)}</p>` :
          !abierto ? `${elixir ? `<p class="po-hace">${escapa(receta.hace)}</p>` : ''}<p class="ts-nota">Su cuaderno está cerrado. ${trazos.cerrado(clase)}</p>` :
            elixir ? `<p class="po-hace">${escapa(receta.hace)}</p>${lleva}` : trazos.acertijo(receta) + trazos.apuntes(id)) +
        `<p class="po-pie">${botones}</p>`, 'po-ventana-ficha');
    }

    zona.addEventListener('click', ({ target }) => {
      const frasco = target.closest('.po-lugar'), cuento = target.closest('.po-cuenta');
      if (frasco) abreFicha(frasco.dataset.id);
      else if (cuento) cuentos.cuenta(cuento.dataset.tierra, pinta);
    });
    pinta();
    return { abreFicha };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
