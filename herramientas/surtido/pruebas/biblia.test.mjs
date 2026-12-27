// Las reglas de la Biblia (recursos/biblia.js) con un mundo chico, sin página: qué es, para qué sirve y por qué se vende ahí.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const fuente = readFileSync(new URL('../recursos/biblia.js', import.meta.url), 'utf8');
const voz = readFileSync(new URL('../../voz/recursos/voz.pref.js', import.meta.url), 'utf8');
const window = {};
new Function('window', voz)(window);
new Function('window', fuente)(window);
const { reglasCon, sinAcentos, enLista } = window.MITOPIA_BIBLIA;

const TIENDAS = {
  mercado: { nombre: 'Supermercado', tierra: 'isla', lema: 'fruta', vende: { fresco: 'manzana', cuarto: 'silla carta' } },
  magia: { nombre: 'Tienda de Magia', tierra: 'isla', lema: 'magia', vende: { magia: 'varita vara' } },
  forja: { nombre: 'Forja de cristales', tierra: 'draco', lema: 'escudos', vende: { armas: 'escudo', fresco: 'pz_oro' } },
  puesto: { nombre: 'Puesto de Isla Draco', tierra: 'draco', lema: 'artesanías', puesto: 1, vende: { ropa: 'capa' } },
  juguetes: { nombre: 'Juguetería', tierra: 'isla', lema: 'juguetes', vende: { juguete: 'trompo' } },
  bazar: { nombre: 'Bazar', tierra: 'isla', lema: 'tesoros', caravana: 1, vende: { manjar: 'nectar' } },
  dragon: { nombre: 'Juguetería del Dragón', tierra: 'draco', lema: 'juguetes', vende: { juguete: 'trompo' } },
};
const NOMBRES = {
  'com:manzana': 'Manzana', 'com:pz_oro': 'Pedazo dorado', 'com:nectar': 'Néctar', 'acc:varita': 'Varita de fuego', 'acc:vara': 'Vara', 'acc:escudo': 'Escudo de hielo',
  'acc:capa': 'Capa de escamas', 'acc:corona': 'Corona', 'acc:trompo': 'Trompo', 'pin:nieve': 'Pincel de nieve', 'pz:silla': 'Silla', 'pz:carta': 'Carta grulla',
};
const mundo = {
  nombres: () => NOMBRES,
  tierras: { isla: 'Centro de Mitopía', draco: 'Isla Draco', dulce: 'Villa Dulce' },
  enFrase: window.MITOPIA_VOZ.lugar,
  tiendas: TIENDAS,
  giros: { fresco: ['com', 'Frutas'], manjar: ['com', 'Manjares'], magia: ['acc', 'Objetos mágicos'], armas: ['acc', 'Escudos y espadas'], ropa: ['acc', 'Capas y abrigos'], juguete: ['acc', 'Juguetes'], cuarto: ['pz', 'Piezas para tu cuarto'] },
  donde: (tipo, id) => ({ 'com:manzana': ['mercado'], 'com:pz_oro': ['forja'], 'com:nectar': ['bazar'], 'acc:varita': ['magia'], 'acc:vara': ['magia'], 'acc:escudo': ['forja'], 'acc:capa': ['puesto'], 'acc:trompo': ['juguetes', 'dragon'], 'pz:silla': ['mercado'], 'pz:carta': ['mercado'] }[`${tipo}:${id}`] || []),
  familia: () => 'Mueblería',
  precio: (tipo, id) => ({ vara: 100, varita: 900 })[id] || 500,
  hoy: (clave) => ({ cerrado: clave === 'magia' }),
  estaHoy: (clave, tipo, id) => id !== 'capa',
  piezas: (clave, tipo, id) => ({ manzana: 5, trompo: 1 })[id] || 0,
  datos: {
    giros: { fresco: 'un alimento fresco', manjar: 'un manjar', magia: 'un objeto mágico', armas: 'una pieza de forja', ropa: 'una prenda de abrigo', juguete: 'un juguete' },
    piezas: { carta: 'Es una carta, y el papel se compra en la Librería.' },
    productos: {
      'com:manzana': ['comun', ''], 'com:pz_oro': ['tambien', 'draco'], 'com:nectar': ['comun', ''], 'acc:varita': ['casa', 'draco'], 'acc:escudo': ['tierra', 'draco'], 'acc:capa': ['puesto', 'draco dulce'],
      'acc:trompo': ['casa casa', 'dulce'], 'pz:silla': ['familia', ''], 'pz:carta': ['pieza', 'isla'],
    },
    lugares: {
      forja: { nombre: 'Forja de cristales', tierra: 'draco', que: 'Una forja.', para: 'Compras escudos.', tambien: 'Es de cristal.' },
      rio: { nombre: 'Río', tierra: 'isla', que: 'Un río.', para: 'Pescas.' },
    },
  },
};
const reglas = reglasCon(mundo);

test('por qué: es de su tierra y esa tienda se ocupa de eso', () => {
  assert.deepEqual(reglas.porQue('acc', 'escudo'), ['Es una pieza de forja de Isla Draco, y allá de eso se ocupa la tienda Forja de cristales.']);
});

test('por qué: en su tierra nadie lo vende y lo recibe la casa de su oficio', () => {
  assert.deepEqual(reglas.porQue('acc', 'varita'), ['Es un objeto mágico de Isla Draco, y allá ninguna tienda se dedica a eso. Por eso está en Tienda de Magia.']);
});

test('por qué: las tiendas con el mismo motivo se cuentan juntas', () => {
  assert.deepEqual(reglas.porQue('acc', 'trompo'), ['Es un juguete de Villa Dulce, y allá ninguna tienda se dedica a eso. Por eso está en Juguetería y Juguetería del Dragón.']);
});

test('por qué: lo de todas las tierras, lo del puesto, los muebles y las piezas sueltas', () => {
  assert.deepEqual(reglas.porQue('com', 'manzana'), ['Es un alimento fresco que hay en todas las tierras. Está donde se vende eso: Supermercado.']);
  assert.deepEqual(reglas.porQue('acc', 'capa'), ['Es una prenda de abrigo de Isla Draco y Villa Dulce. Lo que la gente de cada tierra hace con sus manos se vende en su puesto.']);
  assert.deepEqual(reglas.porQue('pz', 'silla'), ['Es de la familia «Mueblería», y de esas piezas se encarga Supermercado.']);
  assert.deepEqual(reglas.porQue('pz', 'carta'), ['Es una carta, y el papel se compra en la Librería.']);
  assert.deepEqual(reglas.porQue('com', 'pz_oro'), ['Es de cristal.']);
});

test('por qué: lo que solo trae la caravana viene de lejos', () => {
  assert.equal(reglas.queEs('com', 'nectar'), 'Es un manjar del otro lado del mar.');
  assert.deepEqual(reglas.porQue('com', 'nectar'), ['Es un manjar del otro lado del mar. De allá lo trae la caravana de Kiko.']);
});

test('por qué: un premio no tiene tienda', () => {
  assert.deepEqual(reglas.porQue('acc', 'corona'), []);
});

test('por qué vende cada tienda lo que vende: de dónde trae cada cosa', () => {
  assert.deepEqual(reglas.oficio('forja'), ['De Isla Draco: escudos y espadas.', 'Pedazo dorado: es de cristal.']);
  assert.deepEqual(reglas.oficio('puesto'), ['Lo que la gente de Isla Draco hace con sus manos: capas y abrigos.']);
  assert.deepEqual(reglas.oficio('juguetes'), ['De las tierras donde ninguna tienda se dedica a eso: juguetes.']);
  assert.deepEqual(reglas.oficio('mercado'), [
    'De todas las tierras: frutas.',
    'Para tu cuarto, las piezas de la familia «Mueblería».',
    'Carta grulla: es una carta, y el papel se compra en la Librería.',
  ]);
  assert.deepEqual(reglas.oficio('bazar'), ['Del otro lado del mar: manjares.']);
});

test('una lista de nombres que ya llevan «y» se separa con punto y coma', () => {
  assert.equal(enLista(['pan', 'galletas', 'pasteles']), 'pan, galletas y pasteles');
  assert.equal(enLista(['escudos y espadas', 'joyas']), 'escudos y espadas; joyas');
});

test('qué es cada producto', () => {
  assert.equal(reglas.queEs('com', 'manzana'), 'Es un alimento fresco que hay en todas las tierras.');
  assert.equal(reglas.queEs('acc', 'escudo'), 'Es una pieza de forja de Isla Draco.');
});

test('los productos van por giro, del más barato al más caro, y lo que no se vende va aparte', () => {
  const grupos = reglas.grupos('acc').map(({ clave, nombre, ids }) => [clave, nombre, ids.join(' ')]);
  assert.deepEqual(grupos, [
    ['ropa', 'Capas y abrigos', 'capa'], ['armas', 'Escudos y espadas', 'escudo'], ['juguete', 'Juguetes', 'trompo'],
    ['magia', 'Objetos mágicos', 'vara varita'], ['premio', 'Premios que se ganan', 'corona']]);
});

test('las piezas del cuarto van por familia', () => {
  assert.deepEqual(reglas.grupos('pz').map(({ clave, nombre, ids }) => [clave, nombre, ids.join(' ')]), [['muebleria', 'Mueblería', 'carta silla']]);
});

test('si hoy lo hay en una tienda', () => {
  const dice = (...cual) => reglas.hoyEn(...cual);
  assert.deepEqual(dice('mercado', 'com', 'manzana'), { hay: true, dice: 'Quedan 5' });
  assert.deepEqual(dice('juguetes', 'acc', 'trompo'), { hay: true, dice: 'Queda 1' });
  assert.deepEqual(dice('forja', 'acc', 'escudo'), { hay: false, dice: 'Agotado: llega más cada 6 horas' });
  assert.deepEqual(dice('puesto', 'acc', 'capa'), { hay: false, dice: 'Hoy no llegó: el surtido cambia cada día' });
  assert.deepEqual(dice('magia', 'acc', 'varita'), { hay: false, dice: 'La caravana no está hoy' });
  assert.deepEqual(dice('mercado', 'pz', 'silla'), { hay: true, dice: 'Hay hoy' });
});

test('el buscador encuentra sin acentos, primero lo que empieza así, y también tiendas y lugares', () => {
  const halla = (texto) => reglas.busca(texto).map((hallado) => hallado.clave);
  assert.deepEqual(halla('varíta'), ['acc:varita']);
  assert.deepEqual(halla('de')[0], 'acc:capa');
  assert.deepEqual(halla('forja'), ['lugar:forja']);
  assert.deepEqual(halla('rio'), ['lugar:rio']);
  assert.deepEqual(halla('escu hielo'), ['acc:escudo']);
  assert.deepEqual(halla('zzz'), []);
});

test('las direcciones de las fichas se leen de vuelta', () => {
  assert.deepEqual(reglas.lee('acc:varita'), { clase: 'acc', id: 'varita' });
  assert.deepEqual(reglas.lee('lugar:forja'), { clase: 'lugar', id: 'forja' });
  assert.equal(reglas.lee('acc:no-existe'), null);
  assert.equal(reglas.lee('lugar:no-existe'), null);
  assert.equal(reglas.lee('tierra:marte'), null);
  assert.equal(reglas.lee('acc'), null);
  assert.equal(reglas.lee('lugar:constructor'), null);
});

test('sin acentos ni mayúsculas', () => assert.equal(sinAcentos('  Árbol Ñandú '), 'arbol nandu'));
