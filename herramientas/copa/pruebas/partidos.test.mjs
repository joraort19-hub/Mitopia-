// Los duelos que Los Diez juegan entre ellos salen siempre iguales, y como quedaron escritos en datos/resultados.json.
//   node --test herramientas/copa/pruebas/partidos.test.mjs
//   node herramientas/copa/pruebas/partidos.test.mjs --escribe      vuelve a escribir los resultados
//
// Una vez que se jugó un duelo en vivo, su resultado ya no puede cambiar: hay pronósticos cobrados y crónicas publicadas.
// Escribirlos de nuevo solo vale antes de que empiece la Copa.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import test from 'node:test';
import { BASE, COPA, dato, PORTAL, PUBLICADO, TESOROS } from './copa_de_mentira.mjs';

const { DIEZ } = PUBLICADO.combatientes, programa = dato('programa').map((duelo, numero) => ({ ...duelo, numero }));
const tabla = TESOROS.tabla({ ...PORTAL, copa: { programa } }, BASE, PUBLICADO);
const deHoy = programa.map((duelo) => {
  const { yo, el, gana, puntos } = tabla.resultado(duelo);
  return { yo, el, gana, puntos: [...puntos] };
});

if (process.argv.includes('--escribe')) {
  writeFileSync(new URL('datos/resultados.json', COPA), `[\n${deHoy.map((uno) => ` ${JSON.stringify(uno)}`).join(',\n')}\n]\n`);
} else {
  test('los resultados son los que ya quedaron escritos', () => assert.deepEqual(deHoy, dato('resultados')));

  test('todos se enfrentan con todos una vez, y la última es la Gran Final', () => {
    const deLaGira = programa.filter(({ final }) => !final), parejas = new Set(deLaGira.map(({ yo, el }) => [yo, el].sort().join(' y ')));
    assert.equal(deLaGira.length, (DIEZ.length * (DIEZ.length - 1)) / 2);
    assert.equal(parejas.size, deLaGira.length);
    assert.ok(programa.at(-1).final);
    assert.notEqual(deHoy.at(-1).gana, 'empate', 'la Gran Final tiene que dejar a alguien arriba');
  });

  test('van en orden, dentro de los tres días y sin que uno empiece antes de que termine el otro', () => {
    const { abre, cierra, en_vivo_dura: dura } = dato('copa'), horas = programa.map(({ cuando }) => Date.parse(cuando));
    assert.ok(horas[0] >= Date.parse(abre) && horas.at(-1) + dura * 1000 <= Date.parse(cierra));
    horas.slice(1).forEach((hora, antes) => assert.ok(hora - horas[antes] >= dura * 1000, programa[antes].cuando));
  });

  test('la Gran Final la juegan las dos primeras posiciones de la tabla', () => {
    const [primera, segunda] = tabla.hasta(programa), { yo, el } = tabla.completo(programa.at(-1));
    assert.deepEqual([yo, el], [primera.clave, segunda.clave]);
  });

  test('la tabla ordena por puntos y luego por hojas', () => {
    const { posiciones } = TESOROS.tabla.reglas;
    const quedo = posiciones(['a', 'b', 'c'], [{ yo: 'a', el: 'b', gana: 'empate', puntos: [3, 3] }, { yo: 'b', el: 'c', gana: 'yo', puntos: [4, 2] }, { yo: 'a', el: 'c', gana: 'yo', puntos: [6, 0] }]);
    assert.deepEqual([...quedo].map(({ clave, puntos, hojas }) => [clave, puntos, hojas]), [['a', 4, 9], ['b', 4, 7], ['c', 0, 2]]);
  });
}
