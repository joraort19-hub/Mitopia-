/* Lo que el portal pone de la Trenza de Mitopía: el nudo flojo de cada tierra, los cabos del día y los títulos. Su página, sus
   reglas y lo que cuenta cada lugar se prueban en herramientas/trenza/pruebas. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import PERSONAJES from '../src/datos/personajes.json' with { type: 'json' };
import NUDOS from '../src/tablas/trenza.js';
import { abreUnaPagina } from './navegador.mjs';

const conTrenza = trenza => ({
  partida: { pets: [], clasico: { trenza } },
  vieneDe: 'https://mitopia.test/index.html',
});
const apretados = nudos => ({ nudos: Object.fromEntries(nudos.map(({ id }) => [id, '2026-12-30'])) });
const deAurora = NUDOS.filter(({ tierra }) => tierra === 'aurora');
const elNudoFlojo = ventana => ventana.document.querySelector('.por-aqui [data-cual="nudo"]');

test('cada tierra enseña su nudo más viejo sin apretar, y ninguno cuando ya están todos', async t => {
  const van = [
    [[], deAurora[0]],
    [deAurora.slice(0, 1), deAurora[1]],
  ];
  for (const [listos, sigue] of van) {
    const { ventana } = await abreUnaPagina(t, 'ciudad-aurora.html', conTrenza(apretados(listos)));
    assert.ok(elNudoFlojo(ventana).textContent.includes(sigue.titulo));
    assert.ok(elNudoFlojo(ventana).querySelector(`a[href="cuaderno.html?hoja=trenza#${sigue.id}"]`));
  }
  const { ventana, errores } = await abreUnaPagina(t, 'ciudad-aurora.html', conTrenza(apretados(deAurora)));
  assert.equal(elNudoFlojo(ventana), null);
  assert.deepEqual(errores, []);
});

test('todos los personajes estuvieron en algún nudo', () => {
  const nombrados = new Set(NUDOS.flatMap(({ quienes }) => quienes));
  assert.deepEqual(
    Object.values(PERSONAJES)
      .flat()
      .map(({ id }) => id)
      .filter(id => !nombrados.has(id)),
    [],
  );
});

test('las Diarias dicen cuántos cabos de hoy van', async t => {
  const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date());
  const { ventana } = await abreUnaPagina(t, 'diarias.html', conTrenza({ cabos: { d: hoy, r: 'qd', n: 2 } }));
  assert.match(ventana.document.querySelector('main').textContent, /2\/3 cabos recogidos/);
});

test('los títulos de la Trenza se ganan con nudos, con la punta y con todos los secretos', async t => {
  const titulos = async trenza => {
    const { ventana } = await abreUnaPagina(t, 'diarias.html', conTrenza(trenza));
    const suyos = ['Manos de trenza', 'Quien sostiene la punta', 'Memoria de Mitopía'];
    return [...ventana.MITOPIA_PRUEBAS.titulos()].filter(titulo => suyos.includes(titulo));
  };
  const sinLaPunta = NUDOS.filter(({ ultimo }) => !ultimo);
  assert.deepEqual(await titulos(apretados(sinLaPunta.slice(0, 8))), []);
  assert.deepEqual(await titulos(apretados(sinLaPunta.slice(0, 9))), ['Manos de trenza']);
  assert.deepEqual(await titulos({ ...apretados(NUDOS), secretos: apretados(NUDOS).nudos }), [
    'Manos de trenza',
    'Quien sostiene la punta',
    'Memoria de Mitopía',
  ]);
});
