/* Cada producto de Mitopía tiene su historia: la cuentan la lupa y la Biblia. Los textos son de herramientas/viajeros. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import vm from 'node:vm';

const RAIZ = path.resolve(import.meta.dirname, '../../..');
const elArchivo = patron => fs.readdirSync(RAIZ).find(nombre => patron.test(nombre));

const ventana = vm.createContext({ document: {} });
ventana.window = ventana;
for (const archivo of [elArchivo(/^datos\.[0-9a-f]+\.js$/), elArchivo(/^datos-obj\.[0-9a-f]+\.js$/), 'historias.js']) {
  vm.runInContext(fs.readFileSync(path.join(RAIZ, archivo), 'utf8'), ventana);
}
const { MDAT, MITOPIA_HISTORIAS } = ventana;

for (const tipo of ['acc', 'com', 'pin']) {
  test(`todo lo de «${tipo}» tiene su historia`, () => {
    const sinHistoria = Object.entries(MDAT[tipo]).filter(
      ([id, fila]) => MITOPIA_HISTORIAS.de(tipo, id, fila[0]).length < 20,
    );
    assert.deepEqual(sinHistoria, []);
  });
}

test('las historias son texto liso y caben en la ventana', () => {
  for (const tipo of ['acc', 'com', 'pin']) {
    for (const [id, fila] of Object.entries(MDAT[tipo])) {
      const historia = MITOPIA_HISTORIAS.de(tipo, id, fila[0]);
      assert.doesNotMatch(historia, /[<>&]|undefined/, id);
      assert.ok(historia.length <= 260, `${id}: ${historia.length}`);
    }
  }
});
