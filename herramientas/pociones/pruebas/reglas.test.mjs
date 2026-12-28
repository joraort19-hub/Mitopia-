// Las reglas del caldero y sus datos:  node --test herramientas/pociones/pruebas/reglas.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { azarFijo, baseCon, igual, MDAT, TESOROS } from '../../tesoros/pruebas/sitio_de_mentira.mjs';

const lee = (archivo) => readFileSync(new URL(`../${archivo}`, import.meta.url), 'utf8');
const RECETAS = JSON.parse(lee('datos/pociones.json')), CUENTOS = JSON.parse(lee('datos/cuentos.json'));
const LAS_45 = RECETAS.filter(({ clase }) => clase !== 'elixir'), ELIXIRES = RECETAS.filter(({ clase }) => clase === 'elixir');
const porId = (id) => RECETAS.find((receta) => receta.id === id);
const TIERRAS = Object.keys(MDAT.tierras);

const ventana = vm.createContext({ console, MITOPIA_TESOROS: {} });
ventana.window = ventana;
vm.runInContext(lee('recursos/pociones/recetario.js'), ventana);
const R = ventana.MITOPIA_TESOROS.recetario.reglas;
const base = baseCon();
const PIEZAS = Object.keys(MDAT.acc).map(base.pieza);

test('45 recetas: una de cada clase en cada tierra, y ninguna se repite', () => {
  assert.equal(LAS_45.length, 45);
  for (const tierra of TIERRAS) {
    igual(LAS_45.filter((receta) => receta.tierra === tierra).map(({ clase }) => clase).sort(), ['brebaje', 'esencia', 'filtro', 'remedio', 'tonico'], tierra);
  }
  const mezclas = new Set(LAS_45.map(({ tierra, fruto, familia }) => [tierra, fruto, familia].join()));
  assert.equal(mezclas.size, 45);
  assert.equal(new Set(RECETAS.map(({ id }) => id)).size, 50);
});

test('cada receta se puede hacer: su fruto se vende y hay tesoros de su familia, también de su tierra', () => {
  for (const { id, fruto, familia, tierra, acertijo, queja } of LAS_45) {
    assert.ok(MDAT.com[fruto], `${id}: no existe ${fruto}`);
    const suyas = PIEZAS.filter((pieza) => pieza.familia === familia);
    assert.ok(suyas.length > 5, `${id}: pocas piezas de ${familia}`);
    assert.ok(suyas.some((pieza) => pieza.tierra === tierra || !pieza.tierra), `${id}: nadie da la dosis de más`);
    assert.equal(acertijo.length, 3, id);
    assert.ok(queja, id);
  }
});

test('cada elixir pide tres pociones distintas que existen y una reliquia del catálogo', () => {
  assert.equal(ELIXIRES.length, 5);
  for (const { id, reliquia, pociones } of ELIXIRES) {
    assert.ok(MDAT.acc[reliquia], `${id}: ${reliquia}`);
    assert.equal(new Set(pociones).size, 3, id);
    for (const una of pociones) assert.ok(porId(una) && porId(una).clase !== 'elixir', `${id}: ${una}`);
  }
});

test('un cuento por tierra y el del final', () => {
  igual(CUENTOS.map(({ tierra }) => tierra).filter((tierra) => MDAT.tierras[tierra]).sort(), [...TIERRAS].sort());
  assert.equal(CUENTOS.length, 10);
});

test('el caldero dice qué se acertó, y busca la receta más parecida entre las de esa agua', () => {
  const pieza = (familia, tierra = '') => ({ familia, tierra });
  const mezcla = { agua: 'isla', fruto: 'zanahoria', tesoro: pieza('alas') };
  igual(R.compara(porId('raiz'), mezcla), { agua: true, fruto: true, tesoro: false });
  assert.equal(R.recetaQueBusca(LAS_45, mezcla).id, 'raiz');
  assert.equal(R.recetaQueBusca(LAS_45, { ...mezcla, fruto: 'galletasletras' }).id, 'carta');
  assert.equal(R.recetaQueBusca(LAS_45, mezcla, porId('bano')).id, 'bano');
  assert.equal(R.recetaQueBusca(LAS_45.filter(({ clase }) => clase === 'remedio'), { ...mezcla, fruto: 'galletasletras' }).id, 'raiz', 'solo de los cuadernos abiertos');
});

test('dosis: una siempre, más las que se ganan, y nunca más de cinco', () => {
  const total = (con, receta = porId('raiz')) => R.dosisDe(receta, { tesoro: { tierra: 'oasis' }, exacto: false, ...con }).total;
  assert.equal(total({}), 1);
  assert.equal(total({ tesoro: { tierra: 'isla' } }), 2);
  assert.equal(total({ tesoro: { tierra: '' } }), 2, 'un objeto de todas las tierras vale en todas');
  assert.equal(total({ exacto: true }), 2);
  assert.equal(total({ caldero: 2 }), 3);
  assert.equal(total({ agua: 'isla' }), 2);
  assert.equal(total({ rango: 4 }), 2);
  assert.equal(total({ tesoro: { tierra: 'isla' }, exacto: true, caldero: 2, agua: 'isla', rango: 4 }), 5);
  assert.equal(total({ tesoro: { tierra: 'oasis' }, agua: '' }, porId('reloj')), 1, 'a un elixir no le suma la tierra');
});

/* Remueve a un ritmo constante, siempre hacia donde toca (o `lado`), hasta pasar de `hasta`. */
function remueveSiempre(clases, ritmo, { lado, hasta = 1, tope = 120 } = {}) {
  let avance = 0, segundos = 0, campanas = 0;
  while (avance < hasta && segundos < tope) {
    const toca = R.loQueToca(clases, avance), paso = R.remueve(clases, avance, (lado || toca.lado) * ritmo * Math.PI * 2 / 60, 1 / 60);
    avance = paso.avance;
    campanas += paso.cambio;
    segundos += 1 / 60;
  }
  return { avance, segundos, campanas };
}

test('cada clase llega a su punto en un rato corto, a cualquier ritmo que le guste', () => {
  for (const [clase, { ritmo: [lento, rapido] }] of Object.entries(R.RITMOS)) {
    const { segundos } = remueveSiempre([clase], (lento + rapido) / 2);
    assert.ok(segundos > 3 && segundos < 12, `${clase}: ${segundos.toFixed(1)} s`);
    const punto = 2 * R.TOLERANCIA * segundos;
    assert.ok(punto > 0.35, `${clase}: el punto dura ${punto.toFixed(2)} s`);
  }
  for (const { id, pociones } of ELIXIRES) {
    const clases = pociones.map((una) => porId(una).clase), { segundos } = remueveSiempre(clases, 0.5);
    assert.ok(segundos > 5 && segundos < 25, `${id}: ${segundos.toFixed(1)} s`);
  }
});

test('al revés no avanza, la esencia no se apura y el brebaje cambia de lado tres veces', () => {
  assert.equal(remueveSiempre(['remedio'], 1, { lado: R.AL_REVES, tope: 3 }).avance, 0);
  assert.equal(remueveSiempre(['filtro'], 1, { lado: R.HORARIO, tope: 3 }).avance, 0);
  assert.equal(remueveSiempre(['esencia'], 1, { tope: 3 }).avance, 0);
  assert.equal(remueveSiempre(['brebaje'], 1).campanas, 3);
  const [apurado, justo] = [remueveSiempre(['remedio'], 6), remueveSiempre(['remedio'], 1.4)];
  assert.ok(Math.abs(apurado.segundos - justo.segundos) < 0.1, 'ir como loco no adelanta');
});

test('soltar: antes no pasa nada, en el punto es exacto y después sigue saliendo', () => {
  igual([0.5, 0.86, 0.95, 1.05, 1.2].map(R.alSoltar), ['falta', 'listo', 'exacto', 'exacto', 'listo']);
});

test('los cuadernos se abren descubriendo, y siempre alcanza para abrir el siguiente', () => {
  const comunes = R.CLASES.filter(({ clave }) => clave !== 'elixir');
  comunes.forEach(({ clave, abre }, lugar) => assert.ok(abre <= lugar * 9, clave));
  assert.ok(R.cuadernoAbierto('remedio', 0, 0) && !R.cuadernoAbierto('filtro', 1, 0) && R.cuadernoAbierto('esencia', 14, 0));
  assert.ok(!R.cuadernoAbierto('elixir', 45, 1) && R.cuadernoAbierto('elixir', 0, 2));
  igual([0, 7, 8, 30, 90, 500].map(R.rangoDe), [0, 0, 1, 2, 3, 4]);
});

test('la consulta: hasta tres pacientes con quejas distintas, y solo se ofrecen pociones que ya se saben hacer', () => {
  const vecinos = Array.from({ length: 41 }, (_, lugar) => `r-${lugar}`), deTodas = RECETAS.filter(({ queja }) => queja).map(({ id }) => id);
  for (const conocidas of [['raiz', 'carta', 'bolsillo'], ['raiz', 'carta', 'bolsillo', 'bano'], deTodas]) {
    for (let dia = 1; dia < 200; dia++) {
      const fila = R.pacientesDe(azarFijo(dia), vecinos, RECETAS, conocidas);
      assert.equal(fila.length, 3);
      assert.equal(new Set(fila.map(({ quien }) => quien)).size, 3);
      assert.equal(new Set(fila.map(({ receta }) => receta)).size, 3);
      for (const { receta, opciones } of fila) {
        assert.ok(opciones.includes(receta) && opciones.every((id) => conocidas.includes(id)));
        assert.equal(new Set(opciones).size, Math.min(R.OPCIONES, conocidas.length));
      }
    }
  }
  const conocidas = ['raiz', 'carta', 'bolsillo', 'bano'];
  igual(R.pacientesDe(azarFijo(1), vecinos, RECETAS, ['raiz', 'carta']), []);
  igual(R.pacientesDe(azarFijo(5), vecinos, RECETAS, conocidas), R.pacientesDe(azarFijo(5), vecinos, RECETAS, conocidas));
});

test('los utensilios de papeles.js mejoran una poción', () => {
  const { utensilioDe, mejoraLaPocion } = TESOROS.papeles.reglas;
  for (const id of ['m24_caldero_magico', 'n246_caldero_de_calabaza_burbujeant', 'm24_balanza_dorada', 'n246_balanza_de_especias_de_laton', 'n246_molinillo_de_cafe_de_engranaje', 'n24_set_de_pociones_cristal_aurora', 'n246_frasco_de_conservas_de_estrell']) {
    const ficha = base.pieza(id), mejor = mejoraLaPocion({ dosis: 0, dura: 100, descansa: true }, [ficha]);
    assert.ok(utensilioDe(ficha), id);
    assert.ok(mejor.dosis > 0 || mejor.dura > 100 || !mejor.descansa, id);
  }
});
