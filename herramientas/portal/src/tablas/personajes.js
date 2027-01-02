/* Los personajes de los retratos sin su historia, que pesa más que todo lo demás y solo se pide al abrirla (src/aparte/historias.js):
   { tierra: [{ id, escena, lugar, pagina, dice }] }. */
import PERSONAJES from '../datos/personajes.json' with { type: 'json' };

const sinSuHistoria = ({ id, escena, lugar, pagina, dice }) => ({ id, escena, lugar, pagina, dice });

export default Object.fromEntries(
  Object.entries(PERSONAJES).map(([tierra, suyos]) => [tierra, suyos.map(sinSuHistoria)]),
);
