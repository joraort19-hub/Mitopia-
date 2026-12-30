// Mitopía · tesoros: el Amuleto de la semana (página criatura.html).
//
// Las joyas que se llevan encima cuidan a un Mitpet durante siete días: mientras tanto no pierde energía o felicidad, lo que
// elija quien juega. Desde Legendario cuidan las dos. Uno a la semana: hasta que termina, no se pone otro. Qué piezas son
// amuletos está en papeles.js; que las necesidades no bajen lo hace el portal (portal/src/partida/mientras-no-estabas.js).
//
// Se guarda en la criatura: `amuleto` ({ id, cuida: ['e'] y/o 'f', desde, hasta }).
//
// Usa de `portal`: partida, guarda, criaturaVista, diario, avisa, dialogo, icono, escapa y uno. De `base`: pieza, mias,
// tengo, fuera, elige y los textos.
(function (tesoros) {
  'use strict';

  const DIAS = 7;
  const NECESIDADES = { e: { nombre: 'Energía', ic: 'rayo' }, f: { nombre: 'Felicidad', ic: 'feliz' } };

  tesoros.amuletos = function (portal, base, publicado) {
    const criatura = portal.partida().pets[portal.criaturaVista()], sueno = portal.uno('.ts-sueno');
    const junto = sueno || portal.uno('#criatura-dyn');
    if (!criatura || !junto) return null;
    const { escapa } = portal, papeles = publicado.papeles;
    const zona = document.createElement('div');
    zona.className = 'caja ts-amuleto';
    zona.id = 'amuleto';
    if (sueno) sueno.insertAdjacentElement('afterend', zona);
    else junto.appendChild(zona);

    /** El amuleto que cuida ahora a esa criatura, o null si no trae, ya terminó o la pieza salió de la mochila. */
    const elDe = ({ amuleto }) => (amuleto && amuleto.hasta > Date.now() && base.tengo(amuleto.id) ? amuleto : null);
    const losMios = () => base.mias().filter(papeles.esAmuleto).sort((una, otra) => otra.nivel - una.nivel || una.nombre.localeCompare(otra.nombre, 'es'));
    const loQueCuida = (cuales) => base.enSerie(cuales.map((cual) => NECESIDADES[cual].nombre.toLowerCase())).replace(' y ', ' ni ');

    function pinta() {
      const nombre = escapa(criatura.name), suyo = elDe(criatura);
      const otra = portal.partida().pets.find((una) => una !== criatura && elDe(una));
      let cuerpo;
      if (suyo) {
        const ficha = base.pieza(suyo.id), va = Math.min(100, Math.round((Date.now() - suyo.desde) * 100 / (suyo.hasta - suyo.desde)));
        cuerpo = `<div class="ts-trabaja"><span class="ts-trabaja-pieza ts-cuida">${portal.icono(ficha.id, 96)}</span><div><b class="ts-nombre">${escapa(ficha.nombre)}</b>` +
          `<p>${suyo.cuida.map((cual) => base.ic(NECESIDADES[cual].ic)).join(' ')} Hasta el ${base.fechaLarga(suyo.hasta)}, ${nombre} no pierde ${loQueCuida(suyo.cuida)}.</p>` +
          `<span class="ts-avance ts-semana" role="img" aria-label="Va ${va} por ciento de la semana"><i style="width:${Math.max(3, va)}%"></i></span><small>Le quedan ${base.cuantoFalta(suyo.hasta - Date.now())}. Después puedes poner otra.</small></div></div>`;
      } else if (otra) {
        const ficha = base.pieza(elDe(otra).id);
        cuerpo = `<p>${portal.icono(ficha.id, 32)} Esta semana <b>${escapa(base.enFrase(ficha.nombre))}</b> cuida a ${escapa(otra.name)}. Quedan ${base.cuantoFalta(elDe(otra).hasta - Date.now())} para poder poner otra.</p>`;
      } else {
        cuerpo = `<ul class="ts-tareas">${Object.entries(NECESIDADES).map(([clave, { nombre: cual, ic }]) => `<li><button type="button" class="ts-plano ts-tarea" data-cuida="${clave}">${base.ic(ic)}<b>Cuidar su ${cual.toLowerCase()}</b><small>No baja en siete días.</small></button></li>`).join('')}</ul>`;
      }
      zona.innerHTML = `<h2>${base.ic('corazon')} Amuleto de la semana</h2><div class="in"><p class="ts-nota">Una joya de tu colección cuida a ${nombre} durante siete días. Una a la semana. Las legendarias cuidan la energía y la felicidad a la vez.</p>${cuerpo}` +
        '<p class="nota">¿Te vas un rato? Un <a href="jardin.html#ayudantes">ayudante de cuerda</a> le puede dar de comer.</p></div>';
    }

    function pon(ficha, cual) {
      const ahora = Date.now(), cuida = papeles.loQueCuida(ficha, cual);
      criatura.amuleto = { id: ficha.id, cuida, desde: ahora, hasta: ahora + DIAS * base.DIA };
      portal.diario(`Esta semana me cuida ${base.tu(ficha.nombre)} ${base.enFrase(ficha.nombre)}.`);
      portal.guarda();
      pinta();
      portal.avisa(`${ficha.nombre} ya cuida a ${criatura.name}. En siete días no pierde ${loQueCuida(cuida)}.`);
    }

    function elige(cual) {
      base.elige({
        titulo: `Cuidar la ${NECESIDADES[cual].nombre.toLowerCase()} de ${escapa(criatura.name)}`, fichas: losMios(),
        nota: 'La joya se queda con tu Mitpet siete días: mientras tanto no viaja, no se presta y no juega en el duelo.',
        impide: (ficha) => base.fuera(ficha.id),
        detalle: (ficha) => (papeles.loQueCuida(ficha, cual).length > 1 ? 'Cuida la energía y la felicidad' : `Cuida la ${NECESIDADES[cual].nombre.toLowerCase()}`),
        vacio: 'Todavía no tienes una joya que cuide: un amuleto, un anillo, un collar, una corona… Las hay en la <a href="tiendas.html?hoja=boutique">Tienda de Magia</a> y en <a href="codice.html?ver=tiendas">las tiendas de cada tierra</a>.',
        alElegir: (ficha) => portal.dialogo({
          titulo: '¿Que cuide esta semana?', icono: portal.icono(ficha.id, 96), nombre: ficha.nombre,
          texto: `Se queda siete días con ${criatura.name}. Hasta entonces no puedes poner otra.`,
          botones: [{ txt: 'Mejor no', cls: 'gris' }, { txt: 'Sí, que cuide', cls: 'verde-b', fn: () => pon(ficha, cual) }],
        }),
      });
    }

    zona.addEventListener('click', (toque) => {
      const boton = toque.target.closest('[data-cuida]');
      if (boton) elige(boton.dataset.cuida);
    });
    pinta();
    return { pinta };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
