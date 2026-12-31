/* Las doce fiestas: una por mes, completas, iguales en el servidor, y la tierra que las celebra se viste y da el regalo. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import FIESTAS from '../src/datos/fiestas.json' with { type: 'json' };
import { abreUnaPagina, laPartidaGuardada, ponLaPagina } from './navegador.mjs';

const SITIO = new URL('../../../', import.meta.url);
const enElSitio = archivo => existsSync(new URL(archivo, SITIO));

ponLaPagina();
const { claveDeFiesta, estaDentro, fechasDeFiesta, fiestaDelDia } = await import('../src/mundo/fiestas.js');
const catalogo = globalThis.MDAT;

test('hay una por mes, y las nueve tierras celebran por lo menos una', () => {
  assert.equal(FIESTAS.length, 12);
  /* la de noviembre empieza la víspera: cada una es del mes en que termina */
  assert.deepEqual(
    FIESTAS.map(({ hasta }) => +hasta.slice(0, 2)),
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
  );
  assert.deepEqual([...new Set(FIESTAS.map(({ tierra }) => tierra))].sort(), Object.keys(catalogo.tierras).sort());
});

test('nunca caen dos el mismo día', () => {
  for (let dia = 0; dia < 366; dia++) {
    const texto = new Date(Date.UTC(2028, 0, 1 + dia)).toISOString().slice(5, 10);
    assert.ok(FIESTAS.filter(fiesta => estaDentro(texto, fiesta)).length <= 1, texto);
  }
});

test('cada una trae su cuento, su comida, su objeto con el nombre del catálogo y su cinta', () => {
  for (const { id, cuento, resumen, comida, objeto, colores } of FIESTAS) {
    assert.match(id, /^[a-z]{3,10}$/, 'el servidor solo guarda claves así');
    assert.equal(cuento.length, 3, id);
    assert.ok(resumen.length > 20, id);
    assert.ok(catalogo.com[comida], `${id}: ${comida}`);
    assert.equal(catalogo.acc[objeto.id]?.[0], objeto.nombre, id);
    assert.equal(colores.length, 3, id);
    assert.ok(enElSitio(`img/objetos/arte/${objeto.id}.webp`), `${id}: su objeto`);
    assert.ok(enElSitio(`img/fiestas/cinta-${id}.svg`), `${id}: su cinta`);
  }
});

test('el servidor tiene las mismas doce, con las mismas fechas', () => {
  const sql = readFileSync(new URL('supabase/v32.0-fiestas.sql', SITIO), 'utf8');
  const filas = [...sql.matchAll(/\['(\w+)', '([\d-]+)', '([\d-]+)', '(\w+)', '(\w+)'\]/g)].map(([, ...fila]) => fila);
  assert.deepEqual(
    filas,
    FIESTAS.map(({ id, desde, hasta, comida, tierra }) => [id, desde, hasta, comida, tierra]),
  );
});

test('las fechas se dicen como en una frase', () => {
  assert.equal(fechasDeFiesta(fiestaDelDia('05-15')), 'del 15 al 16 de mayo');
  assert.equal(fechasDeFiesta(fiestaDelDia('11-02')), 'del 31 de octubre al 2 de noviembre');
  assert.equal(fiestaDelDia('07-06'), null);
});

const conPartida = (partida, fecha) => ({
  partida: { pets: [], clasico: {}, ...partida },
  vieneDe: 'https://mitopia.test/index.html',
  fecha,
});

test('la tierra de la fiesta se viste por fuera del mapa, cuenta su cuento y ofrece el regalo', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'ciudad-cempasuchil.html', conPartida({}, '2026-11-01'));
  const { document } = ventana;
  assert.equal(document.body.dataset.fiesta, 'muertos');
  const cinta = document.querySelector('.cinta-fiesta');
  assert.ok(cinta.nextElementSibling.matches('.mapa'));
  assert.equal(document.querySelectorAll('.mapa .cinta-fiesta, .mapa .fiesta-aqui').length, 0, 'nada encima del mapa');
  assert.equal(document.querySelectorAll('.cuento-fiesta > p').length, 3 + 2);
  assert.match(document.querySelector('.objeto-fiesta').textContent, /Papel picado de calaveritas/);
  assert.ok(document.querySelector('.fiesta-aqui [href*="accion=fiesta240"]'));
  assert.deepEqual(errores, []);
});

test('las demás tierras, y la misma en otra fecha, se ven como siempre', async t => {
  for (const [pagina, fecha] of [
    ['ciudad-oasis.html', '2026-11-01'],
    ['ciudad-cempasuchil.html', '2026-07-05'],
  ]) {
    const { ventana } = await abreUnaPagina(t, pagina, conPartida({}, fecha));
    assert.equal(ventana.document.querySelector('.cinta-fiesta, .fiesta-aqui'), null, `${pagina}, ${fecha}`);
  }
});

test('el regalo es el objeto, dos comidas y 5,000 MP, una sola vez', async t => {
  const recibe = async partida => {
    const { ventana } = await abreUnaPagina(
      t,
      'ciudad-dulce.html?accion=fiesta240',
      conPartida({ coins: 1000, owned: [], inv: {}, ...partida }, '2027-01-03'),
    );
    return laPartidaGuardada(ventana);
  };
  const primera = await recibe({});
  assert.ok(primera.owned.includes('n303_estrella_de_la_primera_vez'));
  assert.equal(primera.inv.rosca, 2);
  const otraVez = await recibe({ ...primera, clasico: { m240: { fi: { anio2026: '2026-12-31' } } } });
  assert.equal(otraVez.inv.rosca, 2, 'la que se recibió en diciembre vale hasta el 6 de enero');
  assert.equal(otraVez.owned.filter(uno => uno === 'n303_estrella_de_la_primera_vez').length, 1);
});

test('una fiesta se anota con el año en que empezó', () => {
  assert.match(claveDeFiesta(FIESTAS[1]), /^amistad\d{4}$/);
});

test('el Calendario enseña las doce, cada una con su cuento', async t => {
  const { ventana, errores } = await abreUnaPagina(t, 'mundo.html?hoja=calendario', { fecha: '2026-06-20' });
  const { document } = ventana;
  assert.equal(document.querySelectorAll('.doce-fiestas > li').length, 12);
  assert.deepEqual(
    [...document.querySelectorAll('.doce-fiestas > .ahora')].map(una => una.id),
    ['fiesta-verano'],
  );
  assert.equal(document.querySelectorAll('.cal-c.con-fiesta').length, 2);
  assert.deepEqual(errores, []);
});
