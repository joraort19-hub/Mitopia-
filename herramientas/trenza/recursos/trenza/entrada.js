// Mitopía · La Trenza: lo que pide cada página. Cada una descarga solo lo suyo.
const DE_CADA_PARTE = {
  pagina: () => import('./pagina.js').then((modulo) => modulo.pintaLaPagina),
  cabo: () => import('./papel.js').then((modulo) => modulo.recogeElEscondido),
  papel: () => import('./papel.js').then((modulo) => modulo.ponElPapel),
};

/** Lo llama el portal (bloque «trenza»): `parte` es una de las de arriba y `dato`, lo que necesita. */
export const empieza = async (portal, parte, dato) => (await DE_CADA_PARTE[parte]())(portal, dato);
