/* El jardín: que cada pieza exista, tenga su lugar y haga lo que dice, y que nada sembrado se pierda. */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import PIEZAS from '../src/datos/jardin.json' with { type: 'json' };
import { abreUnaPagina } from './navegador.mjs';

const SITIO = new URL('../../../', import.meta.url);
const HORA = 3600000;
const idDe = sirve => PIEZAS.find(pieza => pieza.sirve === sirve).id;
const con = (...usos) => ({ owned: usos.map(idDe) });
const enElJardin = (clasico, mas) => ({ partida: { pets: [], clasico, coins: 100000, ...mas } });
const guardada = ventana => {
  const parte = cual => JSON.parse(ventana.localStorage.getItem(`mitopia_v1:cuenta-de-prueba${cual}`) || '{}');
  return { ...parte(''), ...parte(':inv') };
};

async function haz(t, accion, clasico, mas) {
  const { ventana } = await abreUnaPagina(t, `jardin.html?accion=${accion}`, {
    ...enElJardin(clasico, mas),
    vieneDe: 'https://mitopia.test/jardin.html',
  });
  return guardada(ventana);
}

test('cada pieza se vende, se llama igual que en la tienda y tiene su dibujo', async t => {
  const { ventana } = await abreUnaPagina(t, 'mochila.html', enElJardin({}));
  for (const { id, nombre, x, y } of PIEZAS) {
    const [suNombre] = ventana.MDAT.acc[id] || [];
    assert.equal(suNombre, nombre, id);
    assert.ok(existsSync(new URL(`img/objetos/arte/${id}.webp`, SITIO)), id);
    assert.ok(x > 22 && x < 78 && y <= 100, `${id} se sale de la escena en celular`);
  }
  for (const nombre of ['claro', 'claro-celular', 'maceta', 'brote', 'flor']) {
    assert.ok(existsSync(new URL(`img/jardin/${nombre}.webp`, SITIO)), nombre);
  }
});

test('las piezas que tienes salen en la escena y le hacen lugar a más macetas', async t => {
  const { ventana } = await abreUnaPagina(t, 'jardin.html', enElJardin({}, con('maceta', 'columpio')));
  const { document } = ventana;
  assert.equal(document.querySelectorAll('.claro282 .maceta282').length, 4);
  assert.equal(document.querySelectorAll('.claro282 .pj282').length, 4 + 2);
  assert.equal(document.querySelectorAll('.piezas282 li').length, 2);
});

test('la semilla se cobra, baja con el gnomo y la primera del día es gratis con los pajaritos', async t => {
  /* con otra pieza en los tres casos: la primera de la colección trae su propio premio */
  const quedanCon = async (...usos) => (await haz(t, 'sembrar&n=0', {}, con('columpio', ...usos))).coins;
  const gratis = await quedanCon('semilla');
  assert.equal(gratis - (await quedanCon()), 2500);
  assert.equal(gratis - (await quedanCon('ahorro')), 2000);
});

test('sembrar y cosechar todas pide el camino de roca', async t => {
  const maduras = () => [0, 1, 2].map(s => ({ t: Date.now() - 60 * HORA, s }));
  const sinCamino = await haz(t, 'cosechar&n=todas', { jardin: maduras() });
  assert.equal(sinCamino.clasico.jardin.filter(Boolean).length, 3);
  const conCamino = await haz(t, 'cosechar&n=todas', { jardin: maduras() }, con('camino'));
  assert.equal(conCamino.clasico.jardin.filter(Boolean).length, 0);
  assert.equal(conCamino.clasico.cosechas, 3);
});

test('regar adelanta las plantas una sola vez al día', async t => {
  const t0 = Date.now() - 10 * HORA;
  const clasico = { jardin: [{ t: t0, s: 1 }, null, null] };
  const regado = await haz(t, `jardin_usa&id=${idDe('riego')}`, clasico, con('riego'));
  assert.equal(regado.clasico.jardin[0].t, t0 - 6 * HORA);
  const otra = await haz(t, `jardin_usa&id=${idDe('riego')}`, { ...regado.clasico }, con('riego'));
  assert.equal(otra.clasico.jardin[0].t, t0 - 6 * HORA);
});

test('el frutal da tres frutas y no se usa una pieza que no tienes', async t => {
  const arbol = PIEZAS.find(pieza => pieza.sirve === 'arbol');
  const sinArbol = await haz(t, `jardin_usa&id=${arbol.id}`, {});
  const conArbol = await haz(t, `jardin_usa&id=${arbol.id}`, {}, { owned: [arbol.id] });
  const cuantas = partida => (partida.inv || {})[arbol.fruto] | 0;
  assert.ok(conArbol.clasico.arboles[arbol.id]);
  assert.ok(!sinArbol.clasico.arboles);
  assert.equal(cuantas(conArbol) - cuantas(sinArbol), 3);
});

test('lo sembrado no se pierde aunque ya no tengas la pieza que le hizo lugar', async t => {
  const jardin = [null, null, null, null, { t: Date.now(), s: 1 }];
  const { ventana } = await abreUnaPagina(t, 'jardin.html', enElJardin({ jardin }));
  assert.equal(ventana.document.querySelectorAll('.claro282 .maceta282').length, 5);
});
