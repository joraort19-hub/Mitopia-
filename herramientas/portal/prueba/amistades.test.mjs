/* Con quién puedes vivir: nueve Mitpets esperan a quien llegue, los demás se hacen amigos explorando su tierra y nadie pierde a
   quien ya vivía con él. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { abreUnaPagina, laPartidaGuardada, VISITA } from './navegador.mjs';

const POR_TIERRA = JSON.parse(readFileSync(new URL('../src/datos/amistades.json', import.meta.url), 'utf8'));
const DE_DULCE = [
  'casa-barquillo',
  'castillo-de-azucar',
  'fabrica-de-caramelos',
  'heladeria-nube',
  'museo-de-gelatina',
].map(lugar => `dulce-${lugar}`);
const FECHA = '2026-11-20'; /* no es el día de ninguna especie */
const RUGE = { id: 'm1', name: 'Trueno', species: 'ruge', c1: '#f90', needs: { h: 50, e: 50, f: 50, l: 50 } };
/* Un enlace que hace algo solo vale si se toca dentro de Mitopía. */
const vieneDe = 'https://mitopia.test/adoptar.html';

const suyas = (ventana, caja) =>
  [...ventana.document.querySelectorAll(`${caja} [data-esp]`)].map(({ dataset }) => dataset.esp).sort();

test('cada especie es de una tierra y solo de una; hay nueve para empezar', async t => {
  const { ventana } = await abreUnaPagina(t, 'adoptar.html', { fecha: FECHA });
  const especies = Object.values(POR_TIERRA).flat();
  assert.deepEqual([...especies].sort(), Object.keys(ventana.MDAT.esp).sort());
  assert.equal(new Set(especies).size, especies.length);
  assert.equal(Object.keys(POR_TIERRA).length, 9);
});

test('a quien llega lo esperan los nueve, y los demás dicen cuánto les falta y dónde viven', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'adoptar.html', { fecha: FECHA });
  assert.deepEqual(errores, []);
  const losNueve = Object.values(POR_TIERRA).map(([primero]) => primero);
  assert.deepEqual(suyas(ventana, '#te-esperan'), losNueve.sort());
  const mono = ventana.document.querySelector('#por-conocer [data-esp=mono]');
  assert.match(mono.textContent, /Villa Dulce.*0 de 6 huellas/s);
  assert.equal(mono.getAttribute('href'), 'ciudad-dulce.html');
});

test('pedir por la dirección a quien todavía no te conoce no lo adopta; a quien te espera, sí', async t => {
  const adopta = async especie => {
    const pedido = `adoptar.html?accion=adoptar&especie=${especie}&nombre=Trueno`;
    const { ventana } = await abreUnaPagina(t, pedido, { fecha: FECHA, vieneDe });
    return laPartidaGuardada(ventana, VISITA).pets.map(({ species }) => species);
  };
  assert.deepEqual(await adopta('ruge'), []);
  assert.deepEqual(await adopta('zig'), ['zig']);
  const { ventana } = await abreUnaPagina(t, 'adoptar.html?especie=ruge', { fecha: FECHA });
  assert.match(ventana.document.querySelector('#adoptar-dyn').textContent, /Ruge todavía no te conoce/);
});

test('con seis huellas en Villa Dulce, Mono es tu amigo: se anota, se avisa y espera en el Refugio', async t => {
  const visita = { clasico: { lugares: { dulce: DE_DULCE }, visTie: { dulce: 1 }, amigos: [], visitas: 3 } };
  const { ventana } = await abreUnaPagina(t, 'adoptar.html', { visita, fecha: FECHA });
  assert.ok(suyas(ventana, '#te-esperan').includes('mono'));
  assert.deepEqual(laPartidaGuardada(ventana, VISITA).clasico.amigos, ['mono']);
});

test('quien ya vivía con uno de los veinticinco lo conserva, y puede adoptar a otro igual', async t => {
  const { ventana } = await abreUnaPagina(t, 'adoptar.html', { partida: { pets: [RUGE] }, fecha: FECHA });
  const { pets, clasico } = laPartidaGuardada(ventana);
  assert.deepEqual(
    pets.map(({ name, species }) => [name, species]),
    [['Trueno', 'ruge']],
  );
  assert.deepEqual(clasico.amigos, ['ruge']);
  assert.ok(suyas(ventana, '#te-esperan').includes('ruge'));
});

test('el día de su especie, cualquiera lo puede adoptar', async t => {
  const { ventana } = await abreUnaPagina(t, 'adoptar.html', { fecha: '2026-09-26' });
  assert.ok(suyas(ventana, '#te-esperan').includes('ruge'));
});
