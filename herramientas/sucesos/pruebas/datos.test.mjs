// Los textos y los dibujos de los sucesos sorpresa, uno por uno.
//   node --test pruebas/datos.test.mjs          (desde herramientas/sucesos)
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { dibujoDelLugar } from '../recursos/sucesos/reparte.js';

const SITIO = new URL('../../../', import.meta.url);
const MAZO = JSON.parse(readFileSync(new URL('../datos/sucesos.json', import.meta.url), 'utf8'));
const TIERRAS = ['isla', 'aurora', 'caldera', 'coralina', 'cempasuchil', 'draco', 'dulce', 'heroes', 'oasis'];
const PARTES = ['id', 'tierra', 'solo', 'dibujo', 'titulo', 'dice', 'da', 've', 'horas'];

globalThis.window = globalThis;
for (const patron of [/^datos\.[0-9a-f]+\.js$/, /^datos-obj\.[0-9a-f]+\.js$/])
  new Function(readFileSync(new URL(readdirSync(SITIO).find((nombre) => patron.test(nombre)), SITIO), 'utf8'))();
const { com: COMIDAS, acc: OBJETOS } = globalThis.MDAT;

for (const suceso of MAZO) {
  test(`«${suceso.titulo}»`, () => {
    const { dibujo, titulo, dice, da, ve, tierra, solo, horas } = suceso;
    for (const parte of Object.keys(suceso)) assert.ok(PARTES.includes(parte), parte);
    if (dibujo.startsWith('acc:')) assert.ok(OBJETOS[dibujo.slice(4)], dibujo);
    else if (dibujo.startsWith('com:')) assert.ok(COMIDAS[dibujo.slice(4)], dibujo);
    else if (dibujo !== 'mitpet') assert.ok(existsSync(new URL(`img/${dibujo}.webp`, SITIO)), dibujo);
    assert.ok(titulo.length <= 32, `${titulo.length} letras de título`);
    assert.ok(dice.length >= 30 && dice.length <= 110, `${dice.length} letras`);
    assert.match(dice, /[.!?…»]$/);
    if (da) {
      const [tipo, cual] = da.split(':');
      assert.ok(tipo === 'mp' ? cual >= 300 && cual <= 1500 && cual % 100 === 0 : tipo === 'com' && COMIDAS[cual], da);
      assert.ok(!ve, 'un regalo o un enlace, no los dos');
    }
    if (ve) assert.ok(existsSync(new URL(ve[0].split('?')[0], SITIO)) && ve[1].length <= 24, ve.join(' '));
    if (tierra) assert.ok(TIERRAS.includes(tierra), tierra);
    if (solo) assert.ok(tierra, 'solo ahí, ¿dónde?');
    if (horas) assert.ok(horas.length === 2 && horas.every((hora) => hora >= 0 && hora < 24));
  });
}

test('cada uno tiene su nombre, y cada tierra lo suyo', () => {
  assert.equal(new Set(MAZO.map(({ id }) => id)).size, MAZO.length);
  assert.equal(new Set(MAZO.map(({ titulo }) => titulo)).size, MAZO.length);
  for (const tierra of TIERRAS) assert.ok(MAZO.filter((suceso) => suceso.tierra === tierra).length >= 5, tierra);
});

test('hay de todo: ni puros regalos ni ninguno', () => {
  const conRegalo = MAZO.filter(({ da }) => da).length / MAZO.length;
  assert.ok(conRegalo > 0.25 && conRegalo < 0.5, `${conRegalo}`);
});

test('cada lugar donde pasa algo tiene su ilustración', () => {
  const vida = JSON.parse(readFileSync(new URL('../../anillos/datos/vida.json', import.meta.url), 'utf8'));
  const donde = [...vida.historias.flatMap(({ pasos }) => pasos), ...Object.values(vida.del_dia).flat(), ...vida.de_la_version].map(([lugar]) => lugar);
  for (const lugar of new Set(donde)) assert.ok(existsSync(new URL(`img/${dibujoDelLugar(lugar)}.webp`, SITIO)), lugar);
});
