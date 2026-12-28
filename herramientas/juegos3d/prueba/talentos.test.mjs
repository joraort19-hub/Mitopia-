// Pruebas de los talentos de especie (src/talentos.js y su tabla): se corren con `npm run prueba`.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { GRADO, NIVELES, TALENTOS, creaTalento, gradoPorVinculo, talentoDeEspecie, talentoDeJuego } from '../src/talentos.js';

const aqui = new URL('.', import.meta.url);
const TABLA = JSON.parse(readFileSync(new URL('../src/datos/talentos.json', aqui), 'utf8'));
const JUEGOS = readdirSync(new URL('../src/juegos/', aqui)).map((archivo) => archivo.replace('.js', ''));
const ESPECIES = Object.keys(JSON.parse(readFileSync(new URL('../src/datos/anclas.json', aqui), 'utf8')));
const cuenta = (valores) => valores.reduce((veces, valor) => ({ ...veces, [valor]: (veces[valor] || 0) + 1 }), {});

test('hay seis talentos, cada uno con nombre, lema, color e icono', () => {
  assert.deepEqual(Object.keys(TALENTOS), ['alas', 'aletas', 'zancada', 'fuerza', 'suerte', 'memoria']);
  for (const ficha of Object.values(TALENTOS)) {
    assert.ok(ficha.nombre && ficha.lema);
    assert.match(ficha.color, /^#[0-9a-f]{6}$/);
    assert.match(ficha.icono, /^img\/talentos\/[a-z]+\.(svg|webp)$/);
  }
});

test('cada especie del juego tiene un talento, y ninguna que ya no exista', () => {
  assert.deepEqual(Object.keys(TABLA.especies).sort(), [...ESPECIES].sort());
  for (const talento of Object.values(TABLA.especies)) assert.ok(TALENTOS[talento], talento);
});

test('los talentos se reparten parejo entre las especies', () => {
  const porTalento = Object.values(cuenta(Object.values(TABLA.especies)));
  assert.equal(porTalento.length, 6);
  assert.ok(Math.max(...porTalento) - Math.min(...porTalento) <= 2, String(porTalento));   // hasta dos: tres especies se retiraron en la 28.0 y las demás conservan su talento
});

test('a cada juego le conviene un talento, con su texto de efecto y de mejora', () => {
  assert.deepEqual(Object.keys(TABLA.juegos).sort(), [...JUEGOS].sort());
  for (const [juego, deEste] of Object.entries(TABLA.juegos)) {
    assert.ok(TALENTOS[deEste.talento], juego);
    assert.ok(deEste.efecto && deEste.mejora, juego);
  }
  for (const talento of Object.keys(TALENTOS)) assert.ok(Object.values(TABLA.juegos).some((deEste) => deEste.talento === talento), talento);
});

test('el grado sale del nivel de vínculo: despierta en el 2 y mejora en el 4', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(gradoPorVinculo), [0, 1, 1, 2, 2, 2]);
  assert.deepEqual(NIVELES, { activa: 2, mejora: 4, brilla: 6 });
});

test('el talento cuenta solo en el juego al que le conviene', () => {
  const enSuJuego = creaTalento({ juego: 'trineo', especie: 'aeris', vinculo: 4 });
  assert.equal(talentoDeEspecie('aeris'), 'alas');
  assert.equal(talentoDeJuego('trineo'), 'alas');
  assert.deepEqual([enSuJuego.id, enSuJuego.conviene, enSuJuego.grado, enSuJuego.brilla], ['alas', true, GRADO.mejorado, false]);
  assert.equal(enSuJuego.de('alas'), GRADO.mejorado);
  assert.equal(enSuJuego.de('fuerza'), GRADO.dormido);
  assert.equal(enSuJuego.segun('alas', ['sin', 'activo', 'mejorado']), 'mejorado');
  assert.equal(enSuJuego.segun('suerte', ['sin', 'activo', 'mejorado']), 'sin');

  const enOtroJuego = creaTalento({ juego: 'memorama', especie: 'aeris', vinculo: 6 });
  assert.deepEqual([enOtroJuego.conviene, enOtroJuego.grado, enOtroJuego.brilla, enOtroJuego.de('alas')], [false, GRADO.dormido, false, GRADO.dormido]);
});

test('sin vínculo suficiente, o sin saberlo, el talento duerme', () => {
  assert.equal(creaTalento({ juego: 'trineo', especie: 'aeris', vinculo: 1 }).grado, GRADO.dormido);
  assert.equal(creaTalento({ juego: 'trineo', especie: 'aeris', vinculo: undefined }).grado, GRADO.dormido);
  assert.equal(creaTalento({ juego: 'trineo', especie: 'inventada', vinculo: 6 }).id, null);
  assert.equal(creaTalento({ juego: 'tablero', especie: 'aeris', vinculo: 6 }).grado, GRADO.dormido);
});

test('la estela es del nivel 6 y solo donde el talento cuenta', () => {
  assert.equal(creaTalento({ juego: 'trineo', especie: 'aeris', vinculo: 6 }).brilla, true);
  assert.equal(creaTalento({ juego: 'trineo', especie: 'aeris', vinculo: 5 }).brilla, false);
});

test('quien pide entrar sin talento juega con el talento dormido, aunque convenga', () => {
  const sinTalento = creaTalento({ juego: 'trineo', especie: 'aeris', vinculo: 6, sinTalento: true });
  assert.equal(sinTalento.grado, GRADO.dormido);
  assert.equal(sinTalento.de('alas'), GRADO.dormido);
  assert.equal(sinTalento.brilla, false);
  assert.equal(sinTalento.loQueHace(), 'Entras sin talento: esta partida va a la tabla sin talento.');
  assert.equal(creaTalento({ juego: 'trineo', especie: 'pelusi', vinculo: 6, sinTalento: true }).loQueHace(), 'Aquí conviene el talento Alas.');
});

test('un talento prestado vale en lugar del de su especie, y uno que no existe no cambia nada', () => {
  const especie = ESPECIES.find((cual) => talentoDeEspecie(cual) !== 'alas'), juego = JUEGOS.find((cual) => talentoDeJuego(cual) === 'alas');
  const prestado = creaTalento({ juego, especie, vinculo: 4, talento: 'alas' });
  assert.deepEqual([prestado.id, prestado.grado, prestado.de('alas'), prestado.ficha], ['alas', GRADO.mejorado, GRADO.mejorado, TALENTOS.alas]);
  assert.equal(creaTalento({ juego, especie, vinculo: 4, talento: 'alas', sinTalento: true }).grado, GRADO.dormido);
  for (const talento of [undefined, null, '', 'ninguno']) {
    const suyo = creaTalento({ juego, especie, vinculo: 4, talento });
    assert.deepEqual([suyo.id, suyo.grado], [talentoDeEspecie(especie), GRADO.dormido]);
  }
});

test('la portada dice lo que hace el talento, según el caso', () => {
  const frase = (especie, vinculo, juego = 'trineo') => creaTalento({ juego, especie, vinculo }).loQueHace();
  assert.equal(frase('aeris', 2), 'Alas · ' + TABLA.juegos.trineo.efecto);
  assert.equal(frase('aeris', 4), 'Alas · ' + TABLA.juegos.trineo.efecto + ' ' + TABLA.juegos.trineo.mejora);
  // Donde la mejora cambia un número del efecto, pegarlas se contradice: el juego trae la frase completa.
  assert.equal(frase('zig', 4, 'lava'), 'Zancada · ' + TABLA.juegos.lava.mejorado);
  assert.doesNotMatch(frase('zig', 4, 'lava'), /4 segundos/);
  assert.equal(frase('aeris', 1), 'Alas despierta cuando el vínculo llega al nivel 2.');
  assert.equal(frase('pelusi', 6), 'Aquí conviene el talento Alas.');
  assert.equal(frase('aeris', 6, 'tablero'), '');
});
