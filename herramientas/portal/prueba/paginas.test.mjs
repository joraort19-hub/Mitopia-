/* Todas las páginas del sitio abren sin errores, de visita y con cuenta. (Cómo se ven lo revisan las pruebas con navegador.) */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { abreUnaPagina, paginasDelSitio } from './navegador.mjs';

const MITPET = { name: 'Luna', species: 'pelusi', c1: '#f90', needs: { h: 50, e: 50, f: 50, l: 50 } };
const CON_CUENTA = { owned: ['mago'], pets: [MITPET], inv: { manzana: 3 } };

for (const [quien, partida] of [
  ['de visita', null],
  ['con cuenta', CON_CUENTA],
]) {
  test(quien, { concurrency: 4 }, async t => {
    await Promise.all(
      paginasDelSitio().map(archivo =>
        t.test(archivo, async t => {
          const { errores } = await abreUnaPagina(t, archivo, { partida });
          assert.deepEqual(errores, []);
        }),
      ),
    );
  });
}
