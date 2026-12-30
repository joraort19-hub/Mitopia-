// Mitopía · Los Anillos del Gran Árbol: lo que pide cada página. Cada una descarga solo lo suyo.
const DE_CADA_PAGINA = {
  pagina: () => import('./pagina.js').then((modulo) => modulo.pintaLaPagina),
  franja: () => import('./franja.js').then((modulo) => modulo.pintaLaFranja),
  corrillo: () => import('./corrillo.js').then((modulo) => modulo.ponElCorrillo),
  huella: () => import('./rastro.js').then((modulo) => modulo.ponLaHuella),
  regreso: () => import('./regreso.js').then((modulo) => modulo.ponElRegreso),
};

/** Lo llama el portal (bloque «anillos») con lo que toca en esta página: [['corrillo', { tierra, tarjeta }], ['franja', { elemento, tierra }]…]. */
export async function empieza(portal, partes) {
  await Promise.all(partes.map(async ([parte, dato]) => (await DE_CADA_PAGINA[parte]())(portal, dato)));
}
