/* La historia de cada producto de Mitopía, en dos o tres frases. La cuentan la lupa de coleccionista y la Biblia:
     MITOPIA_HISTORIAS.de('acc', id, nombre)   el texto; '' si ese producto no tiene
   Casi todas están escritas una por una. Las piezas de una misma familia («Mochila con fresa color coral», «Alas de abanico de
   cobre») se arman con lo suyo de la familia, del motivo o el acabado y del color.
   Lo escribe herramientas/viajeros (paso «historias») con sus datos y los de herramientas/ilustraciones. */
(function () {
  'use strict';

  const SUELTAS = /*SUELTAS*/;
  const FAMILIAS = /*FAMILIAS*/;
  const ACABADOS = /*ACABADOS*/;
  const MOTIVOS = /*MOTIVOS*/;
  const COLORES = /*COLORES*/;

  /** La clave más larga de `tabla` que cumple: «Mochila con alitas» le gana a «Mochila». */
  const laMasLarga = (tabla, cumple) => Object.keys(tabla).filter(cumple).sort((una, otra) => otra.length - una.length)[0];

  function armada(nombre) {
    const familia = laMasLarga(FAMILIAS, (clave) => nombre.startsWith(clave));
    if (!familia) return '';
    const pintada = nombre.match(/ (?:de|con) (\S+)(?: musical)? color (.+)$/);
    if (pintada) {
      const motivo = laMasLarga(MOTIVOS, (clave) => pintada[1].startsWith(clave));
      return [FAMILIAS[familia], MOTIVOS[motivo], COLORES[pintada[2]]].filter(Boolean).join(' ');
    }
    const acabado = laMasLarga(ACABADOS, (clave) => nombre.slice(familia.length).includes(` ${clave}`));
    return acabado ? `${FAMILIAS[familia]} ${ACABADOS[acabado]}` : '';
  }

  window.MITOPIA_HISTORIAS = {
    de: (tipo, id, nombre) => SUELTAS[`${tipo}:${id}`] || (tipo === 'acc' ? armada(nombre) : ''),
  };
})();
