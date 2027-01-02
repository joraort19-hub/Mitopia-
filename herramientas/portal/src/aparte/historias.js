/* La historia de cada personaje de los retratos: { id: historia }. */
import PERSONAJES from '../datos/personajes.json' with { type: 'json' };

export default Object.fromEntries(
  Object.values(PERSONAJES)
    .flat()
    .map(({ id, historia }) => [id, historia]),
);
