/* Lo que estaba en el Cuarto (se retiró en la v28.3) pasa a la mochila, sin que nadie pierda nada. Se hace al leer la
   partida, venga de este dispositivo o de la nube, y una sola vez: el cajón del Cuarto se queda sin nada y se quita. */

/* Los muebles sencillos de antes de los de autor: ya no existen y se devuelve lo que costaron. */
const MUEBLES_SENCILLOS = {
  cama: 12000,
  alfombra: 6000,
  lampara: 8000,
  planta: 4000,
  cuadro: 7000,
  estante: 11000,
  baul: 9000,
  ventana: 5000,
};

/* Las piezas de autor, que ahora son objetos de colección con su mismo id: m24_, n24_, n25_ y n246_. */
const PIEZA_DE_AUTOR = /^[mn]2\d+_\w+$/;

/* Deja anotado en clasico.sinCuarto cuántas piezas cambiaron de lugar y cuánto se devolvió, para contarlo. */
export function pasaElCuartoALaMochila(suPartida) {
  const avance = suPartida.clasico;
  const cuarto = avance.cuarto;
  if (!cuarto) return;
  const deAutor = Object.keys(cuarto).filter(id => PIEZA_DE_AUTOR.test(id));
  const devuelto = Object.keys(cuarto).reduce((suma, id) => suma + (MUEBLES_SENCILLOS[id] || 0), 0);
  deAutor.forEach(id => {
    if (!suPartida.owned.includes(id)) suPartida.owned.push(id);
  });
  suPartida.coins += devuelto;
  delete avance.cuarto;
  if (deAutor.length || devuelto) avance.sinCuarto = { piezas: deAutor.length, devuelto };
}
