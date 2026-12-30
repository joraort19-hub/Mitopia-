/* Lo que el portal necesita de la Trenza: cómo se llama cada nudo, de qué tierra es y qué lugares y personajes salen en él.
   Van en el orden de la historia, del nudo más viejo al último: el mismo de trenza/indice.js, porque de él sale el cabo de cada
   día. Los textos son los de herramientas/trenza/datos. */
import { readFileSync } from 'node:fs';
import HILOS from '../../../trenza/datos/hilos.json' with { type: 'json' };

const deUnArchivo = tierra =>
  JSON.parse(readFileSync(new URL(`../../../trenza/datos/nudos/${tierra}.json`, import.meta.url), 'utf8')).map(
    nudo => ({
      ...nudo,
      tierra,
    }),
  );

export default [...HILOS.tierras, 'final']
  .flatMap(deUnArchivo)
  .sort((uno, otro) => !!uno.ultimo - !!otro.ultimo || uno.tramo - otro.tramo)
  .map(({ id, titulo, gancho, tierra, lugares, quienes, ultimo }) => ({
    id,
    titulo,
    gancho,
    tierra,
    lugares,
    quienes,
    ...(ultimo ? { ultimo } : {}),
  }));
