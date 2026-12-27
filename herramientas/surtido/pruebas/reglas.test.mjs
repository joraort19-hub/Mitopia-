// Las reglas de las tiendas en el navegador: qué hay hoy, cuántas piezas, qué se puede comprar y dónde.
//   node --test herramientas/surtido/pruebas/reglas.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const FUENTE = readFileSync(new URL('../recursos/surtido.reglas.js', import.meta.url), 'utf8');
const $surtidoDe = new Function(`${FUENTE}\nreturn $surtidoDe;`)();

/** El generador con semilla del portal (función X). */
function azar(semilla) {
  let e = 2166136261;
  for (const letra of semilla) { e ^= letra.charCodeAt(0); e = Math.imul(e, 16777619); }
  return () => {
    e = Math.imul(e ^ (e >>> 15), 2246822507);
    e = Math.imul(e ^ (e >>> 13), 3266489909);
    e ^= e >>> 16;
    return (e >>> 0) / 4294967296;
  };
}

const accesorio = (nombre, fuente, { precio = 100, premio = 0 } = {}) => [nombre, 'mano', precio, 'Raro', [], premio, fuente, 0, 0, 0];
const comida = (nombre, precio) => [nombre, 0, 0, 0, 0, precio];
const veinte = Array.from({ length: 20 }, (_, n) => `mochila${n}`);
const joyas = Array.from({ length: 15 }, (_, n) => `joya${n}`);

const CATALOGO = {
  com: { helado: comida('Helado', 900), manzana: comida('Manzana', 100), nectar: comida('Néctar', 5000), sobra: comida('Rebanada gigante', 0) },
  pin: { azul: ['Pincel azul', 50000] },
  acc: {
    farol: accesorio('Farol', 'b:mano'),
    corona: accesorio('Corona', 'z'),
    trofeo: accesorio('Trofeo', 'x', { premio: 1 }),
    ...Object.fromEntries(veinte.map((id) => [id, accesorio(id, 't:aurora')])),
    ...Object.fromEntries(joyas.map((id) => [id, accesorio(id, 'z')])),
  },
};
const TABLA = {
  giros: { fresco: ['com', 'Frutas'], helado: ['com', 'Helados'], manjar: ['com', 'Manjares'], luces: ['acc', 'Faroles'], mochilas: ['acc', 'Mochilas'], joyas: ['acc', 'Joyas'], pincel: ['pin', 'Pinceles'], cuarto: ['pz', 'Piezas'] },
  tiendas: {
    mercado: { nombre: 'Supermercado', tierra: 'isla', tendero: 'Nutro', pagina: 'mercado.html', forma: 'tienda', vende: { fresco: 'manzana' } },
    pinceles: { nombre: 'Centro de Arte', tierra: 'isla', tendero: 'Pincelito', pagina: 'pinceles.html', forma: 'tienda', vende: { pincel: 'azul' } },
    bazar: { nombre: 'Bazar', tierra: 'isla', tendero: 'Kiko', pagina: 'bazar.html', forma: 'caravana', caravana: 1, vende: { manjar: 'nectar', joyas: joyas.join(' ') } },
    'aurora-neveria': { nombre: 'Nevería', tierra: 'aurora', tendero: 'Nieves', pagina: 'puesto.html', forma: 'tienda', vende: { helado: 'helado' } },
    'aurora-faroles': { nombre: 'Faroles', tierra: 'aurora', tendero: 'Chispa', pagina: 'puesto.html', forma: 'tienda', vende: { luces: 'farol corona', cuarto: 'mesa' } },
    'puesto-aurora': { nombre: 'Puesto de Aurora', tierra: 'aurora', tendero: '', pagina: 'puesto.html', forma: 'tienda', puesto: 1, vende: { mochilas: veinte.join(' ') } },
  },
};

function mundo({ dia = '2026-12-27', turno = `${dia}-2`, bazarAbierto = true, comprado = {} } = {}) {
  return $surtidoDe({
    tabla: TABLA, catalogo: () => CATALOGO, pieza: (id) => (id === 'mesa' ? ['mesa', 'Mesa', 3000] : null), tierra: (id) => ({ isla: 'Centro de Mitopía', aurora: 'Aldea Aurora' })[id],
    azar, dia: () => dia, turno: () => turno, bazarAbierto: () => bazarAbierto, comprado: (tienda, id) => comprado[`${tienda}|${id}`] || 0,
  });
}

test('la pieza legendaria del día siempre llega: nunca amanece agotada, y es una sola', () => {
  for (let dia = 10; dia < 28; dia++) assert.equal(mundo({ dia: `2026-12-${dia}` }).piezas('aurora-faroles', 'acc', 'corona'), 1);
  assert.equal(mundo({ comprado: { 'aurora-faroles|corona': 1 } }).piezas('aurora-faroles', 'acc', 'corona'), 0);
});

test('la comida, los pinceles, los accesorios de siempre y las piezas del cuarto están todos los días', () => {
  assert.deepEqual(mundo().hoy('mercado').giros, [{ giro: 'fresco', nombre: 'Frutas', tipo: 'com', ids: ['manzana'] }]);
  assert.deepEqual(mundo().hoy('aurora-faroles').giros.map((giro) => giro.ids), [['farol'], ['mesa']]);
});

test('lo legendario no va en el estante: va de uno en uno a la vitrina', () => {
  assert.deepEqual(mundo().hoy('aurora-faroles').leyenda, ['corona']);
  assert.deepEqual(mundo().hoy('mercado').leyenda, []);
});

test('lo que rota cambia cada día y no es todo a la vez', () => {
  const hoy = mundo().hoy('puesto-aurora').giros[0].ids, manana = mundo({ dia: '2026-12-28' }).hoy('puesto-aurora').giros[0].ids;
  assert.equal(hoy.length, 12);
  assert.notDeepEqual(hoy, manana);
  assert.deepEqual(hoy, mundo().hoy('puesto-aurora').giros[0].ids, 'el mismo día sale lo mismo');
  assert.deepEqual(hoy, veinte.filter((id) => hoy.includes(id)), 'conserva el orden de la tabla: del más barato al más caro');
});

test('lo que hoy no llegó se puede anunciar', () => {
  const { giros, otroDia } = mundo().hoy('puesto-aurora');
  assert.equal(otroDia.length, 8);
  assert.deepEqual([...giros[0].ids, ...otroDia].sort(), veinte.slice().sort());
});

test('Kiko trae doce tesoros al día y siempre sus manjares, solo los días que abre', () => {
  const abierto = mundo().hoy('bazar');
  assert.equal(abierto.leyenda.length, 12);
  assert.deepEqual(abierto.giros.map((giro) => giro.ids), [['nectar']]);
  assert.equal(mundo({ bazarAbierto: false }).hoy('bazar').cerrado, true);
});

test('las piezas en existencia dependen de qué es, no de en qué página se vende', () => {
  const muchas = (clave, tipo, id) => Math.max(...Array.from({ length: 400 }, (_, n) => mundo({ turno: `t${n}` }).piezas(clave, tipo, id)));
  assert.equal(muchas('aurora-neveria', 'com', 'helado'), 12);
  assert.equal(muchas('pinceles', 'pin', 'azul'), 3);
  assert.equal(muchas('aurora-faroles', 'acc', 'farol'), 4);
  assert.equal(muchas('puesto-aurora', 'acc', 'mochila1'), 3);
  assert.equal(muchas('aurora-faroles', 'acc', 'corona'), 1);
});

test('de lo que ya no existe no queda ninguna pieza, no tiene precio y no se compra', () => {
  for (const tipo of ['acc', 'com', 'pin', 'pz']) {
    assert.equal(mundo().piezas('mercado', tipo, 'retirado'), 0);
    assert.equal(mundo().precio(tipo, 'retirado'), 0);
    assert.equal(mundo().impide('mercado', tipo, 'retirado'), 'Ese objeto no está a la venta.');
  }
});

test('lo comprado se descuenta de lo que queda', () => {
  const turno = Array.from({ length: 50 }, (_, n) => `t${n}`).find((t) => mundo({ turno: t }).piezas('mercado', 'com', 'manzana') > 3);
  const quedaban = mundo({ turno }).piezas('mercado', 'com', 'manzana');
  assert.equal(mundo({ turno, comprado: { 'mercado|manzana': 3 } }).piezas('mercado', 'com', 'manzana'), quedaban - 3);
  assert.equal(mundo({ turno, comprado: { 'mercado|manzana': 99 } }).piezas('mercado', 'com', 'manzana'), 0);
});

test('comprar solo se puede donde se vende, y si no, dice a dónde ir', () => {
  assert.equal(mundo().impide('aurora-neveria', 'com', 'helado'), '');
  assert.equal(mundo().impide('mercado', 'com', 'helado'), 'Helado no se vende aquí: búscalo en Nevería (Aldea Aurora).');
  assert.match(mundo().impide('mercado', 'com', 'no_existe'), /no está a la venta/);
  assert.match(mundo().impide('no-hay-tal-tienda', 'com', 'helado'), /Nevería/);
});

test('lo que solo se gana no se compra en ninguna parte', () => {
  assert.match(mundo().impide('puesto-aurora', 'acc', 'trofeo'), /premio especial/);
  assert.match(mundo().impide('mercado', 'com', 'sobra'), /no está a la venta/);
  assert.deepEqual(mundo().donde('acc', 'trofeo'), []);
});

test('lo que hoy no trajeron no se compra aunque sea de esa tienda', () => {
  const [falta] = mundo().hoy('puesto-aurora').otroDia;
  assert.match(mundo().impide('puesto-aurora', 'acc', falta), /hoy no llegó/);
  assert.match(mundo({ bazarAbierto: false }).impide('bazar', 'com', 'nectar'), /Kiko no está hoy/);
});

test('cada tienda tiene una dirección que la abre', () => {
  assert.equal(mundo().direccion('mercado'), 'mercado.html');
  assert.equal(mundo().direccion('aurora-neveria'), 'puesto.html?en=aurora-neveria');
});

test('el puesto de una tierra se encuentra por la tierra', () => {
  assert.equal(mundo().puestoDe('aurora'), 'puesto-aurora');
  assert.equal(mundo().puestoDe('no-hay'), '');
});

test('cada producto sabe en qué tiendas está y si está hoy', () => {
  assert.deepEqual(mundo().donde('acc', 'farol'), ['aurora-faroles']);
  assert.deepEqual(mundo().donde('pz', 'mesa'), ['aurora-faroles']);
  assert.equal(mundo().estaHoy('aurora-faroles', 'acc', 'farol'), true);
  assert.equal(mundo().estaHoy('puesto-aurora', 'acc', mundo().hoy('puesto-aurora').otroDia[0]), false);
});
