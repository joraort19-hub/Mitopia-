// Mitopía · la Copa del Gran Árbol: quienes compiten.
//
// Quiénes son, de dónde vienen y lo que dicen está en diez.js. Aquí va lo que comparten todas las páginas de la Copa y
// el Duelo de tesoros: su mazo para cada peso, su jugada con firma y su retrato.
//
// Un mazo no se escribe a mano: se reparte su peso entre las seis cartas según la `forma` de cada quien. Lo que pesa está
// en `pesa` (diez.js), por tope y por ronda de la llave: en la Copa los rivales llegan cada vez más preparados. Unas
// firmas valen más que otras, y esas cifras las emparejan: salieron de jugar miles de duelos (ver «Cómo se midió la
// dificultad» en el LEEME de herramientas/copa).
//
// Usa de `portal`: datos, escapa. De `publicado`: diez, cartas y firmas.
(function (tesoros) {
  'use strict';

  const NIVEL_MAS_ALTO = 11;
  // Cómo reparte cada quien su fuerza: lo que le toca a cada carta, comparado con el promedio.
  const FORMAS = {
    pareja: [0.7, 0.85, 1, 1, 1.15, 1.3],
    suave: [0.85, 0.9, 1, 1, 1.05, 1.2],
    picuda: [0.45, 0.6, 0.9, 1.15, 1.35, 1.55],
  };
  const RONDAS = ['cuartos', 'semifinal', 'final'];
  // Los objetos que llegaron con la Copa ya empezada (v29.4) no entran a estos mazos: cambiarían duelos que ya se contaron.
  const LLEGARON_DESPUES = new Set(['o25_carcaj_de_laurel', 'o25_casco_de_penacho', 'o25_mascaras_de_teatro', 'n25_perchero_ancla', 'n25_repisa_jonica', 'n25_barco_en_botella']);

  /** Los niveles de seis cartas que suman `total`, repartidos según esa forma. */
  function reparte(total, forma) {
    const partes = FORMAS[forma], enCadaUna = total / partes.length;
    const niveles = partes.map((parte) => Math.min(NIVEL_MAS_ALTO, Math.max(1, Math.round(enCadaUna * parte))));
    let falta = total - niveles.reduce((suma, nivel) => suma + nivel, 0);
    // Lo que el redondeo dejó de más o de menos se corrige de una en una, empezando por las cartas de en medio.
    for (let vuelta = 0; falta && vuelta < total * partes.length; vuelta++) {
      const lugar = [3, 2, 4, 1, 5, 0][vuelta % partes.length], paso = Math.sign(falta), nuevo = niveles[lugar] + paso;
      if (nuevo < 1 || nuevo > NIVEL_MAS_ALTO) continue;
      niveles[lugar] = nuevo;
      falta -= paso;
    }
    return niveles.sort((uno, otro) => uno - otro);
  }

  /** Lo que pesa el mazo de alguien con ese tope, en esa ronda de la llave; con «vivo», el de los duelos entre ellos. */
  const pesoDeSuMazo = ({ pesa }, tope, ronda = 'final') => (tope === 'vivo' ? pesa.vivo : pesa[tope][RONDAS.indexOf(ronda)]);

  tesoros.combatientes = function (portal, base, publicado) {
    const { reglas } = publicado.cartas, FIRMAS = publicado.firmas;
    let fichas = null;             // el catálogo como fichas: se lee la primera vez que alguien pide un mazo
    const armados = {};            // los mazos que ya se pidieron: escoger cartas de todo el catálogo tarda

    const suFigura = ({ clave, pose }) => (pose ? `img/duelo/pose-${clave}.webp` : `img/personajes/r-${clave}.webp`);
    const DIEZ = publicado.diez.map((uno) => ({ ...uno, firma: FIRMAS[uno.firma], figura: suFigura(uno), cara: `img/personajes/r-${uno.clave}-c.webp` }));
    const porClave = Object.fromEntries(DIEZ.map((uno) => [uno.clave, uno]));

    /** Sus seis cartas para un tope de peso. Siempre salen las mismas. */
    function mazo(clave, tope, ronda) {
      const quien = porClave[clave], cual = `${clave}·${pesoDeSuMazo(quien, tope, ronda)}`;
      if (!armados[cual]) {
        fichas = fichas || Object.keys(portal.datos.acc).filter((id) => !LLEGARON_DESPUES.has(id)).map(base.pieza);
        armados[cual] = reglas.mazoDe({ ...quien, niveles: reparte(pesoDeSuMazo(quien, tope, ronda), quien.forma) }, fichas, base.numeroDe);
      }
      return armados[cual];
    }

    /** Su cabeza, en un círculo con sus colores. */
    const cara = (quien, lado, clase = '') => `<img class="ts-retrato co-cara ${clase}" style="--suyo:${quien.colores[0]};--suyo2:${quien.colores[1]}" src="${quien.cara}" width="${lado}" height="${lado}" alt="${portal.escapa(quien.nombre)}" loading="lazy" decoding="async">`;

    return { DIEZ, por: (clave) => porClave[clave], mazo, cara };
  };

  tesoros.combatientes.reglas = { FORMAS, RONDAS, reparte, pesoDeSuMazo };
})(window.MITOPIA_TESOROS = window.MITOPIA_TESOROS || {});
