/* Lo que estaba en el Cuarto pasa a la mochila al leer la partida (src/partida/lo-del-cuarto.js). */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { pasaElCuartoALaMochila } from '../src/partida/lo-del-cuarto.js';

const conCuarto = (cuarto, resto = {}) => ({ coins: 1000, owned: [], clasico: { cuarto }, ...resto });

test('las piezas de autor pasan a la mochila, estuvieran puestas o guardadas, y el Cuarto desaparece', () => {
  const suya = conCuarto({ m24_reloj_cucu: 4, n246_arpa_de_hojas_y_cuerdas_de_sed: 0, n25_laud_del_trovador: 2 });
  pasaElCuartoALaMochila(suya);
  assert.deepEqual(suya.owned, ['m24_reloj_cucu', 'n246_arpa_de_hojas_y_cuerdas_de_sed', 'n25_laud_del_trovador']);
  assert.equal(suya.coins, 1000);
  assert.equal('cuarto' in suya.clasico, false);
  assert.deepEqual(suya.clasico.sinCuarto, { piezas: 3, devuelto: 0 });
});

test('los muebles sencillos de antes ya no existen: se devuelve lo que costaron', () => {
  const suya = conCuarto({ cama: 1, planta: 0, m24_timon_de_barco: 3 });
  pasaElCuartoALaMochila(suya);
  assert.deepEqual(suya.owned, ['m24_timon_de_barco']);
  assert.equal(suya.coins, 1000 + 12000 + 4000);
  assert.deepEqual(suya.clasico.sinCuarto, { piezas: 1, devuelto: 16000 });
});

test('leerla otra vez no repite nada, y un Cuarto vacío no deja nada que contar', () => {
  const suya = conCuarto({ m24_reloj_cucu: 1 });
  pasaElCuartoALaMochila(suya);
  const despues = structuredClone(suya);
  pasaElCuartoALaMochila(suya);
  assert.deepEqual(suya, despues);

  const vacia = conCuarto({});
  pasaElCuartoALaMochila(vacia);
  assert.deepEqual(vacia.clasico, {});
});

test('una pieza que ya estaba en la mochila no se repite', () => {
  const suya = conCuarto({ m24_reloj_cucu: 1 }, { owned: ['m24_reloj_cucu'] });
  pasaElCuartoALaMochila(suya);
  assert.deepEqual(suya.owned, ['m24_reloj_cucu']);
});
