// Mitopía · La Trenza: el apartado «En la Trenza» de las fichas del Códice (codice.html).
//
// Aparta el lugar de cada ficha; lo llena el portal (herramientas/portal/src/mundo/trenza.js), que sabe qué nudos hay y qué tiene quien juega.
(function (codice) {
  'use strict';

  codice.apartado({
    id: 'trenza', titulo: 'En la Trenza de Mitopía',
    para: ({ clase }) => clase === 'acc' || clase === 'lugar',
    pinta: ({ clase, id }, { escapa }) => `<div class="tz-hueco" data-trenza="${clase}:${escapa(id)}"></div>`,
  });
})(window.MITOPIA_CODICE);
