// Mitopía · recursos de la tarjeta gráfica: cuáles se comparten entre partidas y cuáles se liberan al terminar una.
//
// «Otra vez» ya no recarga la página, así que cada partida tiene que devolver lo que pidió. Lo compartido
// (figuras base, materiales guardados, texturas pintadas una sola vez) se registra aquí y sobrevive; todo lo
// demás se libera en `liberaEscena`.

const compartidos = new WeakSet();

/** Marca una geometría, material o textura como compartido: no se libera al terminar una partida. */
export function comparte(recurso) {
  compartidos.add(recurso);
  return recurso;
}

export const esCompartido = (recurso) => compartidos.has(recurso);

const CLAVES_DE_TEXTURA = ['map', 'alphaMap', 'emissiveMap', 'gradientMap', 'normalMap', 'bumpMap'];

function liberaMaterial(material) {
  if (!material || esCompartido(material)) return;
  for (const clave of CLAVES_DE_TEXTURA) {
    const textura = material[clave];
    if (textura && textura.isTexture && !esCompartido(textura)) textura.dispose();
  }
  material.dispose();
}

function liberaObjeto(objeto) {
  const { geometry: geometria, material } = objeto;
  if (geometria && !esCompartido(geometria)) geometria.dispose();
  if (Array.isArray(material)) material.forEach(liberaMaterial);
  else liberaMaterial(material);
  if (objeto.isInstancedMesh) objeto.dispose();
  // Texturas que el objeto usa por sombreador propio (no están en `material.map`) las declara en userData.
  for (const textura of objeto.userData.texturas || []) if (!esCompartido(textura)) textura.dispose();
}

/** Saca un objeto de la escena a media partida y libera lo que era solo suyo. */
export function retira(objeto) {
  objeto.removeFromParent();
  objeto.traverse(liberaObjeto);
}

/** Vacía la escena y libera todo lo que no esté marcado como compartido. */
export function liberaEscena(escena) {
  escena.traverse(liberaObjeto);
  escena.clear();
  escena.fog = null;
  escena.background = null;
  escena.environment = null;
}
