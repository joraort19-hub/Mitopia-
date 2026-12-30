// Mitopía · la Copa del Gran Árbol: quién es quién (página copa.html?hoja=los-diez) y el álbum de estampas.
//
// Una ficha por combatiente: su figura entera, su jugada, un consejo para ganarle y su porra. Su estampa se gana viendo un duelo
// suyo hasta el final, y la dorada, venciéndole en la llave de la Copa.
//
// Usa de `portal`: copa, escapa, tierras y uno. Funciona también sin cuenta.
(function (tesoros) {
  'use strict';

  const [SIN, SENCILLA, DORADA] = [0, 1, 2];

  tesoros.fichas = function (portal, base, publicado) {
    const zona = portal.uno('#los-diez-dyn');
    if (!zona) return null;
    const { copa, escapa, tierras } = portal, { comun, combatientes, mazos } = publicado, { escudo, estrellas } = publicado.cartas;
    const { DIEZ } = combatientes, suEstampa = ({ clave }) => copa.lee().estampas[clave] | 0;

    /** La estampa de alguien, como va en el álbum. */
    function estampa(quien) {
      const como = suEstampa(quien), dice = { [SIN]: 'Te falta', [SENCILLA]: 'La tienes', [DORADA]: 'Dorada' }[como];
      return `<li><a class="co-estampa" data-como="${['falta', 'sencilla', 'dorada'][como]}" href="#${quien.clave}" style="--suyo:${quien.colores[0]};--suyo2:${quien.colores[1]}"><img src="${quien.figura}" width="120" height="120" alt="" loading="lazy"><b>${escapa(quien.nombre)}</b><small>${dice}</small></a></li>`;
    }

    function elAlbum() {
      const tengo = DIEZ.filter(suEstampa).length, doradas = DIEZ.filter((quien) => suEstampa(quien) === DORADA).length;
      const comoSeGanan = copa.enQueVa().fase === 'despues' ? 'Las estampas de la primera edición ya no se reparten: las que tienes son de quien estuvo ahí.' :
        'Del 29 al 31 de diciembre: ve <a href="copa.html?hoja=estelar">un duelo en vivo o su repetición</a> hasta el final y te llevas las estampas de quienes jugaron. La dorada se gana al vencerle en <a href="copa.html">la Copa</a>.';
      return comun.caja('estrella', 'Tu álbum de estampas', `<p>${comoSeGanan}</p><ul class="co-album">${DIEZ.map(estampa).join('')}</ul>`, 'co-el-album', `${tengo} de ${DIEZ.length}${doradas ? ` · ${doradas} ${doradas === 1 ? 'dorada' : 'doradas'}` : ''}`);
    }

    function ficha(quien) {
      const deDonde = quien.tierra ? `${escudo(quien.tierra, 24)} ${escapa(tierras[quien.tierra])}` : 'Viene de las estrellas';
      return `<article class="co-ficha" id="${quien.clave}" style="--suyo:${quien.colores[0]};--suyo2:${quien.colores[1]}"><div class="co-pose"><img src="${quien.figura}" width="240" height="240" alt="${escapa(quien.nombre)}" loading="lazy"></div>` +
        `<div class="co-quien"><h2>${escapa(quien.nombre)}</h2><p class="co-apodo">${escapa(quien.apodo)}</p><p class="co-de-donde">${deDonde} · astucia ${estrellas(quien.astucia, 3)}</p><p>${escapa(quien.de_cerca)}</p>` +
        `<p class="ts-firma"><b>${quien.firma.nombre}:</b> ${quien.firma.dice}</p><p class="co-consejo">${escapa(quien.consejo)}</p><p class="co-su-porra">${escapa(quien.porra)}</p>` +
        `<p class="co-botones"><button type="button" class="chico gris ts-ve-mazo" data-rival="${quien.clave}">Ver su mazo</button> <a class="btn chico verde-b" href="duelo.html?rival=${quien.clave}">Retar en la Liga Nacional</a></p></div></article>`;
    }

    zona.innerHTML = `${copa.conCuenta() ? elAlbum() : ''}<div class="co-fichas">${DIEZ.map(ficha).join('')}</div>`;
    zona.addEventListener('click', (toque) => {
      const boton = toque.target.closest('.ts-ve-mazo'), rival = boton && combatientes.por(boton.dataset.rival), { NACIONAL } = publicado.rivales;
      if (rival) mazos.ve(rival.nombre, combatientes.mazo(rival.clave, NACIONAL.peso, NACIONAL.ronda), { tierra: rival.tierra, alReves: !rival.tierra });
    });
    // La página llega vacía: si venía con #nombre, ahora ya hay a dónde ir.
    const buscada = location.hash && document.getElementById(location.hash.slice(1));
    if (buscada) buscada.scrollIntoView({ block: 'start' });
    return { SIN, SENCILLA, DORADA };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
