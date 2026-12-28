/* El portal.js del sitio es el que sale de src/. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arma } from '../build.mjs';
import { delSitio } from './navegador.mjs';

test('portal.js coincide con su fuente', async () => {
  assert.ok(delSitio('portal.js') === (await arma()), 'corre «npm run arma» en herramientas/portal');
});

test('lo que el portal necesita de otras tablas llega hecho, no con las tablas enteras', async () => {
  assert.doesNotMatch(await arma(), /node:fs|readdirSync/);
});
