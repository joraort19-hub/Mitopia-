// Pruebas de la regla propia de los juegos de molde, sin navegador: que ningún juego que salga de un molde se quede
// sin la suya, y que lo que espera ver la prueba de navegador (prueba/reglas.cjs) sea lo que el juego anota.
// Se corren con `npm run prueba`.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const lee = (ruta) => readFileSync(new URL(ruta, import.meta.url), 'utf8');
const REGLAS = JSON.parse(lee('./reglas-de-molde.json')).juegos;
const LEEME = lee('../LEEME.md');
const MOLDES = ['corredor', 'atrapar', 'blancos', 'memoria', 'ritmo'];
const JUEGOS_DE_MOLDE = 17;

/** Los juegos que salen de un molde: id → { fuente, molde, titulo }. */
const DE_MOLDE = new Map(readdirSync(new URL('../src/juegos/', import.meta.url))
  .map((archivo) => [archivo.replace(/\.js$/, ''), lee('../src/juegos/' + archivo)])
  .map(([id, fuente]) => [id, { fuente, molde: (fuente.match(/from '\.\.\/plantillas\/(\w+)\.js'/) || [])[1], titulo: (fuente.match(/titulo: '([^']+)'/) || [])[1] }])
  .filter(([, juego]) => MOLDES.includes(juego.molde)));

/** Lo que un juego anota cuando su regla actúa: los nombres que pasa a `J.anotaRegla`. */
const loQueAnota = (fuente) => Array.from(fuente.matchAll(/J\.anotaRegla\('([^']+)'\)/g), (hallazgo) => hallazgo[1]);

test('son 17 los juegos que salen de los cinco moldes', () => {
  assert.equal(DE_MOLDE.size, JUEGOS_DE_MOLDE);
  assert.deepEqual([...new Set([...DE_MOLDE.values()].map((juego) => juego.molde))].sort(), [...MOLDES].sort());
});

test('cada juego de molde tiene su regla propia: la explica y anota cuándo actúa', () => {
  for (const [id, { fuente }] of DE_MOLDE) {
    assert.match(fuente, /La regla propia/, `${id} no explica su regla propia`);
    assert.ok(loQueAnota(fuente).length > 0, `${id} no anota cuándo actúa su regla`);
  }
});

test('la prueba de navegador conoce a los 17 y espera justo lo que cada juego anota', () => {
  assert.deepEqual(Object.keys(REGLAS).sort(), [...DE_MOLDE.keys()].sort());
  for (const [id, regla] of Object.entries(REGLAS)) {
    assert.ok(regla.espera.length > 0, `${id} no dice qué espera`);
    const anota = loQueAnota(DE_MOLDE.get(id).fuente);
    for (const que of regla.espera) assert.ok(anota.includes(que), `${id}: la prueba espera «${que}» y el juego anota ${JSON.stringify(anota)}`);
  }
});

test('ninguna regla se llama igual que la de otro juego', () => {
  const nombres = [...DE_MOLDE.values()].flatMap((juego) => [...new Set(loQueAnota(juego.fuente))]);
  assert.equal(new Set(nombres).size, nombres.length, 'nombres repetidos: ' + nombres.filter((nombre, i) => nombres.indexOf(nombre) !== i));
});

test('la tabla del LEEME nombra a los 17 juegos por su título', () => {
  for (const [id, { titulo }] of DE_MOLDE) assert.ok(LEEME.includes(`| ${titulo} |`), `${id} («${titulo}») no está en la tabla de reglas del LEEME`);
});
