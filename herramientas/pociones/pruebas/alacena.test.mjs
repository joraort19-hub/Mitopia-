// Lo que se gasta y se guarda en el caldero:  node --test herramientas/pociones/pruebas/alacena.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { HOY, igual, MDAT, TESOROS } from '../../tesoros/pruebas/sitio_de_mentira.mjs';

const lee = (archivo) => readFileSync(new URL(`../../../${archivo}`, import.meta.url), 'utf8');
const AGUAS = JSON.parse(lee('herramientas/portal/src/datos/aguas.json')), FICHAS = JSON.parse(lee('herramientas/portal/src/datos/pociones.json'));
const ventana = vm.createContext({ console, MITOPIA_TESOROS: TESOROS });
ventana.window = ventana;
for (const modulo of ['libro', 'recetario', 'alacena']) vm.runInContext(lee(`tesoros/pociones/${modulo}.js`), ventana, { filename: modulo });

const CALDERO = 'm24_caldero_magico', BALANZA = 'm24_balanza_dorada';
const deFamilia = (base, familia, tierra) => Object.keys(MDAT.acc).map(base.pieza).find((ficha) => ficha.familia === familia && ficha.tierra === tierra);

/** Una alacena con esa partida. `suyo`: lo que tiene en `clasico.pociones`; `mas`: lo demás de la partida. */
function alacenaCon(suyo = {}, mas = {}) {
  const pociones = { dosis: {}, aguas: {}, recetas: {}, hechas: {}, usos: {}, activas: {}, pistas: {}, cuentos: {}, consulta: {}, ollas: [], posos: 0, rep: 0, ...suyo };
  const partida = { owned: [], pets: [{ name: 'Nube' }], inv: {}, coins: 10000, clasico: { pociones }, ...mas };
  const portal = {
    datos: MDAT, tierras: MDAT.tierras, partida: () => partida, hoy: () => HOY, guarda: () => true, tiendasDe: () => [], diario: () => {}, experiencia: () => [],
    paga: (cuantos) => { partida.coins += cuantos; },
    pociones: {
      lee: () => partida.clasico.pociones, cuaderno: () => partida.clasico.pociones, dosis: (id) => (pociones.dosis[id] || []).length, ficha: (id) => FICHAS[id],
      aguas: () => AGUAS, frascos: (tierra) => (pociones.aguas[tierra] || {}).n | 0, frascosPorTierra: 5,
    },
  };
  const base = TESOROS.base(portal), publicado = { base };
  for (const modulo of ['papeles', 'libro', 'recetario', 'alacena']) publicado[modulo] = TESOROS[modulo](portal, base, publicado);
  return { ...publicado, partida, pociones, base };
}
const conRecetas = (...ids) => Object.fromEntries(ids.map((id) => [id, '2026-12-1']));

test('la bienvenida: un frasco, un pan y el primer acertijo, que se puede resolver con lo que presta Doña Ruda', () => {
  const { alacena, pociones, partida } = alacenaCon();
  assert.ok(alacena.esNuevo());
  assert.equal(alacena.recibe(), 'ofrenda');
  assert.ok(!alacena.esNuevo());
  assert.equal(pociones.aguas.cempasuchil.n, 1);
  assert.equal(partida.inv.pan, 1);
  const { sale } = alacena.prueba({ agua: 'cempasuchil', fruto: 'pan', tesoro: alacena.PRESTADO, utensilio: '' }, 'ofrenda');
  assert.ok(sale);
  assert.match(alacena.impideElTesoro(alacena.prestado()), /ya te lo prestó/);
});

test('fallar gasta el fruto y deja un poso; ni el agua ni el tesoro se tocan, y queda apuntado', () => {
  const { alacena, pociones, partida, base } = alacenaCon({ aguas: { cempasuchil: { n: 2, d: '' } } }, { inv: { manzana: 1 } });
  const reloj = deFamilia(base, 'relojes', 'caldera');
  partida.owned.push(reloj.id);
  const { sale, respuesta } = alacena.prueba({ agua: 'cempasuchil', fruto: 'manzana', tesoro: reloj.id, utensilio: '' }, 'ofrenda');
  assert.ok(!sale);
  igual(respuesta, { agua: true, fruto: false, tesoro: false });
  assert.equal(partida.inv.manzana, undefined);
  assert.equal(pociones.aguas.cempasuchil.n, 2);
  assert.equal(pociones.posos, 1);
  assert.equal(base.ocupada(reloj.id), '');
  igual(pociones.notas.ofrenda, { agua: { cempasuchil: 1 }, fruto: { manzana: 0 }, tesoro: { relojes: 0 } });
});

test('mezclar sin acertijo: si algo va, el caldero piensa en uno; si nada va, se apunta en el agua y no en el acertijo', () => {
  const { alacena, pociones } = alacenaCon({ aguas: { cempasuchil: { n: 2, d: '' } } }, { inv: { manzana: 2, pan: 1 } });
  const nada = alacena.prueba({ agua: 'cempasuchil', fruto: 'manzana', tesoro: alacena.PRESTADO, utensilio: '' }, '');
  assert.equal(nada.nadaDeEso, false, 'la veladora sí va con una de Cempasúchil');
  const { alacena: otra, pociones: suyo } = alacenaCon({ aguas: { isla: { n: 1, d: '' } } }, { inv: { manzana: 1 } });
  const ninguna = otra.prueba({ agua: 'isla', fruto: 'manzana', tesoro: otra.PRESTADO, utensilio: '' }, '');
  assert.equal(ninguna.nadaDeEso, true);
  igual(Object.keys(suyo.notas), ['agua:isla']);
  igual(Object.keys(pociones.notas), ['ofrenda']);
});

test('al salir se cobra una sola vez, y al embotellar se guardan las dosis, la receta, la reputación y el caldero se enfría', () => {
  const { alacena, pociones, partida, base } = alacenaCon({ aguas: { cempasuchil: { n: 1, d: '' } } }, { inv: { pan: 1 } });
  const luz = deFamilia(base, 'luces', 'cempasuchil');
  partida.owned.push(luz.id, CALDERO);
  assert.ok(alacena.prueba({ agua: 'cempasuchil', fruto: 'pan', tesoro: luz.id, utensilio: CALDERO }, 'ofrenda').sale);
  assert.equal(pociones.aguas.cempasuchil.n, 0);
  assert.match(base.ocupada(luz.id), /descansa/);
  assert.equal(alacena.pendiente().id, 'ofrenda');
  const hecha = alacena.embotella(true);
  assert.ok(hecha.nueva);
  assert.equal(hecha.total, pociones.dosis.ofrenda.length);
  assert.ok(hecha.total >= 4, `una, una por la tierra, una por el punto y la del caldero: ${hecha.total}`);
  assert.equal(hecha.dura, 0, 'la ofrenda es de un momento: no presume que dura más');
  assert.ok(pociones.recetas.ofrenda && pociones.hechas.ofrenda === 1 && pociones.rep === 2);
  assert.equal(alacena.pendiente(), null);
  assert.equal(alacena.hayCaldero(), false);
  assert.equal(pociones.notas.ofrenda, undefined);
});

test('con una balanza, lo que dura dura más, y cada dosis lo recuerda', () => {
  const { alacena, pociones, partida } = alacenaCon({ mezcla: { id: 'bano', pieza: 'de-la-casa', utensilio: BALANZA } });
  partida.owned.push(BALANZA);
  const { dura, total } = alacena.embotella(false);
  assert.ok(dura > 0);
  igual(pociones.dosis.bano, Array(total).fill(dura));
});

test('a la tercera vez estrena frasco de gala', () => {
  const { alacena } = alacenaCon({ mezcla: { id: 'raiz', pieza: 'de-la-casa', utensilio: '' }, recetas: conRecetas('raiz'), hechas: { raiz: 2 } });
  const { gala, nueva } = alacena.embotella(false);
  assert.ok(gala && !nueva);
});

test('las pistas: dicen una cosa a la vez y cuestan, salvo la primera del día para quien ya es Ayudante', () => {
  const { alacena, partida } = alacenaCon();
  igual(['agua', 'tesoro', 'fruto', ''], [alacena.loQueSigue('raiz'), ...[1, 2, 3].map(() => {
    alacena.pidePista('raiz');
    return alacena.loQueSigue('raiz');
  })]);
  assert.equal(partida.coins, 4000);
  assert.equal(alacena.pidePista('raiz'), null);
  const { alacena: deAyudante, partida: suya } = alacenaCon({ rep: 8 }, { coins: 2500 });
  deAyudante.pidePista('raiz');
  assert.equal(suya.coins, 2500);
  deAyudante.pidePista('raiz');
  assert.equal(suya.coins, 500);
  assert.equal(deAyudante.pidePista('raiz'), null, 'sin Mitopuntos no hay pista');
});

test('un elixir lleva una dosis de cada una de sus tres pociones y su reliquia, que descansa', () => {
  const { alacena, pociones, partida, base, libro } = alacenaCon({ rep: 30 });
  const elixir = libro.RECETAS.find(({ clase }) => clase === 'elixir');
  assert.equal(alacena.loQueFalta(elixir).length, 4);
  elixir.pociones.forEach((id) => { pociones.dosis[id] = [0]; });
  partida.owned.push(elixir.reliquia);
  igual(alacena.loQueFalta(elixir), []);
  assert.ok(alacena.prueba({ elixir: elixir.id, utensilio: '' }).sale);
  igual(pociones.dosis, {});
  assert.match(base.ocupada(elixir.reliquia), /descansa/);
  assert.ok(alacena.embotella(true).total >= 1);
});

test('los cuentos: uno al completar cada tierra y, al oír los nueve, el último con su premio, una sola vez', () => {
  const { alacena, partida } = alacenaCon({ recetas: conRecetas(...Object.keys(FICHAS)) }), tierras = Object.keys(AGUAS);
  assert.ok(!alacena.puedeOir(alacena.EPILOGO));
  tierras.forEach((tierra) => assert.equal(alacena.oye(tierra), 0));
  assert.ok(alacena.puedeOir(alacena.EPILOGO));
  assert.equal(alacena.oye(alacena.EPILOGO), 25000);
  assert.equal(alacena.oye(alacena.EPILOGO), 0);
  assert.equal(partida.coins, 35000);
  assert.ok(!alacenaCon().alacena.puedeOir('isla'));
});

test('Doña Ruda presta algo distinto cada día, siempre de una familia que existe', () => {
  const { alacena } = alacenaCon({ recetas: conRecetas('ofrenda') });
  assert.ok(alacena.prestado().familia && alacena.prestado().nombre);
  assert.equal(alacenaCon().alacena.prestado().familia, 'luces');
});
