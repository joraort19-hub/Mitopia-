/* Por qué existe cada objeto de las tierras. Lo escribe herramientas/ilustraciones (paso «objetos») con datos/objetos.json;
   la Biblia lo cuenta en la ficha de cada uno. */
(function (biblia) {
  'use strict';

  const HISTORIAS = /*HISTORIAS*/;
  const claveDe = (ficha) => `${ficha.clase}:${ficha.id}`;

  biblia.apartado({
    id: 'historia',
    titulo: 'Por qué existe',
    para: (ficha) => Object.prototype.hasOwnProperty.call(HISTORIAS, claveDe(ficha)),
    pinta: (ficha) => `<p>${HISTORIAS[claveDe(ficha)]}</p>`,
  });
})(window.MITOPIA_BIBLIA);
