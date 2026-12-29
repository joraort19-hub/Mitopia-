// Mitopía · tesoros: los campos donde se juega el Duelo de tesoros.
//
// Uno por tierra, en un interior ilustrado por JROV (img/interiores/), y el Globo del cielo, que no es de ninguna: ahí
// nadie juega en casa. En un campo, la primera carta de su tierra que ponga cada lado suma 2 (cartas.js). La madera del tablero toma los colores
// de cada lugar (duelo.css, por `data-campo`).
(function (tesoros) {
  'use strict';

  const CAMPOS = [
    { clave: 'isla', nombre: 'Fuente del reloj', escena: 'int-isla-fuente-del-reloj' },
    { clave: 'aurora', nombre: 'Mirador de auroras', escena: 'int-aurora-mirador-de-auroras' },
    { clave: 'caldera', nombre: 'Grutas de cuarzo', escena: 'int-caldera-grutas-de-cuarzo' },
    { clave: 'coralina', nombre: 'Acuario de perlas', escena: 'int-coralina-acuario-de-perlas' },
    { clave: 'cempasuchil', nombre: 'Mariachi del más allá', escena: 'int-cempasuchil-mariachi-del-mas-alla' },
    { clave: 'draco', nombre: 'Biblioteca arcana', escena: 'int-draco-biblioteca-arcana' },
    { clave: 'dulce', nombre: 'Castillo de azúcar', escena: 'int-dulce-castillo-de-azucar' },
    { clave: 'heroes', nombre: 'Palacio de los Héroes', escena: 'int-heroes-palacio-de-los-heroes' },
    { clave: 'oasis', nombre: 'Manantial Espejismo', escena: 'int-oasis-manantial-espejismo' },
    { clave: '', nombre: 'Globo del cielo', escena: 'int-isla-globo-del-cielo' },
  ];
  const ANCHOS = [640, 1280, 1920];

  tesoros.campos = function () {
    const porClave = Object.fromEntries(CAMPOS.map((campo) => [campo.clave, campo]));

    /** La ilustración de un campo, del tamaño que haga falta (`sizes`, como en cualquier <img>). `dice`: qué se ve, si no es solo adorno. */
    function escena({ carpeta = 'img/interiores', escena: archivo, dice = '' }, sizes, clase = '') {
      const tamanos = (tipo, anchos) => anchos.map((ancho) => `${carpeta}/${archivo}-${ancho}.${tipo} ${ancho}w`).join(',');
      return `<picture class="${clase}"><source type="image/avif" srcset="${tamanos('avif', ANCHOS)}" sizes="${sizes}">` +
        `<img src="${carpeta}/${archivo}-640.webp" srcset="${tamanos('webp', ANCHOS)}" sizes="${sizes}" alt="${dice}" decoding="async"></picture>`;
    }

    return { CAMPOS, por: (tierra) => porClave[tierra] || porClave[''], escena };
  };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
