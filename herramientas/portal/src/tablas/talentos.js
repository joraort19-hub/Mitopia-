/* Los talentos, la especie que nace con cada uno y el que conviene en cada juego. La tabla es la de los juegos en 3D. */
import TABLA from '../../../juegos3d/src/datos/talentos.json' with { type: 'json' };

const juegos = Object.entries(TABLA.juegos).map(([juego, { talento }]) => [juego, { talento }]);

export default { ...TABLA, juegos: Object.fromEntries(juegos) };
