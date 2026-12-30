// Mitopía · tesoros: tus mazos para el Duelo de tesoros.
//
// Cada tope de peso tiene su mazo, que se arma una vez y sirve en las ligas y en la Copa de ese peso. Se guarda en
// `clasico.tesoros.mazos` ({ `mazo` de la liga: [ids] }). A quien le faltan piezas se le completa con cartas de práctica.
//
// Usa de `portal`: guarda, escapa, datos, trofeos y enFrase. De `publicado`: cartas.
(function (tesoros) {
  'use strict';

  tesoros.mazos = function (portal, base, publicado) {
    const { reglas, carta } = publicado.cartas, { MAZO, VENTAJA, cartaDe, pesoDe, cabe, armaSolo, mazoDe } = reglas;
    const { escapa } = portal;

    /** Tus piezas que pueden jugar ahora, como cartas, y los trofeos que hayas ganado. */
    const misCartas = () => [
      ...base.mias().filter((ficha) => !base.fuera(ficha.id)).map((ficha) => cartaDe(ficha, !!base.tesoroDe(ficha.id))),
      ...portal.trofeos().map((ficha) => cartaDe(ficha)),
    ];

    /** Tu mazo para una liga: el que armaste (sin las piezas que ya no tienes) o, si no has armado, el mejor que cabe. */
    function miMazo(liga) {
      const cartas = misCartas(), guardado = base.guardado().mazos[liga.mazo];
      if (!Array.isArray(guardado)) return armaSolo(cartas, liga.peso);
      const armado = guardado.map((id) => cartas.find((una) => una.id === id)).filter(Boolean);
      return cabe(armado, liga.peso) ? armado : armaSolo(armado, liga.peso);
    }

    /** El de un rival del que solo se saben sus niveles, su tierra y sus familias (rivales.js). */
    const mazoDelRival = (rival) => mazoDe(rival, Object.keys(portal.datos.acc).map(base.pieza), base.numeroDe);

    /** Enseña las seis cartas de alguien y contra qué tierra conviene jugarle. */
    function ve(nombre, cartas, { tierra = '', alReves = false } = {}) {
      const { RUEDA } = base, lugar = RUEDA.findIndex(([una]) => una === tierra);
      const leGana = RUEDA[(lugar + RUEDA.length - 1) % RUEDA.length];
      const nota = alReves ? 'Trae cartas de todas partes, y con esa firma la rueda de las tierras gira al revés.' :
        `Casi todas sus cartas son <b>${escapa(portal.enFrase('de', tierra))}</b>. Les ganan las <b>${escapa(portal.enFrase('de', leGana[0]))}</b>: ${leGana[1]}.`;
      base.ventana(`El mazo de ${escapa(nombre)}`, `<p class="ts-nota">${nota}</p><ul class="ts-abanico">${cartas.map((una) => `<li>${carta(una)}</li>`).join('')}</ul>`, 'ts-ventana-mazo');
    }

    /** Abre la ventana donde eliges tus cartas para una liga; al terminar, guarda el mazo y llama a `alListo`. */
    function arma(liga, alListo) {
      const cartas = misCartas().sort((una, otra) => otra.nivel - una.nivel || una.nombre.localeCompare(otra.nombre, 'es'));
      if (!cartas.length) {
        base.ventana('Armar mi mazo', '<p class="ts-vacio">Todavía no tienes objetos de colección. Mientras tanto juegas con cartas de práctica.</p>' +
          '<div class="ts-pie"><span></span><a class="btn verde-b" href="tiendas.html?hoja=boutique">Ir a la Tienda de Magia</a></div>');
        return;
      }
      let elegidas = miMazo(liga).map((una) => una.id);
      const marco = base.ventana(`Tu mazo · ${escapa(liga.nombre)}`,
        `<p class="ts-nota">Toca las cartas que van en tu mazo: hasta ${MAZO}, y que su peso no pase de ${liga.peso}. Lo que falte se llena con cartas de práctica (fuerza 1). ` +
        `Junta tierras distintas: cada una suma ${VENTAJA} contra la que vence.</p>` +
        `<ul class="ts-abanico ts-elige">${cartas.map((una) => `<li><button type="button" class="ts-plano ts-naipe" data-id="${escapa(una.id)}">${carta(una)}</button></li>`).join('')}</ul>` +
        '<div class="ts-pie"><span class="ts-peso" role="status"></span><span class="ts-pie-botones"><button type="button" class="chico gris ts-solo">Armarlo solo</button><button type="button" class="chico verde-b ts-listo">Listo</button></span></div>', 'ts-ventana-mazo');
      const peso = marco.querySelector('.ts-peso');
      const deLasElegidas = () => elegidas.map((id) => cartas.find((una) => una.id === id));
      const marca = (aviso = '') => {
        for (const boton of marco.querySelectorAll('.ts-naipe')) {
          const va = elegidas.includes(boton.dataset.id);
          boton.classList.toggle('elegida', va);
          boton.setAttribute('aria-pressed', String(va));
        }
        peso.innerHTML = aviso ? `<b class="ts-efecto">${aviso}</b>` : `<b>${elegidas.length}</b> de ${MAZO} cartas · peso <b>${pesoDe(deLasElegidas())}</b> de ${liga.peso}`;
      };
      const alterna = (id) => {
        if (elegidas.includes(id)) elegidas = elegidas.filter((otro) => otro !== id);
        else if (elegidas.length >= MAZO) return `El mazo ya tiene sus ${MAZO} cartas: quita una para meter otra.`;
        else if (!cabe([...deLasElegidas(), cartas.find((una) => una.id === id)], liga.peso)) return `Con esa carta el mazo pesaría más de ${liga.peso}.`;
        else elegidas.push(id);
        return '';
      };
      marco.addEventListener('click', (toque) => {
        const boton = toque.target.closest('.ts-naipe');
        if (boton) marca(alterna(boton.dataset.id));
        else if (toque.target.closest('.ts-solo')) {
          elegidas = armaSolo(cartas, liga.peso).map((una) => una.id);
          marca();
        } else if (toque.target.closest('.ts-listo')) {
          base.guardado().mazos[liga.mazo] = elegidas;
          portal.guarda();
          marco.close();
          alListo();
        }
      });
      marca();
    }

    /** El renglón que dice cómo va tu mazo para una liga, con su botón para armarlo. */
    function renglon(liga) {
      const mazo = miMazo(liga);
      return `<p class="ts-tu-mazo"><span>Tu mazo de hasta ${liga.peso}: <b>${mazo.length} ${mazo.length === 1 ? 'carta tuya' : 'cartas tuyas'}</b>` +
        `${mazo.length < MAZO ? ` y ${MAZO - mazo.length} de práctica` : ''} · peso <b>${pesoDe(mazo)}</b></span>` +
        `<button type="button" class="chico azul ts-arma" data-liga="${liga.clave}">Armar mi mazo</button></p>`;
    }

    return { misCartas, miMazo, mazoDelRival, ve, arma, renglon };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
