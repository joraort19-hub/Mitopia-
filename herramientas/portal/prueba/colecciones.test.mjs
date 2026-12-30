/* El Álbum y el Cuaderno de misterios: cada uno reúne lo que antes estaba en páginas sueltas, dice cuánto llevas y lleva a su
   pestaña. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { abreUnaPagina } from './navegador.mjs';

const RAIZ = new URL('../../../', import.meta.url);
const RECIEN_LLEGADO = { partida: { pets: [], clasico: {} }, vieneDe: 'https://mitopia.test/index.html' };

for (const [pagina, hueco, cuantas] of [
  ['album.html', '#album-dyn', 8],
  ['cuaderno.html', '#cuaderno-dyn', 5],
]) {
  test(`${pagina} enseña todas sus partes, con su avance y sin errores`, async t => {
    const { ventana, errores } = await abreUnaPagina(t, pagina, RECIEN_LLEGADO);
    const fichas = [...ventana.document.querySelectorAll(`${hueco} .col240-f`)];
    assert.ok(fichas.length >= cuantas, `${pagina} trae ${fichas.length} fichas`);
    assert.deepEqual(errores, []);
    const enlaces = fichas.map(ficha => (ficha.matches('a') ? ficha : ficha.querySelector('a')).getAttribute('href'));
    assert.equal(new Set(enlaces).size, enlaces.length, 'dos fichas llevan al mismo lugar');
    for (const enlace of enlaces) {
      assert.ok(existsSync(fileURLToPath(new URL(enlace.split(/[?#]/)[0], RAIZ))), `${enlace} no existe`);
    }
  });
}

test('la bitácora se abre aunque no tengas ningún objeto legendario', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'cuaderno.html?hoja=bitacora', RECIEN_LLEGADO);
  assert.ok(ventana.document.querySelector('#bitacora-dyn'));
  assert.deepEqual(errores, []);
});
