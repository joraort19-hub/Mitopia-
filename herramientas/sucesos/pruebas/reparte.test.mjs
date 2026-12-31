// Cómo se reparten los sucesos sorpresa: sin navegador y sin azar de verdad.
//   node --test pruebas/reparte.test.mjs        (desde herramientas/sucesos)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { conElNombre, elige, esperaEnLaPagina, loContado, siguienteVez } from '../recursos/sucesos/reparte.js';

const MAZO = JSON.parse(readFileSync(new URL('../datos/sucesos.json', import.meta.url), 'utf8'));
const MINUTO = 60000;
const TODO = { mazo: MAZO, vistos: [], aqui: '', hora: 12, mitpet: 'Bruma', hayRegalos: true, azar: () => 0.5 };

/** Un azar que recorre de 0 a 1, para que salga de todo. */
function azarQueRecorre(paso = 0.137) {
  let va = 0;
  return () => (va = (va + paso) % 1);
}
/** Saca sucesos uno tras otro, como quien pasea todo el día. */
function pasea(cuantos, con = {}) {
  let vistos = [];
  const salieron = [];
  const azar = azarQueRecorre();
  for (let vuelta = 0; vuelta < cuantos; vuelta++) {
    const eleccion = elige({ ...TODO, azar, ...con, vistos });
    vistos = eleccion.vistos;
    salieron.push(eleccion.suceso);
  }
  return salieron;
}

test('no se repite ninguno hasta que ya salieron todos', () => {
  const caben = MAZO.filter(({ solo, horas }) => !solo && !horas).length;
  const salieron = pasea(caben).map(({ id }) => id);
  assert.equal(new Set(salieron).size, caben);
});

test('al acabarse el mazo vuelve a empezar, y el primero no es el que acaba de salir', () => {
  const mazo = MAZO.filter(({ solo, horas }) => !solo && !horas).slice(0, 3);
  const salieron = pasea(12, { mazo }).map(({ id }) => id);
  salieron.forEach((id, turno) => assert.notEqual(id, salieron[turno - 1]));
  assert.equal(new Set(salieron).size, 3);
});

test('lo que pasa en una tierra solo sale estando ahí', () => {
  for (const suceso of pasea(MAZO.length)) assert.ok(!suceso.solo, suceso.id);
  const enDraco = pasea(MAZO.length, { aqui: 'draco' }).filter(({ solo }) => solo);
  assert.deepEqual([...new Set(enDraco.map(({ tierra }) => tierra))], ['draco']);
});

test('en una tierra salen más seguido sus vecinos', () => {
  const deAhi = pasea(10, { aqui: 'aurora' }).filter(({ tierra }) => tierra === 'aurora').length;
  assert.ok(deAhi >= 4, `solo ${deAhi} de 10`);
});

test('lo de la noche sale de noche, también después de las doce', () => {
  const nocturno = { id: 'estrella', dibujo: 'x', titulo: 'x', dice: 'x', horas: [19, 6] };
  const aEsaHora = (hora) => elige({ ...TODO, mazo: [nocturno], hora }).suceso;
  for (const hora of [19, 23, 0, 5]) assert.equal(aEsaHora(hora), nocturno, `a las ${hora}`);
  for (const hora of [6, 12, 18]) assert.equal(aEsaHora(hora), null, `a las ${hora}`);
});

test('sin Mitpet no se habla de él, y de visita nadie ofrece un regalo que no se puede guardar', () => {
  for (const suceso of pasea(MAZO.length, { mitpet: '', hayRegalos: false })) {
    assert.ok(!suceso.da, suceso.id);
    assert.ok(suceso.dibujo !== 'mitpet' && !/\{mitpet\}/.test(suceso.titulo + suceso.dice), suceso.id);
  }
});

test('cuando ya se dieron los regalos del día, siguen los sucesos sin regalo', () => {
  for (const suceso of pasea(60, { hayRegalos: false })) assert.ok(!suceso.da, suceso.id);
  assert.ok(pasea(60).some(({ da }) => da));
});

test('el nombre del Mitpet va en su lugar', () => {
  assert.equal(conElNombre('{mitpet} ya llegó. Era {mitpet}.', 'Bruma'), 'Bruma ya llegó. Era Bruma.');
});

test('al abrir una página tarda unos segundos, y nunca sale antes de tiempo', () => {
  for (const azar of [() => 0, () => 0.999]) {
    const espera = esperaEnLaPagina({ ahora: 1000, sigue: 0, azar });
    assert.ok(espera >= 12000 && espera <= 25000, `${espera}`);
    assert.ok(esperaEnLaPagina({ ahora: 1000, sigue: 61000, azar }) >= 60000);
    const cadaCuanto = siguienteVez({ ahora: 0, azar });
    assert.ok(cadaCuanto >= 6 * MINUTO && cadaCuanto <= 10 * MINUTO, `${cadaCuanto}`);
  }
});

test('si el reloj del dispositivo se movió, no se queda esperando horas', () => {
  assert.ok(esperaEnLaPagina({ ahora: 0, sigue: 9e12, azar: () => 0.5 }) <= 10 * MINUTO);
});

test('lo que se cuenta en Mitopía sale con su lugar, su dibujo y hace cuánto', () => {
  const lugares = { 'dulce-torre-dona': { nombre: 'Torre Dona', pagina: 'juego.html', tierra: 'dulce' }, biblioteca: { nombre: 'Librería', pagina: 'biblioteca.html', tierra: 'isla' } };
  const pasaron = [
    { dia: '2026-12-30', minuto: 600, lugar: 'dulce-torre-dona', texto: 'Rodó una dona.', hace: 12 },
    { dia: '2026-12-30', minuto: 500, lugar: 'biblioteca', texto: 'Se cerró un libro.', hace: 112 },
  ];
  const primero = loContado({ pasaron, lugares, vistos: [] });
  assert.deepEqual(primero, { id: 'vida:2026-12-30:600', lugar: true, dibujo: 'interiores/int-dulce-torre-dona-640', titulo: 'Torre Dona', dice: 'Rodó una dona.', hace: 12, ve: ['juego.html', 'Ir a ver'] });
  assert.equal(loContado({ pasaron, lugares, vistos: [primero.id] }).dibujo, 'interiores/libreria-640');
  assert.equal(loContado({ pasaron, lugares, vistos: [primero.id, 'vida:2026-12-30:500'] }), null);
});
