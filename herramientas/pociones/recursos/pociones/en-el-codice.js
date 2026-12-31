// Mitopía · pociones: el apartado «En el caldero» de las fichas del Códice (codice.html).
//
// Cuenta de cada comida, objeto y tierra lo que tiene que ver con las pociones, y desde la Botica abre sus cuatro páginas. Nunca
// adelanta una receta: de una comida solo nombra las pociones que ya sabes hacer, y las demás se quedan en su acertijo.
(function (tesoros, codice, voz) {
  'use strict';

  const BOTICA = 'cempasuchil-botica-de-pociones', EL_CALDERO = 'pociones.html', AL_CALDERO = 'Ir al caldero', SIGNO = '<i class="ic ic-gota" aria-hidden="true"></i>';
  const RECETAS = tesoros.libro().RECETAS;
  const LAS_PAGINAS = [
    { enlace: EL_CALDERO, titulo: 'El Caldero', texto: 'Un agua, un fruto y un tesoro prestado: resuelve el acertijo y remueve hasta que salga.', ir: AL_CALDERO },
    { enlace: 'album.html?hoja=pocionario', titulo: 'Pocionario', texto: `Las ${RECETAS.length} pociones, lo que hace cada una y los cuentos de Doña Ruda.`, ir: 'Abrirlo' },
    { enlace: 'pociones.html?hoja=botiquin', titulo: 'Tu Botiquín', texto: 'Las dosis que tienes listas para usar y las que están haciendo efecto.', ir: 'Abrirlo' },
    { enlace: 'pociones.html?hoja=consulta', titulo: 'La Consulta', texto: 'Tres vecinos al día llegan con algo que se cura con una poción.', ir: 'Atender' },
  ];

  /** Un renglón, con la forma de los de «Para qué sirve»: `texto` es HTML ya escapado. */
  const renglon = ({ dibujo = SIGNO, titulo, texto, enlace, ir }) =>
    `<li><span class="bib-uso-dibujo">${dibujo}</span><div><b>${titulo}</b><p>${texto}</p></div><a class="btn chico" href="${enlace}">${ir}</a></li>`;
  const frasco = (id) => `<img src="img/pociones/${id}.webp" width="40" height="40" alt="" decoding="async">`;

  const deUnaPocion = ({ escapa }) => ({ id, nombre, hace }) =>
    renglon({ dibujo: frasco(id), titulo: escapa(nombre), texto: escapa(hace), enlace: `${EL_CALDERO}?poc=${id}`, ir: 'Prepararla' });

  /** Lo que dice cada clase de ficha: sus renglones. */
  const DE_CADA_CLASE = {
    com({ id }, portal) {
      const sabidas = RECETAS.filter((receta) => receta.fruto === id && portal.pociones.sabe(receta.id));
      return sabidas.length ? sabidas.map(deUnaPocion(portal)) : [renglon({
        titulo: 'Un fruto para el caldero', enlace: EL_CALDERO, ir: AL_CALDERO,
        texto: 'Lo que hay en tu mochila se puede echar al caldero. Si es lo que pide un acertijo, sale una poción.',
      })];
    },
    acc({ id }, { escapa, tesoros: { base } }) {
      const { clave, nombre } = base.familia(base.pieza(id).familia), elixir = RECETAS.find(({ reliquia }) => reliquia === id);
      return [
        elixir && renglon({ dibujo: frasco(elixir.id), titulo: `Reliquia del ${escapa(elixir.nombre)}`, texto: escapa(elixir.hace), enlace: `${EL_CALDERO}?poc=${elixir.id}`, ir: 'Ver el elixir' }),
        renglon({
          dibujo: base.dibujo(clave, 24), titulo: 'Se le presta al caldero', enlace: EL_CALDERO, ir: AL_CALDERO,
          texto: `Es de la familia «${escapa(nombre)}», que piden algunos acertijos. No se gasta: descansa hasta mañana y vuelve contigo.`,
        }),
      ];
    },
    tierra({ id, nombre }, { escapa, pociones }) {
      const suyas = RECETAS.filter(({ tierra }) => tierra === id), sabidas = suyas.filter((receta) => pociones.sabe(receta.id)).length;
      return [
        renglon({ titulo: escapa(pociones.aguas()[id].nombre), texto: `Brota en el mapa: puedes llenar un frasco al día y es el agua de las pociones ${escapa(voz.lugar('de', nombre))}.`, enlace: EL_CALDERO, ir: AL_CALDERO }),
        renglon({ dibujo: '<i class="ic ic-libro" aria-hidden="true"></i>', titulo: 'Sus pociones', texto: `Sabes hacer ${sabidas} de ${suyas.length}.`, enlace: `album.html?hoja=pocionario#po-r-${id}`, ir: 'Verlas' }),
      ];
    },
    lugar: () => LAS_PAGINAS.map(renglon),
  };

  codice.apartado({
    id: 'pociones', titulo: 'En el caldero',
    para: ({ clase, id }) => clase in DE_CADA_CLASE && (clase !== 'lugar' || id === BOTICA),
    pinta: (ficha, portal) => `<ul class="bib-usos">${DE_CADA_CLASE[ficha.clase](ficha, portal).filter(Boolean).join('')}</ul>`,
  });
})(window.MITOPIA_TESOROS, window.MITOPIA_CODICE, window.MITOPIA_VOZ);
